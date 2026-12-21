/**
 * OCR extraction — credit-free first-class local engine + best-effort server AI.
 *
 * Architecture (why it exists):
 *  - The Supabase `ocr` edge function needs Lovable AI gateway credits. When those
 *    are exhausted (402) or rate-limited (429) the old code THREW and the user got
 *    "AI credits exhausted" with zero text extracted.
 *  - New behaviour: server OCR is tried once as a best-effort enhancement. ANY
 *    server failure (402/429/500/network/empty text) silently falls through to the
 *    advanced LOCAL engine below, which needs no credits and always produces text
 *    from readable images.
 *
 * Local engine: multi-variant preprocessing (normalize / Otsu / adaptive /
 * sharpened) x multi-PSM Tesseract passes, word-level confidence voting across
 * passes, and a dedicated numeric re-read pass for digit-only lines (receipts,
 * prices, IDs) so 0/O, 1/l, 5/S are not confused. Strictly no dictionary or
 * grammar "correction" — extracted text is never invented or rewritten.
 */
import Tesseract from 'tesseract.js';
import { supabase } from '@/integrations/supabase/client';
import { validateExtractedText } from '@/utils/textValidation';
import { getApiSettings } from '@/lib/apiSettings';

export interface OCRExtractionResult {
  text: string;
  rawText: string;
  verifiedText: string;
  hadUltraVerify: boolean;
  correctionsApplied: boolean;
  needsReview?: boolean;
}

export class NoReadableTextError extends Error {
  constructor() {
    super('No readable text was detected.');
  }
}

type SpeedMode = 'fast' | 'balanced' | 'precision';

interface LocalOptions {
  preserveFormatting: boolean;
  handwritingMode: boolean;
  formattedMode: boolean;
  speedMode: SpeedMode;
}

// ─────────────────────────────────────────────────────────────────────────────
// Public entry point (signature unchanged — all tool pages call this).
// ─────────────────────────────────────────────────────────────────────────────
// Every cloud attempt gets a hard time budget (user complaint 2026-10-22:
// extraction "takes far too long"). Without caps, one hung free-tier
// request stacked on top of the dead-credit server attempt made users
// wait minutes. A timeout is just another failure: the chain falls
// through to the next provider exactly like a 402 or a network error.
// Budgets: server 15s, OCR.space 30s/25s, Vision 15s, Azure 20s.
const fetchWithTimeout = async (url: string, init: RequestInit, ms: number): Promise<Response> => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
};
const raceTimeout = <T,>(p: Promise<T>, ms: number): Promise<T | null> =>
  Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);

export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void,
  preserveFormatting: boolean = true,
  handwritingMode: boolean = false,
  formattedMode: boolean = false,
  speedMode: 'fast' | 'balanced' | 'precision' = 'balanced'
): Promise<OCRExtractionResult> => {
  console.log(
    'Starting OCR extraction for:',
    file.name,
    'handwritingMode:',
    handwritingMode,
    'speedMode:',
    speedMode
  );

  onProgress(4);

  const opts = { preserveFormatting, handwritingMode, formattedMode, speedMode };
  const strip = await prepareSmallScreenshot(file, opts);
  const input = strip?.file ?? file;
  const finish = (result: OCRExtractionResult, confirmed = false) => {
    // Missing corroboration affects confidence, not whether readable
    // text exists. Return a draft without rewriting an uncertain ID.
    const uncertain = !!strip && !confirmed &&
      (strip.tiny || needsExactRead(result.text, strip.width));
    onProgress(100);
    return withLinkRepairs({ ...result, needsReview: !!result.needsReview || uncertain });
  };

  // Preserve provider order and budgets. On a small address-bar crop a
  // successful first read can still be off by a single character.
  const vision = await tryGoogleVisionOCR(input, opts);
  if (vision) {
    if (strip && (isSingleAddress(vision.text) || needsExactRead(vision.text, strip.width))) {
      onProgress(45);
      const second = await tryServerOCR(input, opts, true);
      if (second?.needsReview) return finish({ ...vision, needsReview: true });
      if (second && second.text.trim() === vision.text.trim()) return finish(vision, true);
      if (second) {
        // Accept a change only with independent link verification. Older
        // servers don't expose this evidence, so keep the original there.
        if (second.linkConsensus && isSingleAddress(vision.text) && sameAddress(vision.text, second.text)) {
          return finish({ ...second, rawText: vision.text, correctionsApplied: true }, true);
        }
        return finish({ ...vision, needsReview: true });
      }
    }
    return finish(vision);
  }

  const server = await tryServerOCR(input, opts, !!strip);
  if (server) return finish(server, server.linkConsensus);
  const azure = await tryAzureVisionOCR(input, opts);
  if (azure) return finish(azure);
  const space = await tryOcrSpaceOCR(input, opts);
  if (space) return finish(space);

  // Credit-free fallback, even on a 402/429 or timeout.
  onProgress(8);
  return runAdvancedLocalOCR(input, onProgress, opts, strip);
};

const isSingleAddress = (text: string) =>
  /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}\/\S+$/i.test(text.trim());

// Source width is an upper bound on pixels per character: browser icons
// and margins leave even less space for text. Flag unconfirmed reads of
// dense address bars and long numeric identifiers, not ordinary sentences.
const needsExactRead = (text: string, width: number) => {
  const compact = text.replace(/\s+/g, '');
  return width <= compact.length * 5 &&
    (isSingleAddress(compact) || /^[0-9OolISB|.-]{8,}$/.test(compact));
};

const sameAddress = (a: string, b: string) => {
  const host = (s: string) => s.trim().match(/^(?:https?:\/\/)?[^/]+/i)?.[0];
  return isSingleAddress(b) && host(a) === host(b) &&
    editDistance(a.trim(), b.trim()) <= Math.max(2, Math.floor(a.length * 0.1));
};

// Link repairs apply to EVERY provider's output, not just the local
// engine — a wrapped URL must come back as one clickable token no matter
// which engine read it.
const withLinkRepairs = (r: OCRExtractionResult): OCRExtractionResult => ({
  ...r,
  text: repairLinkTokens(r.text),
  rawText: repairLinkTokens(r.rawText),
  verifiedText: repairLinkTokens(r.verifiedText),
});

