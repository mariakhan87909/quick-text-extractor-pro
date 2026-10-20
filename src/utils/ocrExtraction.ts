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

export interface OCRExtractionResult {
  text: string;
  rawText: string;
  verifiedText: string;
  hadUltraVerify: boolean;
  correctionsApplied: boolean;
}

const NO_TEXT_MESSAGE =
  'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';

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

  // 1) Best-effort server OCR. Works when credits exist; on ANY failure we fall
  //    through to the local engine — no more "AI credits exhausted" dead ends.
  const serverResult = await tryServerOCR(file, {
    preserveFormatting,
    handwritingMode,
    formattedMode,
    speedMode,
  });

  if (serverResult) {
    onProgress(100);
    return serverResult;
  }

  // 2) Credit-free advanced local OCR — always available.
  onProgress(8);
  return runAdvancedLocalOCR(file, onProgress, {
    preserveFormatting,
    handwritingMode,
    formattedMode,
    speedMode,
  });
};

// Single server attempt; returns null on any failure so the caller goes local.
const tryServerOCR = async (
  file: File,
  opts: LocalOptions
): Promise<OCRExtractionResult | null> => {
  try {
    const imageBase64 = await compressImageForOCR(file, {
      handwritingMode: opts.handwritingMode,
      preferLossless: false,
      speedMode: opts.speedMode,
      preprocess: !opts.handwritingMode,
    });

    const result = await supabase.functions.invoke('ocr', {
      body: {
        imageBase64,
        fileName: file.name,
        preserveFormatting: opts.preserveFormatting,
        handwritingMode: opts.handwritingMode,
        formattedMode: opts.formattedMode,
        speedMode: opts.speedMode,
      },
    });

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

const extractLines = (data: any, canvas: HTMLCanvasElement): OcrLine[] => {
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
// Word-level cross-pass confirmation.
//
// Why: decorative graphics inside screenshots and scans (chart sparklines, logos,
// rules, textures) get "read" as short junk tokens ("LS", "Wh,", "WAL") that cling
// to otherwise perfect lines. Real words are read identically by several
// independent passes at the same position; junk is unstable — it changes or
// vanishes between passes and scores low confidence. So a word only survives
// when another pass saw (nearly) the same word at the same spot, or when its
// own confidence is high enough to trust on its own. Nothing is rewritten or
// dictionary-corrected — unreliable glyphs are simply not printed.
const editDistance = (a: string, b: string): number => {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...new Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[m][n];
};

const sameWord = (a: string, b: string): boolean => {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x === y) return true;
  const minLen = Math.min(x.length, y.length);
  const d = editDistance(x, y);
  return (minLen >= 4 && d <= 1) || (minLen >= 8 && d <= 2);
};

const validateLineWords = (
  best: OcrLine,
  cluster: OcrLine[],
  widthOf: Map<string, number>
): OcrLine | null => {
  if (best.words.length === 0) return best;

  // Whole junk line seen by a single pass with nothing read confidently.
  if (cluster.length === 1) {
    const anyStrong = best.words.some((w) => w.confidence >= 75);
    if (best.confidence < 50 && !anyStrong) return null;
    return best;
  }

  const widthOfLine = (src: string) => widthOf.get(src) || 1;
  const centerX = (w: OcrWord, src: string) => (w.x0 + w.x1) / 2 / widthOfLine(src);

  // Glyphs of one printed line read at similar confidence; decoration
  // "words" (sparkline squiggles, logo strokes) read much lower than the
  // line they cling to. Kill short tokens far below the line's own level.
  const medConf = median([...best.words].map((w) => w.confidence).sort((a, b) => a - b));

  const kept: OcrWord[] = [];
  for (const w of best.words) {
    const cx = centerX(w, best.source);
    const tolX = Math.max(0.015, ((w.x1 - w.x0) / widthOfLine(best.source)) * 0.9);
    let confirmed = false;
    for (const other of cluster) {
      if (other === best) continue;
      for (const ow of other.words) {
        if (Math.abs(centerX(ow, other.source) - cx) <= tolX && sameWord(w.text, ow.text)) {
          confirmed = true;
          break;
        }
      }
      if (confirmed) break;
    }

    const isShortAlpha = /^[A-Za-z]{1,3}$/.test(w.text);
    const hasDigit = /\d/.test(w.text);
    let keep: boolean;
    if (confirmed) keep = isShortAlpha ? w.confidence >= 40 : true;
    else if (isShortAlpha) keep = w.confidence >= 70;
    else if (hasDigit) keep = w.confidence >= 50;
    else keep = w.confidence >= 58;
    // Even a "confirmed" short token dies when it reads far below its line.
    if (!keep || (w.text.length <= 3 && !confirmed && medConf - w.confidence >= 25)) continue;
    kept.push(w);
  }

  if (kept.length === 0) return null;
  if (kept.length === best.words.length) return best;
  const text = [...kept].sort((a, b) => a.x0 - b.x0).map((w) => w.text).join(' ');
  return { ...best, words: kept, text };
};

const fusePasses = (passes: PassResult[]): OcrLine[] => {
  const widthOf = new Map<string, number>(passes.map((p) => [p.source, p.canvas.width]));
  const geometric: OcrLine[] = [];
  for (const p of passes) {
    for (const l of p.lines) {
      if (l.ny0 >= 0) geometric.push({ ...l, source: p.source });
    }
  }

  if (geometric.length > 0) {
    geometric.sort((a, b) => a.ny0 - b.ny0);
    const TOL = 0.006; // normalized-y clustering tolerance
    const clusters: OcrLine[][] = [];
    for (const line of geometric) {
      const my = (line.ny0 + line.ny1) / 2;
      let placed = false;
      for (const c of clusters) {
        const mean = c.reduce((s, l) => s + (l.ny0 + l.ny1) / 2, 0) / c.length;
        if (Math.abs(my - mean) <= TOL) {
          c.push(line);
          placed = true;
          break;
        }
      }
      if (!placed) clusters.push([line]);
    }
    const score = (l: OcrLine) => l.confidence * (1 + 0.04 * Math.min(l.words.length, 25));
    // Pick the best reading per line, then drop graphic junk words that the
    // other passes never confirmed (e.g. sparkline "LS"/"WAL" tokens).
    const validated: OcrLine[] = [];
    for (const c of clusters) {
      const bestLine = c.reduce((a, b) => (score(b) > score(a) * 1.02 ? b : a));
      const v = validateLineWords(bestLine, c, widthOf);
      if (v) validated.push(v);
    }
    validated.sort((a, b) => a.ny0 - b.ny0);
    return validated.filter(
      (l, i) =>
        i === 0 ||
        l.text.trim() !== validated[i - 1].text.trim() ||
        Math.abs(l.ny0 - validated[i - 1].ny0) > 0.02
    );
  }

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

const runAdvancedLocalOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  opts: LocalOptions
): Promise<OCRExtractionResult> => {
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

  for (const variant of variants) {
    const results = await runVariantPasses(variant, configs, opts, () => {
      donePasses++;
      onProgress(Math.round(24 + (donePasses / Math.max(1, totalPasses)) * 56));
    });
    passes.push(...results);
  }

  onProgress(84);
  const fused = fusePasses(passes);

  onProgress(88);
  const refined = await refineNumericLines(fused, passes, opts);

  onProgress(94);
  let text = cleanupLayoutText(refined.map((l) => l.text).join('\n'));
  // Conservative, link-scoped repairs only — never rewrite ordinary words.
  text = repairLinkTokens(text);
  text = validateExtractedText(text, { preserveLayout: true });
  onProgress(100);

  if (!text.trim()) {
    return {
      text: NO_TEXT_MESSAGE,
      rawText: NO_TEXT_MESSAGE,
      verifiedText: NO_TEXT_MESSAGE,
      hadUltraVerify: false,
      correctionsApplied: false,
    };
  }

  return {
    text,
    rawText: text,
    verifiedText: text,
    hadUltraVerify: false,
    correctionsApplied: true,
  };
};

// Link-scoped OCR repairs. Per project rules, links/emails are random strings
// with no dictionary context — so ONLY mechanical, unambiguous fixes are applied
// (broken scheme, @ mistaken for a dot inside a domain, space inside a URL).
// No letter/digit guesses are ever made inside link tokens.
const LINK_TOKEN_RE = /(?:https?:\/\/[^\s]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+|www\.[^\s]+)/i;

const repairLinkTokens = (text: string): string => {
  if (!text) return '';
  return text
    .split('\n')
    .map((line) =>
      line
        .split(/(\s+)/)
        .map((token) => (LINK_TOKEN_RE.test(token) ? repairSingleLinkToken(token) : token))
        .join('')
    )
    .join('\n');
};

const repairSingleLinkToken = (token: string): string => {
  let t = token;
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
  t = t.replace(/\.c0m\b/gi, '.com');
  t = t.replace(/\.0rg\b/gi, '.org');
  t = t.replace(/\.n3t\b/gi, '.net');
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