// Read the user's ORIGINAL file as a data URL. Cloud OCR providers get
// the untouched pixels whenever the file is small enough: the site's own
// rescale + contrast pass measurably degrades thin screenshot glyphs
// (1/l misread as |, capitals dropped to lowercase inside link IDs).
const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// Google Cloud Vision attempt; returns null on ANY failure (including "no
// key configured") so the caller falls through to the next provider.
const tryGoogleVisionOCR = async (
  file: File,
  opts: LocalOptions
): Promise<OCRExtractionResult | null> => {
  const settings = await getApiSettings().catch(() => null);
  if (!settings) return null;
  if (!settings.googleVision.enabled) return null;
  const apiKey = (settings.googleVision.apiKey || '').trim();
  if (!apiKey) return null;
  try {
    // Original pixels when the file is small enough (Vision accepts up
    // to 20MB); the compressed re-encode is only a size fallback.
    const dataUrl =
      file.size > 0 && file.size <= 5_000_000
        ? await fileToDataUrl(file)
        : await compressImageForOCR(file, {
            handwritingMode: opts.handwritingMode,
            preferLossless: true,
            speedMode: opts.speedMode,
            preprocess: false,
          });
    const content = dataUrl.replace(/^data:[^;]+;base64,/, '');
    if (!content) return null;

    const resp = await fetchWithTimeout(
      `https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [
            {
              image: { content },
              features: [{ type: 'DOCUMENT_TEXT_DETECTION' }],
              imageContext: { languageHints: ['en'] },
            },
          ],
        }),
      },
      15000
    );
    if (!resp.ok) {
      console.warn('Google Vision unavailable — falling back:', resp.status);
      return null;
    }
    const json: any = await resp.json();
    const text: string = json?.responses?.[0]?.fullTextAnnotation?.text || '';
    if (!text.trim()) {
      console.warn('Google Vision returned empty text — falling back');
      return null;
    }
    const cleaned = validateExtractedText(text, { preserveLayout: true });
    return {
      text: cleaned,
      rawText: cleaned,
      verifiedText: cleaned,
      hadUltraVerify: false,
      correctionsApplied: false,
    };
  } catch (err) {
    console.warn('Google Vision error — falling back:', err);
    return null;
  }
};


// Azure AI Vision (Read) attempt; returns null on ANY failure (not
// enabled, no key/endpoint, quota, network, empty text) so the caller
// falls through to the next provider. Uses the synchronous Image
// Analysis 4.0 "read" feature; lines come back in reading order.
const tryAzureVisionOCR = async (
  file: File,
  opts: LocalOptions
): Promise<OCRExtractionResult | null> => {
  const settings = await getApiSettings().catch(() => null);
  if (!settings) return null;
  if (!settings.azure.enabled) return null;
  const apiKey = (settings.azure.apiKey || '').trim();
  const endpoint = (settings.azure.endpoint || '').trim().replace(/\/+$/, '');
  if (!apiKey || !endpoint) return null;
  try {
    // Original pixels when reasonably small (Azure accepts up to 20MB);
    // larger files use the compressed re-encode, like other providers.
    let blob: Blob = file;
    if (!(file.size > 0 && file.size <= 10_000_000)) {
      const dataUrl = await compressImageForOCR(file, {
        handwritingMode: opts.handwritingMode,
        preferLossless: true,
        speedMode: opts.speedMode,
        preprocess: false,
      });
      blob = await (await fetch(dataUrl)).blob();
    }
    const resp = await fetchWithTimeout(
      `${endpoint}/computervision/imageanalysis:analyze?api-version=2024-02-01&features=read`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': apiKey,
          'Content-Type': 'application/octet-stream',
        },
        body: blob,
      },
      20000
    );
    if (!resp.ok) {
      console.warn('Azure Vision unavailable — falling back:', resp.status);
      return null;
    }
    const json: any = await resp.json();
    const blocks: any[] = json?.readResult?.blocks || [];
    const lines: string[] = [];
    for (const b of blocks) {
      for (const l of b?.lines || []) {
        if (l?.text) lines.push(l.text);
      }
    }
    const text = lines.join('\n');
    if (!text.trim()) {
      console.warn('Azure Vision returned empty text — falling back');
      return null;
    }
    const cleaned = validateExtractedText(text, { preserveLayout: true });
    return {
      text: cleaned,
      rawText: cleaned,
      verifiedText: cleaned,
      hadUltraVerify: false,
      correctionsApplied: false,
    };
  } catch (err) {
    console.warn('Azure Vision error — falling back:', err);
    return null;
  }
};

// OCR.space attempt; returns null on ANY failure (including "no key
// configured", quota errors, or an empty parse) so the caller falls
// through to the next provider.
const tryOcrSpaceOCR = async (
  file: File,
  opts: LocalOptions
): Promise<OCRExtractionResult | null> => {
  const settings = await getApiSettings().catch(() => null);
  if (!settings) return null;
  if (!settings.ocrspace.enabled) return null;
  const apiKey = (settings.ocrspace.apiKey || '').trim();
  if (!apiKey) return null;
  try {
    // Send the ORIGINAL file when it fits the free tier (~1MB): the
    // rescale + contrast re-encode measurably degrades thin screenshot
    // glyphs (1/l → |, capitals → lowercase inside link IDs). Larger
    // files fall back to lossless PNG, then JPEG if still oversized.
    let dataUrl: string;
    if (file.size > 0 && file.size <= 1_000_000) {
      dataUrl = await fileToDataUrl(file);
    } else {
      dataUrl = await compressImageForOCR(file, {
        handwritingMode: opts.handwritingMode,
        preferLossless: true,
        speedMode: opts.speedMode,
        preprocess: false,
      });
      if (dataUrl.length > 1_350_000) {
        dataUrl = await compressImageForOCR(file, {
          handwritingMode: opts.handwritingMode,
          preferLossless: false,
          speedMode: opts.speedMode,
          preprocess: false,
        });
      }
    }
    if (!dataUrl) return null;

    // Engine 3 is the primary read (verified 2026-10-21): it is the only
    // free engine that reads small colored keyword pills on pastel
    // prompt cards correctly (PRODUCT/STYLE/PAGES/RULE — Engine 2
    // garbles them: CRODUCT/GYU/CAGED/CuL) and it reads fraction glyphs
    // (½, ¼) that every other engine drops. It occasionally returns an
    // empty result on a transient failure, so any empty/errored Engine 3
    // response falls back to Engine 2 before giving up to the next
    // provider in the chain.
    const callEngine = async (engine: '3' | '2'): Promise<string> => {
      const form = new FormData();
      form.append('apikey', apiKey);
      form.append('base64Image', dataUrl);
      form.append('language', 'eng');
      form.append('OCREngine', engine);
      form.append('scale', 'true');
      form.append('isOverlayRequired', 'false');
      form.append('detectOrientation', 'true');
      const resp = await fetchWithTimeout(
        'https://api.ocr.space/parse/image',
        {
          method: 'POST',
          body: form,
        },
        engine === '3' ? 30000 : 25000
      );
      if (!resp.ok) {
        console.warn(`OCR.space engine ${engine} unavailable:`, resp.status);
        return '';
      }
      const json: any = await resp.json();
      if (json?.IsErroredOnProcessing) {
        console.warn(`OCR.space engine ${engine} processing error:`, json?.ErrorMessage);
        return '';
      }
      return json?.ParsedResults?.[0]?.ParsedText || '';
    };

    let text = await callEngine('3');
    if (!text.trim()) {
      console.warn('OCR.space engine 3 empty — retrying with engine 2');
      text = await callEngine('2');
    }
    if (!text.trim()) {
      console.warn('OCR.space returned empty text — falling back');
      return null;
    }
    const cleaned = validateExtractedText(text, { preserveLayout: true });
    return {
      text: cleaned,
      rawText: cleaned,
      verifiedText: cleaned,
      hadUltraVerify: false,
      correctionsApplied: false,
    };
  } catch (err) {
    console.warn('OCR.space error — falling back:', err);
    return null;
  }
};

// Single server attempt; returns null on any failure so the caller goes local.
const tryServerOCR = async (
  file: File,
  opts: LocalOptions,
  prepared = false
): Promise<(OCRExtractionResult & { linkConsensus?: boolean }) | null> => {
  try {
    const imageBase64 = prepared ? await fileToDataUrl(file) : await compressImageForOCR(file, {
      handwritingMode: opts.handwritingMode,
      preferLossless: false,
      speedMode: opts.speedMode,
      preprocess: !opts.handwritingMode,
    });

    const result = await raceTimeout(
      supabase.functions.invoke('ocr', {
      body: {
        imageBase64,
        fileName: file.name,
        preserveFormatting: opts.preserveFormatting,
        handwritingMode: opts.handwritingMode,
        formattedMode: opts.formattedMode,
        speedMode: opts.speedMode,
        },
      }),
      15000
    );
    if (!result) {
      console.warn('Server OCR timed out (15s) - falling back');
      return null;
    }
    if (result.error) {
      console.warn('Server OCR unavailable — using credit-free local engine:', result.error);
      return null;
    }

    const data: any = result.data;
    const text = typeof data?.text === 'string' ? data.text : '';
    if (!text.trim()) {
      console.warn('Server OCR returned empty text — using credit-free local engine');
      return null;
    }

    return {
      text: validateExtractedText(text, { preserveLayout: true }),
      rawText: validateExtractedText(
        typeof data?.rawText === 'string' ? data.rawText : text,
        { preserveLayout: true }
      ),
      verifiedText: validateExtractedText(
        typeof data?.verifiedText === 'string' ? data.verifiedText : text,
        { preserveLayout: true }
      ),
      hadUltraVerify: Boolean(data?.hadUltraVerify),
      linkConsensus: data?.linkConsensus === true,
      needsReview: data?.linkDisagreement === true,
      correctionsApplied:
        typeof data?.correctionsApplied === 'boolean' ? data.correctionsApplied : false,
    };
  } catch (err) {
    console.warn('Server OCR error — using credit-free local engine:', err);
    return null;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Advanced LOCAL OCR engine (no credits, no network beyond Tesseract assets)
// ─────────────────────────────────────────────────────────────────────────────

interface OcrWord {
  text: string;
  confidence: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface OcrLine {
  text: string;
  confidence: number;
  words: OcrWord[];
  /** Line top / bottom as a fraction of image height (0..1). */
  ny0: number;
  ny1: number;
  source: string;
}

interface PassResult {
  lines: OcrLine[];
  rawText: string;
  rawConfidence: number;
  source: string;
  canvas: HTMLCanvasElement;
}

interface ImageVariant {
  name: string;
  canvas: HTMLCanvasElement;
}

const median = (values: number[]): number => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

const loadImageElement = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error('Could not decode the image file'));
    };
    img.src = URL.createObjectURL(file);
  });

// Tiny, wide screenshots can have only 4–8 pixels per glyph. Upscale
// once, without JPEG, hard thresholding, or cropping any edge characters.
// Keep documents, handwriting and screenshots at readable sizes untouched.
const prepareSmallScreenshot = async (file: File, opts: LocalOptions) => {
  if (opts.handwritingMode || opts.speedMode !== 'precision' || file.size > 500_000) return;
  try {
    const img = await loadImageElement(file);
    const { naturalWidth: w, naturalHeight: h } = img;
    if (!h || h > 80 || w < 3 * h || w > 1000) return;
    const scale = Math.min(8, 1800 / w, 240 / h);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png || png.size > 1_000_000) return;
    return {
      file: new File([png], file.name.replace(/\.[^.]+$/, '') + '.png', { type: 'image/png' }),
      tiny: h <= 40,
      width: w,
    };
  } catch {
    // Canvas or decode failed. Keep the original provider fallbacks intact.
    return;
  }
};

const cloneCanvas = (src: HTMLCanvasElement): HTMLCanvasElement => {
  const out = document.createElement('canvas');
  out.width = src.width;
  out.height = src.height;
  const ctx = out.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  return out;
};

const readGray = (canvas: HTMLCanvasElement): Float32Array => {
  const ctx = canvas.getContext('2d')!;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const gray = new Float32Array(canvas.width * canvas.height);
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    gray[p] = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
  }
  return gray;
};

const writeGray = (canvas: HTMLCanvasElement, gray: Float32Array): void => {
  const ctx = canvas.getContext('2d')!;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    const v = Math.max(0, Math.min(255, Math.round(gray[p])));
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
};

const toGrayscale = (src: HTMLCanvasElement): HTMLCanvasElement => {
  const out = cloneCanvas(src);
  const gray = readGray(out);
  writeGray(out, gray);
  return out;
};

// Histogram (percentile) contrast stretch: maps the 1st pct to 0 and 99th to 255.
const contrastStretchInPlace = (canvas: HTMLCanvasElement, lowPct = 0.01, highPct = 0.99): void => {
  const gray = readGray(canvas);
  const hist = new Uint32Array(256);
  for (let i = 0; i < gray.length; i++) hist[Math.max(0, Math.min(255, Math.round(gray[i])))]++;
  const total = gray.length;
  let lo = 0;
  let acc = 0;
  const loCount = total * lowPct;
  while (lo < 255 && acc + hist[lo] <= loCount) {
    acc += hist[lo];
    lo++;
  }
  let hi = 255;
  acc = 0;
  const hiCount = total * (1 - highPct);
  while (hi > 0 && acc + hist[hi] <= hiCount) {
    acc += hist[hi];
    hi--;
  }
  if (hi <= lo) return;
  const scale = 255 / (hi - lo);
  for (let i = 0; i < gray.length; i++) {
    gray[i] = (gray[i] - lo) * scale;
  }
  writeGray(canvas, gray);
};

// Unsharp masking with a cheap integral-image 3x3 blur.
const unsharpMaskInPlace = (canvas: HTMLCanvasElement, amount: number): void => {
  const w = canvas.width;
  const h = canvas.height;
  const gray = readGray(canvas);
  const integral = new Float64Array(w * h);
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      rowSum += gray[idx];
      integral[idx] = rowSum + (y > 0 ? integral[idx - w] : 0);
    }
  }
  const areaMean = (x0: number, y0: number, x1: number, y1: number): number => {
    x0 = Math.max(0, x0);
    y0 = Math.max(0, y0);
    x1 = Math.min(w - 1, x1);
    y1 = Math.min(h - 1, y1);
    const A = x0 > 0 && y0 > 0 ? integral[(y0 - 1) * w + (x0 - 1)] : 0;
    const B = y0 > 0 ? integral[(y0 - 1) * w + x1] : 0;
    const C = x0 > 0 ? integral[y1 * w + (x0 - 1)] : 0;
    const D = integral[y1 * w + x1];
    return (D - B - C + A) / ((x1 - x0 + 1) * (y1 - y0 + 1));
  };
  const out = new Float32Array(gray.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const blur = areaMean(x - 1, y - 1, x + 1, y + 1);
      out[idx] = gray[idx] + amount * (gray[idx] - blur);
    }
  }
  writeGray(canvas, out);
};

// Global Otsu binarization — excellent for clean scans / screenshots.
const otsuBinarize = (src: HTMLCanvasElement): HTMLCanvasElement => {
  const out = cloneCanvas(src);
  const gray = readGray(out);
  const hist = new Uint32Array(256);
  for (let i = 0; i < gray.length; i++) hist[Math.max(0, Math.min(255, Math.round(gray[i])))]++;
  const total = gray.length;
  let sum = 0;
  for (let t = 0; t < 256; t++) sum += t * hist[t];
  let sumB = 0;
  let wB = 0;
  let maxVar = -1;
  let threshold = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > maxVar) {
      maxVar = between;
      threshold = t;
    }
  }
  for (let i = 0; i < gray.length; i++) gray[i] = gray[i] > threshold ? 255 : 0;
  writeGray(out, gray);
  return out;
};

// Build the preprocessing variants every pass runs on.
// Printed text gets binarization variants; handwriting must not be binarized
// (thresholding destroys pen strokes), so it gets gentle contrast variants only.
const buildVariants = (img: HTMLImageElement, opts: LocalOptions): ImageVariant[] => {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) throw new Error('Could not decode the image file');

  const longest = Math.max(w, h);
  const shortest = Math.min(w, h);
  const minShort = opts.handwritingMode ? 1600 : 1400;
  const maxLong = 3200;
  let scale = 1;
  if (shortest < minShort) scale = minShort / shortest;
  if (longest * scale > maxLong) scale = maxLong / longest;
  const dw = Math.max(1, Math.round(w * scale));
  const dh = Math.max(1, Math.round(h * scale));

  const base = document.createElement('canvas');
  base.width = dw;
  base.height = dh;
  const bctx = base.getContext('2d')!;
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = 'high';
  bctx.drawImage(img, 0, 0, dw, dh);

  const variants: ImageVariant[] = [];

  // 1) Normalized: grayscale + contrast stretch (+ mild sharpen for print).
  const normalized = toGrayscale(base);
  contrastStretchInPlace(normalized);
  if (!opts.handwritingMode) unsharpMaskInPlace(normalized, 1.1);
  variants.push({ name: 'normalized', canvas: normalized });

  if (opts.handwritingMode) {
    // 2) Handwriting-friendly gentle-contrast variant (no thresholding).
    const contrast = toGrayscale(base);
    contrastStretchInPlace(contrast, 0.02, 0.98);
    variants.push({ name: 'contrast', canvas: contrast });
  } else {
    // 2) Otsu binary variant.
    variants.push({ name: 'otsu', canvas: otsuBinarize(normalized) });
    // 3) Adaptive (local-mean) threshold variant — good for uneven lighting.
    const adaptive = cloneCanvas(normalized);
    applyOcrPreprocessing(adaptive.getContext('2d')!, adaptive.width, adaptive.height);
    variants.push({ name: 'adaptive', canvas: adaptive });
    // 4) Precision only: extra-sharpened variant.
    if (opts.speedMode === 'precision') {
      const sharp = cloneCanvas(normalized);
      unsharpMaskInPlace(sharp, 2.0);
      variants.push({ name: 'sharp', canvas: sharp });
    }
  }

  if (opts.speedMode === 'fast') return variants.slice(0, 1);
  if (opts.speedMode === 'balanced') return variants.slice(0, opts.handwritingMode ? 2 : 3);
  return variants;
};

// ─────────────────────────────────────────────────────────────────────────────
// Tesseract passes + word-level fusion
// ─────────────────────────────────────────────────────────────────────────────

interface PassConfig {
  name: string;
  /** PSM value as string for setParameters. */
  psm: string;
  dpi: string;
}

const passConfigs = (opts: LocalOptions): PassConfig[] => {
  if (opts.handwritingMode) {
    // Handwriting: single uniform text block, high DPI, no binarization.
    return [{ name: 'handwriting', psm: '6', dpi: '420' }];
  }
  if (opts.speedMode === 'fast') {
    return [{ name: 'auto', psm: '3', dpi: '350' }];
  }
  if (opts.speedMode === 'balanced') {
    return [
      { name: 'auto', psm: '3', dpi: '350' },
      { name: 'block', psm: '6', dpi: '400' },
    ];
  }
  return [
    { name: 'auto', psm: '3', dpi: '350' },
    { name: 'block', psm: '6', dpi: '400' },
    { name: 'sparse', psm: '11', dpi: '350' },
  ];
};

const runVariantPasses = async (
  variant: ImageVariant,
  configs: PassConfig[],
  opts: LocalOptions,
  onPassDone: () => void
): Promise<PassResult[]> => {
  const worker = await Tesseract.createWorker('eng');
  const results: PassResult[] = [];
  try {
    for (const cfg of configs) {
      await worker.setParameters({
        tessedit_pageseg_mode: cfg.psm,
        tessedit_ocr_engine_mode: '1', // LSTM only
        user_defined_dpi: cfg.dpi,
        preserve_interword_spaces: '1',
      } as any);

      // Request blocks output explicitly: without it the returned page has no
      // word geometry and the precision engine degrades to raw-text mode.
      const { data } = await worker.recognize(variant.canvas, {}, { blocks: true } as any);
      const lines = extractLines(data, variant.canvas);
      results.push({
        lines,
        rawText: (data as any)?.text || '',
        rawConfidence: (data as any)?.confidence || 0,
        source: `${variant.name}/${cfg.name}`,
        canvas: variant.canvas,
      });
      onPassDone();
    }
  } finally {
    try {
      await worker.terminate();
    } catch {
      /* ignore */
    }
  }
  return results;
};

// Turn Tesseract output into reading-order lines with per-word confidence.
// The output shape differs between builds: some return flat `words`, others
// only the hierarchical `blocks` tree — flatten whichever exists before
// giving up, because the precision engine needs word geometry for line
// voting and junk rejection.
const collectRawWords = (data: any): any[] => {
  if (Array.isArray(data?.words) && data.words.length) return data.words;
  const out: any[] = [];
  const walk = (blocks: any[]) => {
    for (const block of blocks || []) {
      for (const para of block?.paragraphs || []) {
        for (const line of para?.lines || []) {
          for (const w of line?.words || []) out.push(w);
        }
      }
    }
  };
  walk(data?.blocks);
  if (out.length === 0) walk(data?.layoutBlocks);
  if (out.length === 0 && typeof data?.tsv === 'string') {
    // Last resort: parse the TSV dump (level 5 rows are words).
    const rows = data.tsv.split('\n');
    for (const row of rows) {
      const cols = row.split('\t');
      if (cols.length >= 12 && cols[0] === '5' && cols[11]?.trim()) {
        const left = parseFloat(cols[6]) || 0;
        const top = parseFloat(cols[7]) || 0;
        const width = parseFloat(cols[8]) || 0;
        const height = parseFloat(cols[9]) || 0;
        out.push({
          text: cols[11],
          confidence: parseFloat(cols[10]) || 0,
          bbox: { x0: left, y0: top, x1: left + width, y1: top + height },
        });
      }
    }
  }
  return out;
};

export const extractLines = (data: any, canvas: HTMLCanvasElement): OcrLine[] => {
  const H = canvas.height || 1;
  const rawWords: any[] = collectRawWords(data);
  const words: OcrWord[] = [];

  for (const w of rawWords) {
    const t = typeof w?.text === 'string' ? w.text.trim() : '';
    if (!t) continue;
    const b = w?.bbox || {};
    words.push({
      text: t,
      confidence: typeof w?.confidence === 'number' ? w.confidence : 0,
      x0: b.x0 || 0,
      y0: b.y0 || 0,
      x1: b.x1 || 0,
      y1: b.y1 || 0,
    });
  }

  if (words.length === 0) {
    // No word boxes (some PSM modes) — keep raw text lines as a last resort.
    const rawText = typeof data?.text === 'string' ? data.text : '';
    const conf = typeof data?.confidence === 'number' ? data.confidence : 0;
    return rawText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({ text: line, confidence: conf, words: [], ny0: -1, ny1: -1, source: 'raw' }));
  }

  // Cluster words into lines by vertical center proximity.
  const sorted = [...words].sort((a, b) => (a.y0 + a.y1) / 2 - (b.y0 + b.y1) / 2);
  const medH = median(sorted.map((w) => Math.max(1, w.y1 - w.y0)));
  const tol = Math.max(4, medH * 0.6);
  const clusters: OcrWord[][] = [];
  for (const w of sorted) {
    const cy = (w.y0 + w.y1) / 2;
    let placed = false;
    for (const c of clusters) {
      const ccy = (c[0].y0 + c[0].y1) / 2;
      if (Math.abs(cy - ccy) <= tol) {
        c.push(w);
        placed = true;
        break;
      }
    }
    if (!placed) clusters.push([w]);
  }

  return clusters
    .map((c) => {
      const lineWords = [...c].sort((a, b) => a.x0 - b.x0);
      const text = lineWords.map((w) => w.text).join(' ');
      const confidence =
        lineWords.reduce((s, w) => s + w.confidence, 0) / Math.max(1, lineWords.length);
      const ny0 = Math.min(...lineWords.map((w) => w.y0)) / H;
      const ny1 = Math.max(...lineWords.map((w) => w.y1)) / H;
      return { text, confidence, words: lineWords, ny0, ny1, source: '' };
    })
    .sort((a, b) => a.ny0 - b.ny0);
};

// Fuse passes: lines overlapping in normalized-Y vote; the highest-confidence
// reading of each visual line wins. Geometry lines win over raw-text fallbacks.
// ── Word-vote fusion ────────────────────────────────────────────────────────
// Line-level fusion fails on real screenshots: different passes group the
// same visual rows differently (one merges two rows into a line, another
// splits them), so whole junk lines and duplicate copies survive. Voting at
// the WORD level avoids all of that:
//  1. Every word from every pass is clustered by position (all variants share
//     one canvas size, so pixel coordinates are directly comparable).
//  2. Per position, the reading with the most votes wins; ties break on total
//     confidence. Real words are read identically by many passes — decorative
//     graphics (sparkline squiggles, logos) are read differently each time or
//     not at all, so their readings never collect votes.
//  3. Lines are rebuilt from the surviving words only.
// Nothing is rewritten, spell-checked or dictionary-corrected: unreliable
// glyphs are simply not printed.
interface WordVote {
  text: string;
  count: number;
  sumConf: number;
  best: OcrWord & { source: string };
}
interface WordCluster {
  nx: number;
  ny: number;
  hn: number; // running average word height, normalized
  wn: number; // running average word width, normalized
  joins: number;
  votes: Map<string, WordVote>;
}

const wordVoteFuse = (passes: PassResult[]): OcrLine[] | null => {
  const ref = passes.find((p) => p.canvas.width > 0) || passes[0];
  if (!ref) return null;
  const W = ref.canvas.width || 1;
  const H = ref.canvas.height || 1;

  const words: Array<OcrWord & { source: string }> = [];
  for (const p of passes) {
    for (const l of p.lines) {
      if (l.ny0 < 0) continue;
      for (const w of l.words) words.push({ ...w, source: p.source });
    }
  }
  if (words.length === 0) return null;

  words.sort((a, b) => (a.y0 + a.y1) / 2 - (b.y0 + b.y1) / 2 || a.x0 - b.x0);
  const clusters: WordCluster[] = [];
  for (const w of words) {
    const nx = (w.x0 + w.x1) / 2 / W;
    const ny = (w.y0 + w.y1) / 2 / H;
    const nw = (w.x1 - w.x0) / W;
    const hn = (w.y1 - w.y0) / H;
    let target: WordCluster | null = null;
    let bestDist = Infinity;
    for (const c of clusters) {
      // Vertical tolerance scales with the word's own height: passes
      // routinely disagree on a word's vertical centre by several pixels
      // on upscaled/binarized variants — a fixed tight fraction of page
      // height splits ONE printed word into two clusters that both win,
      // and the word gets printed twice. (Verified on a real user
      // screenshot: same word at cy 0.116 in 10 passes, 0.126 in 2.)
      const yTol = Math.max(0.012, c.hn * 0.55, hn * 0.55);
      if (Math.abs(c.ny - ny) > yTol) continue;
      // Horizontal tolerance is SYMMETRIC (smaller width wins): with the
      // incoming word's width alone, a wide word ("strawberries,") can
      // swallow a thin neighbour's cluster ("1") — 0.6 × the wide word
      // reaches across the gap — and winner-take-all then deletes the
      // swallowed token entirely.
      const xTol = Math.max(0.02, Math.min(nw, c.wn) * 0.6);
      const dx = Math.abs(c.nx - nx);
      if (dx > xTol) continue;
      const dist = dx + Math.abs(c.ny - ny);
      if (dist < bestDist) {
        bestDist = dist;
        target = c;
      }
    }
    if (!target) {
      target = { nx, ny, hn, wn: nw, joins: 0, votes: new Map() };
      clusters.push(target);
    }
    target.joins++;
    target.nx += (nx - target.nx) / target.joins;
    target.ny += (ny - target.ny) / target.joins;
    target.hn += (hn - target.hn) / target.joins;
    target.wn += (nw - target.wn) / target.joins;
    // Case-SENSITIVE voting: random IDs/codes are case-significant, and a
    // lowercased vote key let a stray lowercase read steal a capital
    // ("dXfPd" → "dxfpd"-style flips). Exact forms vote separately; the
    // form most passes actually wrote wins.
    const key = w.text;
    const vote = target.votes.get(key);
    if (vote) {
      vote.count++;
      vote.sumConf += w.confidence;
      if (w.confidence > vote.best.confidence) vote.best = w;
    } else {
      target.votes.set(key, { text: w.text, count: 1, sumConf: w.confidence, best: w });
    }
  }

  const kept: Array<OcrWord & { source: string }> = [];
  const winners: Array<{
    cluster: WordCluster;
    win: WordVote;
    nx: number;
    len: number;
    avgConf: number;
  }> = [];
  for (const c of clusters) {
    const ranked = [...c.votes.values()].sort(
      (a, b) => b.count - a.count || b.sumConf - a.sumConf
    );
    const win = ranked[0];
    if (!win) continue;
    winners.push({
      cluster: c,
      win,
      nx: c.nx,
      len: win.text.length,
      avgConf: win.sumConf / win.count,
    });
  }
  for (const { win, nx, len, avgConf } of winners) {
    const isShortAlpha = /^[A-Za-z]{1,3}$/.test(win.text);
    const hasDigit = /\d/.test(win.text);
    const isPurePunct = !/[A-Za-z0-9]/.test(win.text);
    let keep: boolean;
    if (isShortAlpha) keep = (win.count >= 2 && avgConf >= 45) || win.best.confidence >= 80;
    // 1–2 char glyph mixes ("[J", "w/" — wallpaper doodles, tick marks)
    // read as low-mid confidence tokens: real ones read ≥80 on good
    // images; art junk clusters around 50–70. Floor at 70.
    else if (len <= 2) keep = avgConf >= 70;
    else if (win.count >= 2) keep = avgConf >= 30 || win.best.confidence >= 55;
    else if (hasDigit) keep = win.best.confidence >= 55;
    else keep = win.best.confidence >= 72;
    // Pure punctuation tokens (rule lines, borders read as — : ( )) only
    // survive when read very consistently and confidently.
    if (keep && isPurePunct) keep = win.count >= 6 && avgConf >= 70;
    // Graphic-strip junk: a column of short tokens that reads DIFFERENTLY on
    // every row (chart sparklines beside a list) — real repeated text in a
    // column reads the same, graphics never do.
    if (keep && len <= 4 && avgConf < 70 && win.count < 6) {
      const bandMates = winners.filter(
        (o) =>
          o.win !== win &&
          Math.abs(o.nx - nx) <= 0.03 &&
          o.len <= 4 &&
          o.win.text.toLowerCase() !== win.text.toLowerCase()
      ).length;
      if (bandMates >= 3) keep = false;
    }
    if (keep) kept.push(win.best);
  }
  if (kept.length === 0) return null;

  // Safety net against split clusters: two surviving words whose boxes
  // substantially overlap are the SAME printed word read at slightly
  // different positions — keep only the stronger one. Genuinely repeated
  // words ("chicken chicken" in a real screenshot) sit side by side and
  // never overlap, so they are untouched. The overlap must be large
  // relative to the WIDER box too: a short fragment ("https:") sitting
  // inside a long word's box is a segmentation shard, not a duplicate —
  // those are handled by the containment rule right below.
  for (let i = kept.length - 1; i >= 0; i--) {
    const a = kept[i];
    for (let j = 0; j < i; j++) {
      const b = kept[j];
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ox <= 0 || oy <= 0) continue;
      const minW = Math.min(a.x1 - a.x0, b.x1 - b.x0);
      const maxW = Math.max(a.x1 - a.x0, b.x1 - b.x0);
      const minH = Math.min(a.y1 - a.y0, b.y1 - b.y0);
      if (ox > minW * 0.4 && ox > maxW * 0.3 && oy > minH * 0.5) {
        if (a.confidence <= b.confidence) kept.splice(i, 1);
        else kept.splice(j, 1);
        break;
      }
    }
  }
  // Fragment containment: a kept word whose text is contained in a
  // longer kept word's text AND whose box sits mostly on top of that
  // word's box on the same line is a shard of it (URLs split as "https:"
  // + "//host/path", or a trailing "com" re-read by some passes). The box
  // does NOT have to be fully inside — shard boxes routinely stick out a
  // few pixels past the parent (underlines, halo) — so majority overlap
  // (≥60% of the shard's own width over the parent) is the test. A real
  // neighbouring word never overlaps its neighbour's box by 60% of its
  // own width, so legitimate text is untouched.
  for (let i = kept.length - 1; i >= 0; i--) {
    const a = kept[i];
    const aCy = (a.y0 + a.y1) / 2;
    const aW = a.x1 - a.x0;
    for (let j = 0; j < kept.length; j++) {
      if (j === i) continue;
      const b = kept[j];
      if ((b.x1 - b.x0) <= aW) continue;
      const bCy = (b.y0 + b.y1) / 2;
      if (Math.abs(aCy - bCy) > Math.max(a.y1 - a.y0, b.y1 - b.y0)) continue;
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      if (ox > aW * 0.6 && b.text.toLowerCase().includes(a.text.toLowerCase())) {
        kept.splice(i, 1);
        break;
      }
    }
  }
  if (kept.length === 0) return null;

  // Rebuild lines from surviving words, clustered by vertical center.
  const medH = median(kept.map((w) => Math.max(1, w.y1 - w.y0))) || 12;
  const tol = Math.max(4, medH * 0.55);
  const sorted = [...kept].sort((a, b) => (a.y0 + a.y1) / 2 - (b.y0 + b.y1) / 2 || a.x0 - b.x0);
  const lineGroups: Array<Array<OcrWord & { source: string }>> = [];
  for (const w of sorted) {
    const cy = (w.y0 + w.y1) / 2;
    const g = lineGroups.find(
      (g) => Math.abs((g[0].y0 + g[0].y1) / 2 - cy) <= tol
    );
    if (g) g.push(w);
    else lineGroups.push([w]);
  }

  let lines: OcrLine[] = lineGroups.map((g) => {
    const ws = [...g].sort((a, b) => a.x0 - b.x0);
    const sourceCounts = new Map<string, number>();
    for (const w of ws) sourceCounts.set(w.source, (sourceCounts.get(w.source) || 0) + 1);
    const source = [...sourceCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    return {
      text: ws.map((w) => w.text).join(' '),
      confidence: ws.reduce((s, w) => s + w.confidence, 0) / ws.length,
      words: ws.map(({ source: _s, ...w }) => w),
      ny0: Math.min(...ws.map((w) => w.y0)) / H,
      ny1: Math.max(...ws.map((w) => w.y1)) / H,
      source,
    };
  });
  lines.sort((a, b) => a.ny0 - b.ny0);

  // Edge-clipped tail words: a neighbouring panel bleeding into the crop —
  // its words are cut by the image edge (x1 ≈ page width) and sit beyond a
  // wide gutter from the line's real body ("…longhorn   date|"). Drop them
  // unless they form a repeated numeric column (receipt prices).
  const numericTailSupport = (x0: number, except: OcrLine) =>
    lines.filter(
      (o) =>
        o !== except &&
        o.words.some((w) => /\d/.test(w.text) && Math.abs(w.x0 - x0) / W <= 0.02)
    ).length;
  for (const l of lines) {
    if (l.words.length < 2) continue;
    for (let i = l.words.length - 1; i >= 1; i--) {
      const w = l.words[i];
      const prev = l.words[i - 1];
      const clipped = w.x1 >= W - 3;
      const gutter = (w.x0 - prev.x1) / W >= 0.12;
      if (!clipped || !gutter) break;
      const numeric = /\d/.test(w.text);
      if (numeric && numericTailSupport(w.x0, l) >= 2) break;
      l.words.splice(i, 1);
    }
    l.text = l.words.map((w) => w.text).join(' ');
  }
  lines = lines.filter((l) => l.words.length > 0);

  // Re-join lines that sloppy passes split apart: two fragments of one
  // visual row sit much closer than the document's real line pitch and
  // their horizontal ranges meet or overlap.
  const medLineH = median(lines.map((l) => l.ny1 - l.ny0)) || 0.02;
  const merged: OcrLine[] = [];
  for (const l of lines) {
    const prev = merged[merged.length - 1];
    if (prev) {
      const dy = ((l.ny0 + l.ny1) / 2) - ((prev.ny0 + prev.ny1) / 2);
      const gapX =
        Math.max(Math.min(...l.words.map((w) => w.x0)), Math.min(...prev.words.map((w) => w.x0))) -
        Math.min(Math.max(...l.words.map((w) => w.x1)), Math.max(...prev.words.map((w) => w.x1)));
      if (dy > 0 && dy < medLineH * 0.85 && gapX / W <= 0.06) {
        const ws = [...prev.words, ...l.words].sort((a, b) => a.x0 - b.x0);
        prev.words = ws;
        prev.text = ws.map((w) => w.text).join(' ');
        prev.confidence = ws.reduce((s, w) => s + w.confidence, 0) / ws.length;
        prev.ny0 = Math.min(prev.ny0, l.ny0);
        prev.ny1 = Math.max(prev.ny1, l.ny1);
        continue;
      }
    }
    merged.push(l);
  }
  lines = merged;

  // Margin fragments: another panel bleeding in at the image edge (cut-off
  // dates/numbers from a neighbouring UI column). Real columns are aligned —
  // several lines share the same left edge — so only ISOLATED short lines in
  // the right-edge strip are dropped. The line must also be CUT OFF by the
  // image edge (x1 ≈ 1.0): a real in-image element that merely sits far
  // right — a chat timestamp like "4:07 pm" — ends well before the edge
  // and must survive.
  const x0n = (l: OcrLine) => Math.min(...l.words.map((w) => w.x0)) / W;
  const x1n = (l: OcrLine) => Math.max(...l.words.map((w) => w.x1)) / W;
  lines = lines.filter((l, i) => {
    if (l.words.length > 3 || x0n(l) < 0.8 || x1n(l) < 0.985) return true;
    const support = lines.filter(
      (o, j) => j !== i && Math.abs(x0n(o) - x0n(l)) <= 0.035
    ).length;
    return support >= 3;
  });

  // Texture/photo junk lines (found 2026-10-22 on a lemon-parmesan pasta
  // pin: 12 confetti lines around 3 real text lines): on photo-heavy
  // images (food, fabric, foliage) Tesseract "reads" the texture as letter/digit confetti —
  // lines built ONLY of 1-2 character tokens ("4 4", "A A", "[4", "y").
  // A real text line virtually always carries a word of 3+ characters.
  // A short-token line survives only when it looks like real short-form
  // prose (2-letter alphabetic words: "I am on it") — texture confetti is
  // single characters or digit/punct mixes. Price-shaped tokens and a
  // numeric-column context (receipt totals) also protect a line. Only
  // applied when the page has enough lines that a stray one is expendable.
  if (lines.length >= 5) {
    lines = lines.filter((l) => {
      if (l.words.some((w) => w.text.length >= 3)) return true;
      if (l.words.some((w) => /\d+[.,]\d+/.test(w.text))) return true;
      const allSingleChar = l.words.every((w) => w.text.length === 1);
      const nonAlpha = l.words.filter((w) => !/^[A-Za-z]+$/.test(w.text)).length;
      if (!allSingleChar && nonAlpha * 2 < l.words.length) return true;
      const hasColumn = l.words.some(
        (w) =>
          /\d/.test(w.text) &&
          lines.filter(
            (o) =>
              o !== l &&
              o.words.some((ow) => ow.text.length >= 3) &&
              o.words.some((ow) => /\d/.test(ow.text) && Math.abs(ow.x0 - w.x0) / W <= 0.02)
          ).length >= 2
      );
      return hasColumn;
    });
  }
  return lines.filter(
    (l, i) =>
      i === 0 ||
      l.text.trim() !== lines[i - 1].text.trim() ||
      Math.abs(l.ny0 - lines[i - 1].ny0) > 0.02
  );
};

export const fusePasses = (passes: PassResult[]): OcrLine[] => {
  // Primary: word-level voting (needs word geometry from ≥1 pass).
  const voted = wordVoteFuse(passes);
  if (voted && voted.length > 0) return voted;

  // No geometry anywhere — best raw-text pass wins.
  const raw = passes.filter((p) => p.rawText.trim());
  if (raw.length === 0) return [];
  raw.sort((a, b) => b.rawConfidence - a.rawConfidence);
  return raw[0].lines;
};

// Digits-only lines (receipts, prices, IDs, dates) are re-read from a cropped,
// upscaled strip with a digits/punctuation whitelist + numeric mode. This is the
// most reliable way to stop 0/O, 1/l/I, 5/S, 8/B confusions in numbers.
const NUMERIC_LINE_RE = /^[0-9\s.,:;/%$€£+\-()\[\]°§#*'"!?|~^_=<>&@×·–—]+$/;
const NUMERIC_WHITELIST = '0123456789.,:;/%$€£+-()[]°§#*\'"!?|~^_=<>&@×·–— ';

const refineNumericLines = async (
  lines: OcrLine[],
  passes: PassResult[],
  opts: LocalOptions
): Promise<OcrLine[]> => {
  if (opts.handwritingMode || opts.speedMode === 'fast') return lines;
  const out: OcrLine[] = [];
  for (const line of lines) {
    if (!NUMERIC_LINE_RE.test(line.text) || line.words.length === 0 || line.text.trim().length < 2) {
      out.push(line);
      continue;
    }
    try {
      const improved = await numericRereadLine(line, passes);
      out.push(improved || line);
    } catch {
      out.push(line);
    }
  }
  return out;
};

const numericRereadLine = async (
  line: OcrLine,
  passes: PassResult[]
): Promise<OcrLine | null> => {
  const pass = passes.find((p) => p.source === line.source) || passes[0];
  if (!pass) return null;
  const canvas = pass.canvas;

  const x0 = Math.min(...line.words.map((w) => w.x0));
  const x1 = Math.max(...line.words.map((w) => w.x1));
  const y0 = Math.min(...line.words.map((w) => w.y0));
  const y1 = Math.max(...line.words.map((w) => w.y1));
  const lh = Math.max(1, y1 - y0);
  const pad = lh * 0.35;
  const cx0 = Math.max(0, Math.floor(x0 - pad));
  const cy0 = Math.max(0, Math.floor(y0 - pad));
  const cx1 = Math.min(canvas.width, Math.ceil(x1 + pad));
  const cy1 = Math.min(canvas.height, Math.ceil(y1 + pad));
  const cw = cx1 - cx0;
  const ch = cy1 - cy0;
  if (cw < 8 || ch < 8) return null;

  const k = Math.min(4, Math.max(1, 160 / ch));
  const crop = document.createElement('canvas');
  crop.width = Math.round(cw * k);
  crop.height = Math.round(ch * k);
  const cctx = crop.getContext('2d')!;
  cctx.imageSmoothingEnabled = true;
  cctx.imageSmoothingQuality = 'high';
  cctx.drawImage(canvas, cx0, cy0, cw, ch, 0, 0, crop.width, crop.height);

  const worker = await Tesseract.createWorker('eng');
  try {
    await worker.setParameters({
      tessedit_pageseg_mode: '7', // single text line
      tessedit_ocr_engine_mode: '1',
      user_defined_dpi: '400',
      tessedit_char_whitelist: NUMERIC_WHITELIST,
      classify_bln_numeric_mode: '1',
      preserve_interword_spaces: '1',
    } as any);
    const { data } = await worker.recognize(crop, {}, { blocks: true } as any);
    const text = ((data as any)?.text || '').replace(/\s+/g, ' ').trim();
    const conf = (data as any)?.confidence || 0;
    if (text && NUMERIC_LINE_RE.test(text) && conf >= line.confidence) {
      return { ...line, text, confidence: conf, source: `${line.source}/numeric` };
    }
  } finally {
    try {
      await worker.terminate();
    } catch {
      /* ignore */
    }
  }
  return null;
};

// ─────────────────────────────────────────────────────────────────────────────
// Link / ID rescue. Random link IDs (Google Docs, share links, tokens) have
// no dictionary context, so a single full-page read regularly swaps look-
// alike glyphs inside them (S/5, O/0, l/1, 8/B). Lines that look like a
// URL, an email, or a long ID token are re-read: the line's own region is
// cropped from up to 3 different variant canvases at 2 zoom levels and
// recognized as a SINGLE line with a URL-safe character whitelist, and a
// consensus vote across those independent re-reads picks the reading.
// Nothing is guessed or "corrected" — this is only more, bigger looks at
// the same pixels, exactly like the numeric re-read above.
// ─────────────────────────────────────────────────────────────────────────────

const URL_CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~:/?#[]@!$&'()*+,;=%";

const looksLikeLinkLine = (text: string): boolean => {
  const t = text.trim();
  if (t.length < 12 || /\s/.test(t)) return false;
  if (/https?:\/\//i.test(t)) return true;
  if (/www\./i.test(t)) return true;
  if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(t)) return true;
  // One long unbroken ID/code token (doc IDs, share tokens, hashes).
  if (/^[^\s]*[A-Za-z0-9_-]{24,}[^\s]*$/.test(t)) return true;
  // Wrapped-URL continuation line: a single unbroken token with URL anatomy.
  if (
    !/\s/.test(text.trim()) &&
    (t.includes('/') || t.includes('?') || t.includes('=')) &&
    /^[A-Za-z0-9\-._~:/?#@!$&'()*+,;=%]+$/.test(t)
  ) {
    return true;
  }
  return false;
};

const editDistance = (a: string, b: string): number => {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > Math.max(4, Math.floor(Math.max(m, n) * 0.25))) return Infinity;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = cur;
  }
  return prev[n];
};

/** Pure consensus picker — exported so the offline harness can test it. */
export const pickLinkConsensus = (
  fusedText: string,
  rescueReads: Array<{ text: string; confidence: number }>
): string | null => {
  const clean = (s: string) => s.replace(/\s+/g, '');
  const base = clean(fusedText);
  if (!base) return null;
  const votes = new Map<string, { count: number; confSum: number }>();
  const add = (s: string, c: number) => {
    const k = clean(s);
    if (!k) return;
    const v = votes.get(k) || { count: 0, confSum: 0 };
    v.count++;
    v.confSum += c;
    votes.set(k, v);
  };
  add(fusedText, 0);
  for (const r of rescueReads) add(r.text, r.confidence);
  const ranked = [...votes.entries()].sort(
    (a, b) => b[1].count - a[1].count || b[1].confSum - a[1].confSum
  );
  const [bestText, best] = ranked[0];
  if (bestText === base) return null; // re-reads agree with the fused line
  if (best.count < 2 || best.count === ranked[1]?.[1].count) return null; // needs a real consensus, not one stray read
  // Guard: the winner must still be recognizably the same string — small
  // edit distance from the fused reading — a wild misread never replaces it.
  if (editDistance(bestText, base) > Math.max(3, Math.floor(base.length * 0.2))) {
    return null;
  }
  return bestText;
};

const linkRescueReads = async (
  line: OcrLine,
  passes: PassResult[]
): Promise<Array<{ text: string; confidence: number }>> => {
  const canvases: HTMLCanvasElement[] = [];
  for (const p of passes) {
    if (p.canvas && !canvases.includes(p.canvas)) canvases.push(p.canvas);
    if (canvases.length >= 3) break;
  }
  if (canvases.length === 0 || line.words.length === 0) return [];

  const x0 = Math.min(...line.words.map((w) => w.x0));
  const x1 = Math.max(...line.words.map((w) => w.x1));
  const y0 = Math.min(...line.words.map((w) => w.y0));
  const y1 = Math.max(...line.words.map((w) => w.y1));
  const lh = Math.max(1, y1 - y0);
  const pad = lh * 0.35;

  const reads: Array<{ text: string; confidence: number }> = [];
  const worker = await Tesseract.createWorker('eng');
  try {
    for (const canvas of canvases) {
      const cx0 = Math.max(0, Math.floor(x0 - pad));
      const cy0 = Math.max(0, Math.floor(y0 - pad));
      const cx1 = Math.min(canvas.width, Math.ceil(x1 + pad));
      const cy1 = Math.min(canvas.height, Math.ceil(y1 + pad));
      const cw = cx1 - cx0;
      const ch = cy1 - cy0;
      if (cw < 8 || ch < 8) continue;
      for (const targetH of [300, 600]) {
        const k = Math.min(6, Math.max(1, targetH / ch));
        const crop = document.createElement('canvas');
        crop.width = Math.round(cw * k);
        crop.height = Math.round(ch * k);
        const cctx = crop.getContext('2d')!;
        cctx.imageSmoothingEnabled = true;
        cctx.imageSmoothingQuality = 'high';
        cctx.drawImage(canvas, cx0, cy0, cw, ch, 0, 0, crop.width, crop.height);
        await worker.setParameters({
          tessedit_pageseg_mode: '7', // single text line
          tessedit_ocr_engine_mode: '1',
          user_defined_dpi: '400',
          tessedit_char_whitelist: URL_CHARSET,
          preserve_interword_spaces: '1',
        } as any);
        const { data } = await worker.recognize(crop, {}, { blocks: true } as any);
        const text = ((data as any)?.text || '').replace(/\s+/g, ' ').trim();
        if (text) reads.push({ text, confidence: (data as any)?.confidence || 0 });
      }
    }
  } finally {
    try {
      await worker.terminate();
    } catch {
      /* ignore */
    }
  }
  return reads;
};

const refineLinkLines = async (
  lines: OcrLine[],
  passes: PassResult[],
  opts: LocalOptions
): Promise<OcrLine[]> => {
  if (opts.handwritingMode || opts.speedMode === 'fast') return lines;
  const out: OcrLine[] = [];
  for (const line of lines) {
    // Re-reading an entire sentence as a URL strips spaces from real words.
    if (!looksLikeLinkLine(line.text) || line.words.length === 0) {
      out.push(line);
      continue;
    }
    try {
      const reads = await linkRescueReads(line, passes);
      const better = pickLinkConsensus(line.text, reads);
      out.push(
        better ? { ...line, text: better, source: `${line.source}/link-rescue` } : line
      );
    } catch {
      out.push(line);
    }
  }
  return out;
};

// ─────────────────────────────────────────────────────────────────────────────
// Local engine driver
// ─────────────────────────────────────────────────────────────────────────────

const cleanupLayoutText = (text: string): string =>
  text
    .replace(/\r\n?/g, '\n')
    .replace(/\u0000/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n{5,}/g, '\n\n\n\n')
    .trimEnd();

const consensusAddress = (passes: PassResult[]): string | null => {
  const votes = new Map<string, Set<HTMLCanvasElement>>();
  for (const pass of passes) {
    const text = pass.rawText.trim();
    if (!text || pass.rawConfidence < 65) continue;
    if (!isSingleAddress(text) && !/^\d{8,}$/.test(text)) return null;
    const sources = votes.get(text) ?? new Set<HTMLCanvasElement>();
    sources.add(pass.canvas);
    votes.set(text, sources);
  }
  const [first, second] = [...votes.entries()].sort((a, b) => b[1].size - a[1].size);
  if (!first || first[1].size < 2 || first[1].size === second?.[1].size) return null;
  return first[0];
};

const runAdvancedLocalOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  opts: LocalOptions,
  strip?: { tiny: boolean; width: number }
): Promise<OCRExtractionResult> => {
  const tiny = !!strip?.tiny;
  let img: HTMLImageElement;
  try {
    img = await loadImageElement(file);
  } catch {
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }

  onProgress(14);
  const variants = buildVariants(img, opts);
  onProgress(24);

  const configs = passConfigs(opts);
  const totalPasses = variants.length * configs.length;
  let donePasses = 0;
  const passes: PassResult[] = [];
  // Variants are independent (each runVariantPasses owns its worker), so
  // run two at a time instead of strictly sequentially - same passes,
  // same fusion, roughly half the wall-clock time. Concurrency stays at
  // 2 to bound WASM memory on low-end phones.
  let variantIdx = 0;
  const runNextVariant = async (): Promise<void> => {
    while (variantIdx < variants.length) {
      const variant = variants[variantIdx++];
      try {
        const results = await runVariantPasses(variant, configs, opts, () => {
          donePasses++;
          onProgress(Math.round(24 + (donePasses / Math.max(1, totalPasses)) * 56));
        });
        passes.push(...results);
      } catch (error) {
        // A failed worker should never discard the other variants' text.
        console.warn('Local OCR variant unavailable:', variant.name, error);
      }
    }
  };
  await Promise.all([runNextVariant(), runNextVariant()]);
  if (!passes.length) throw new Error('Local OCR unavailable');

  onProgress(84);
  // For one small address bar prefer a complete reading supported by
  // different image variants. Word fusion can append isolated icon shards.
  if (strip) {
    const address = consensusAddress(passes);
    if (address) {
      onProgress(100);
      return withLinkRepairs({
        text: address, rawText: address, verifiedText: address,
        hadUltraVerify: false, correctionsApplied: false, needsReview: tiny,
      });
    }
  }
  const fused = fusePasses(passes);

  onProgress(88);
  const refined = await refineNumericLines(fused, passes, opts);

  onProgress(91);
  const linkRefined = await refineLinkLines(refined, passes, opts);

  onProgress(94);
  let text = cleanupLayoutText(linkRefined.map((l) => l.text).join('\n'));
  // Conservative, link-scoped repairs only — never rewrite ordinary words.
  text = repairLinkTokens(text);
  text = validateExtractedText(text, { preserveLayout: true });
  onProgress(100);

  // Low-confidence URLs and IDs are still useful as editable drafts.
  // Suppress isolated toolbar fragments when no pass can read a word.
  const uncertainId = !!strip && needsExactRead(text, strip.width);
  const onlyFragments = tiny && !uncertainId && !/[\p{L}\p{N}]{3}/u.test(text) &&
    !passes.some(pass => pass.rawText.trim() && pass.rawConfidence >= 55);
  if (!text.trim() || onlyFragments) throw new NoReadableTextError();

  return {
    text,
    rawText: text,
    verifiedText: text,
    hadUltraVerify: false,
    correctionsApplied: true,
    needsReview: tiny || uncertainId,
  };
};

// Link-scoped OCR repairs. Per project rules, links/emails are random strings
// with no dictionary context — so ONLY mechanical, unambiguous fixes are applied
// (broken scheme, @ mistaken for a dot inside a domain, space inside a URL).
// No letter/digit guesses are ever made inside link tokens.
const LINK_TOKEN_RE = /(?:^(?:[A-Za-z0-9-]+\.)+(?:[A-Za-z]{2,}|c0m|0rg|n3t)\/\S+|https?:\/\/[^\s]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+|www\.[^\s]+)/i;

// Homoglyph normalization (2026-10-21): OCR.space Engine 3 sometimes emits
// CYRILLIC/GREEK look-alike letters inside otherwise-Latin link tokens
// ("1TBt…" came back as "1TВт…" — visually identical, but the link is
// broken because the characters are different codepoints). Real URLs and
// emails are ASCII, so inside a link token that is mostly ASCII letters a
// confusable letter is definitionally a misread of its Latin glyph twin.
// This is script normalization, not content guessing: each mapped pair is
// the same printed shape. Tokens that are mostly non-Latin (a genuine
// Cyrillic/Greek URL) stay literal, and prose is never touched — this only
// runs inside repairSingleLinkToken.
const LINK_CONFUSABLES: Record<string, string> = {
  'А': 'A', 'а': 'a', 'В': 'B', 'в': 'b', 'Е': 'E', 'е': 'e',
  'К': 'K', 'к': 'k', 'М': 'M', 'м': 'm', 'Н': 'H',
  'О': 'O', 'о': 'o', 'Р': 'P', 'р': 'p', 'С': 'C', 'с': 'c',
  'Т': 'T', 'т': 't', 'Х': 'X', 'х': 'x', 'у': 'y',
  'І': 'I', 'і': 'i', 'Ј': 'J', 'ј': 'j', 'Ѕ': 'S', 'ѕ': 's',
  'һ': 'h',
  'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H',
  'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O',
  'Ρ': 'P', 'Τ': 'T', 'Χ': 'X', 'ο': 'o',
};

const normalizeLinkConfusables = (t: string): string => {
  if (!/[\u0080-\uffff]/.test(t)) return t;
  const letters = t.replace(/[^A-Za-zЀ-ӿΐ-Ϗ]/g, '');
  if (!letters) return t;
  const asciiCount = (letters.match(/[A-Za-z]/g) || []).length;
  if (asciiCount / letters.length < 0.6) return t; // genuinely non-Latin token
  return t.replace(/[Ѐ-ӿΐ-Ϗ]/g, (c) => LINK_CONFUSABLES[c] ?? c);
};

export const repairLinkTokens = (text: string): string => {
  if (!text) return '';
  return joinWrappedUrlLines(text)
    .split('\n')
    .map((line) =>
      line
        // A space right after ? & = # inside a URL is a read artifact —
        // URLs never contain literal spaces ("edit? usp=" → "edit?usp=").
        .replace(/(https?:\/\/[^\s]*?[?&=#])\s+/g, '$1')
        .split(/(\s+)/)
        .map((token) => (LINK_TOKEN_RE.test(token) ? repairSingleLinkToken(token) : token))
        .join('')
    )
    .join('\n');
};

// A long URL wraps across visual lines in chats/documents, and OCR returns
// the pieces as separate lines — re-joining them WITH a space (or leaving
// the break) makes the link unclickable and wrong. When a line ends with
// an open URL token (contains "://" or starts with "www."), the next
// line's FIRST token is checked: if it is a URL-charset fragment carrying
// a digit or URL symbol (IDs/paths do; ordinary prose words don't), or a
// lone lowercase fragment after a mid-word break, it belongs to the same
// link and is joined with NO space; any remainder of that line follows
// normally. Mechanical and link-scoped only; no characters are guessed.
const joinWrappedUrlLines = (text: string): string => {
  const lines = text.split('\n');
  const out: string[] = [];
  for (const line of lines) {
    const prev = out[out.length - 1];
    if (prev !== undefined) {
      const prevTail = (prev.trimEnd().split(/\s+/).pop() || '') as string;
      const trimmed = line.trim();
      const firstTok = trimmed.split(/\s+/)[0] || '';
      const rest = trimmed.slice(firstTok.length);
      const prevIsOpenUrl = prevTail.includes('://') || /^www\./i.test(prevTail);
      // A token that itself starts a URL (scheme or www.) begins a NEW
      // link — it can never be the wrapped tail of the previous one.
      // Joining it would glue two separate links into one broken token
      // ("https://a.com" + "https://a.com/hardware" — the contact-card
      // regression of 2026-10-20).
      const firstTokStartsNewUrl = LINK_TOKEN_RE.test(firstTok);
      const hasDigitOrSymbol = /[0-9\-_/.?=%~#]/.test(firstTok);
      // A line that is a single lowercase fragment after a URL that broke
      // mid-word ("…/har" + "dware") is also a continuation.
      const singleLowerFragment =
        rest === '' && /^[a-z]/.test(firstTok) && !/[.,;:]$/.test(prevTail);
      if (
        prevIsOpenUrl &&
        !firstTokStartsNewUrl &&
        firstTok.length >= 4 &&
        // Printable ASCII only — the digit/symbol test does the real
        // discrimination; OCR noise inside a genuine fragment ("|" read
        // for "11") must not disqualify it.
        /^[\x21-\x7E]+$/.test(firstTok) &&
        (hasDigitOrSymbol || singleLowerFragment)
      ) {
        out[out.length - 1] = prev.trimEnd() + firstTok + rest;
        continue;
      }
    }
    out.push(line);
  }
  return out.join('\n');
};

const repairSingleLinkToken = (token: string): string => {
  let t = normalizeLinkConfusables(token);
  // Broken scheme forms.
  t = t.replace(/^htps:\/\//i, 'https://');
  t = t.replace(/^htp:\/\//i, 'http://');
  t = t.replace(/^https?:\s*\/\/+/i, (m) => (m.toLowerCase().includes('https') ? 'https://' : 'http://'));
  t = t.replace(/^(https?:\/\/)\s+/i, '$1');
  // "www@domain.com" misread of "www.domain.com".
  t = t.replace(/\bwww@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/i, 'www.$1');
  // "domain@com" misread of "domain.com" — only for known TLDs, and never when
  // it's a real email (token contains an @ followed by a full domain already).
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(t)) {
    t = t.replace(
      /\b([A-Za-z0-9-]+)@(com|org|net|edu|gov|info|biz|io|co|co\.uk|co\.in|de|fr|jp|au|br|ca)\b/gi,
      '$1.$2'
    );
  }
  // TLD digit confusions are unambiguous: c0m / 0rg / n3t are never real TLDs.
  t = t.replace(/^(?:https?:\/\/)?[^/?#]+/i, host =>
    host.replace(/\.c0m$/i, '.com').replace(/\.0rg$/i, '.org').replace(/\.n3t$/i, '.net')
  );
  return t;
};

// ─────────────────────────────────────────────────────────────────────────────
// Server-upload preparation (kept) + shared preprocessing used by variants
// ─────────────────────────────────────────────────────────────────────────────

// Prepare image before sending to server for OCR (fast for screenshots, sharp for handwriting)
const compressImageForOCR = (
  file: File,
  options: { handwritingMode?: boolean; preferLossless?: boolean; speedMode?: 'fast' | 'balanced' | 'precision'; preprocess?: boolean } = {}
): Promise<string> => {
  const { handwritingMode = false, preferLossless = false, speedMode = 'balanced', preprocess = false } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
        URL.revokeObjectURL(img.src);
        return;
      }

      let { width, height } = img;
      const originalLongest = Math.max(width, height);
      const isUpscaling = originalLongest < (handwritingMode ? 1500 : speedMode === 'precision' ? 1300 : speedMode === 'fast' ? 1000 : 1150);

      const minReadableSide = handwritingMode ? 1500 : speedMode === 'precision' ? 1300 : speedMode === 'fast' ? 1000 : 1150;
      const maxSide = handwritingMode ? 2400 : speedMode === 'precision' ? 2100 : speedMode === 'fast' ? 1600 : 1900;

      if (originalLongest < minReadableSide) {
        const upscale = minReadableSide / originalLongest;
        width = Math.round(width * upscale);
        height = Math.round(height * upscale);
      }

      if (Math.max(width, height) > maxSide) {
        const downscale = maxSide / Math.max(width, height);
        width = Math.round(width * downscale);
        height = Math.round(height * downscale);
      }

      canvas.width = width;
      canvas.height = height;
      ctx.imageSmoothingEnabled = !handwritingMode && !isUpscaling;
      ctx.imageSmoothingQuality = speedMode === 'fast' ? 'medium' : 'high';
      ctx.filter = handwritingMode ? 'contrast(112%) brightness(102%)' : 'contrast(108%) brightness(102%)';
      ctx.drawImage(img, 0, 0, width, height);
      ctx.filter = 'none';

      if (preprocess) {
        try {
          applyOcrPreprocessing(ctx, width, height);
        } catch (err) {
          console.warn('OCR preprocessing skipped:', err);
        }
      }

      // Precision uses lossless PNG: JPEG artifacts blur thin glyphs (1/l/I, O/0)
      // inside random link IDs such as Google Docs/Sheets URLs.
      const jpegQuality = speedMode === 'fast' ? 0.86 : 0.9;
      const output = handwritingMode || preferLossless || preprocess || speedMode === 'precision'
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', jpegQuality);

      URL.revokeObjectURL(img.src);
      resolve(output);
    };

    img.onerror = () => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
      URL.revokeObjectURL(img.src);
    };

    img.src = URL.createObjectURL(file);
  });
};

/**
 * Layout-preserving OCR preprocessing:
 *  1. Grayscale (perceptual luminance)
 *  2. Light 3x3 box denoise (reduces JPEG/scan noise without blurring strokes)
 *  3. Adaptive (local mean) thresholding — Sauvola-lite, preserves rows/columns
 *
 * Runs in-place on the provided 2D canvas context. Never crops, rotates or
 * reflows content, so the visible layout (tables, columns) stays intact.
 */
const applyOcrPreprocessing = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const size = width * height;

  // 1. Grayscale into a Float32 buffer for downstream math.
  const gray = new Float32Array(size);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
  }

  // 2. Light 3x3 box denoise via separable integral-image mean.
  const integral = new Float64Array(size);
  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      rowSum += gray[idx];
      integral[idx] = rowSum + (y > 0 ? integral[idx - width] : 0);
    }
  }

  const areaMean = (x0: number, y0: number, x1: number, y1: number): number => {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0);
    x1 = Math.min(width - 1, x1); y1 = Math.min(height - 1, y1);
    const A = x0 > 0 && y0 > 0 ? integral[(y0 - 1) * width + (x0 - 1)] : 0;
    const B = y0 > 0 ? integral[(y0 - 1) * width + x1] : 0;
    const C = x0 > 0 ? integral[y1 * width + (x0 - 1)] : 0;
    const D = integral[y1 * width + x1];
    const area = (x1 - x0 + 1) * (y1 - y0 + 1);
    return (D - B - C + A) / area;
  };

  // 3x3 denoise pass
  const denoised = new Float32Array(size);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      denoised[y * width + x] = areaMean(x - 1, y - 1, x + 1, y + 1);
    }
  }

  // 3. Adaptive mean threshold: window scales with resolution.
  const window = Math.max(11, Math.floor(Math.min(width, height) / 40));
  const half = Math.floor(window / 2);
  const C = 10;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const localMean = areaMean(x - half, y - half, x + half, y + half);
      const v = denoised[p] < localMean - C ? 0 : 255;
      const di = p * 4;
      data[di] = data[di + 1] = data[di + 2] = v;
      data[di + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
};
