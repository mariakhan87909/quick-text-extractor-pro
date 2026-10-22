/**
 * Image Translator — reads text from a photo, translates it, and shows the
 * same three-pane Results layout as the main extractor (Extracted Text |
 * Translate To | Translation) PLUS this tool's signature extra: the
 * translation painted back into the image at the original positions, so the
 * downloaded picture looks like the source with its text swapped.
 * 100% client-side; free providers via translateText (server best-effort).
 */
import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Upload, Download, Loader2, ArrowRightLeft, Image as ImageIcon, Copy, Check,
  FileText, Globe, Volume2, Power, Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { translateText } from '@/utils/translateText';
import { collectTessLines } from '@/utils/tesseractWords';

const loadImageFromFile = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load that image.'));
    img.src = url;
  });

const TARGET_LANGS = [
  { code: 'ur', label: 'اردو (Urdu)' },
  { code: 'ar', label: 'العربية (Arabic)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'pt', label: 'Português (Portuguese)' },
  { code: 'ru', label: 'Русский (Russian)' },
  { code: 'zh-CN', label: '中文 (Chinese)' },
  { code: 'ja', label: '日本語 (Japanese)' },
  { code: 'tr', label: 'Türkçe (Turkish)' },
  { code: 'en', label: 'English (English)' },
];

interface OcrLine {
  text: string;
  confidence: number;
  bbox: { x0: number; y0: number; x1: number; y1: number }; // canvas px
}

const MAX_W = 1600;

const sampleBg = (ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number): string => {
  const pts: number[] = [];
  try {
    for (let x = x0; x <= x1; x += Math.max(1, Math.floor((x1 - x0) / 8))) {
      pts.push(...[x, y0], ...[x, y1]);
    }
    for (let y = y0; y <= y1; y += Math.max(1, Math.floor((y1 - y0) / 3))) {
      pts.push(...[x0, y], ...[x1, y]);
    }
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < pts.length; i += 2) {
      const d = ctx.getImageData(Math.max(0, pts[i] | 0), Math.max(0, pts[i + 1] | 0), 1, 1).data;
      r += d[0]; g += d[1]; b += d[2]; n++;
    }
    if (!n) return '#ffffff';
    return `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`;
  } catch {
    return '#ffffff';
  }
};

const langNameOf = (code: string): string => {
  const lang = TARGET_LANGS.find((l) => l.code === code);
  return lang?.label.split('(')[1]?.replace(')', '') || lang?.label || code;
};

const ImageTranslatorTool: React.FC = () => {
  const [target, setTarget] = useState('es');
  const [source, setSource] = useState('en');
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [translatedUrl, setTranslatedUrl] = useState<string | null>(null);
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [copied, setCopied] = useState<'src' | 'dst' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const linesRef = useRef<OcrLine[]>([]);
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const reset = () => {
    setOriginalUrl(null);
    setTranslatedUrl(null);
    setSourceText('');
    setTranslatedText('');
    linesRef.current = [];
    baseCanvasRef.current = null;
  };

  const ocrLines = useCallback(async (canvas: HTMLCanvasElement): Promise<OcrLine[]> => {
    const { createWorker, PSM } = await import('tesseract.js');
    const worker = await createWorker('eng', 1, {
      workerPath: `https://cdn.jsdelivr.net/npm/tesseract.js@v6.0.1/dist/worker.min.js`,
      corePath: `https://cdn.jsdelivr.net/npm/tesseract.js-core@v6.1.0`,
      langPath: 'https://tessdata.projectnaptha.com/4.0.0',
    });
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK, preserve_interword_spaces: '1' });
    const { data } = await worker.recognize(canvas, {}, { blocks: true } as any);
    await worker.terminate();
    const out: OcrLine[] = [];
    // v6 word geometry lives in the blocks tree (requested via output above).
    for (const line of collectTessLines(data)) {
      const text = (line.text || '').trim();
      if (!text) continue;
      out.push({
        text,
        confidence: line.confidence ?? 0,
        bbox: { x0: line.bbox.x0, y0: line.bbox.y0, x1: line.bbox.x1, y1: line.bbox.y1 },
      });
    }
    return out;
  }, []);

  // Paint translated lines over a PRISTINE copy of the source canvas.
  const paintTranslated = useCallback(
    (items: Array<{ line: OcrLine; text: string }>): string | null => {
      const base = baseCanvasRef.current;
      if (!base) return null;
      const canvas = document.createElement('canvas');
      canvas.width = base.width;
      canvas.height = base.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(base, 0, 0);
      // Paint from bottom to top so sampling still reads the original pixels.
      for (const { line, text } of [...items].reverse()) {
        if (line.confidence < 35 || !text.trim()) continue;
        const pad = 2;
        const x0 = Math.max(0, line.bbox.x0 - pad);
        const y0 = Math.max(0, line.bbox.y0 - pad);
        const x1 = Math.min(canvas.width, line.bbox.x1 + pad);
        const y1 = Math.min(canvas.height, line.bbox.y1 + pad);
        const boxW = x1 - x0;
        const boxH = y1 - y0;
        if (boxW < 8 || boxH < 6) continue;
        const bg = sampleBg(ctx, x0, y0, x1, y1);
        ctx.fillStyle = bg;
        ctx.fillRect(x0, y0, boxW, boxH);

        let fontSize = Math.max(10, boxH * 0.72);
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#111111';
        const fontOf = (s: number) => `500 ${s}px Arial, sans-serif`;
        const words = text.split(/\s+/);
        const drawAt = (s: number): boolean => {
          ctx.font = fontOf(s);
          const rows: string[] = [];
          let row = '';
          for (const w of words) {
            const trial = row ? `${row} ${w}` : w;
            if (ctx.measureText(trial).width > boxW && row) {
              rows.push(row);
              row = w;
            } else {
              row = trial;
            }
          }
          if (row) rows.push(row);
          const lh = s * 1.15;
          if (rows.length * lh > boxH && s > 8) return false;
          const startY = (y0 + y1) / 2 - ((rows.length - 1) * lh) / 2;
          rows.forEach((r, i) => {
            const tw = ctx.measureText(r).width;
            ctx.fillText(r, x0 + Math.max(0, (boxW - tw) / 2), startY + i * lh);
          });
          return true;
        };
        while (fontSize > 8 && !drawAt(fontSize)) fontSize -= 1.5;
      }
      return canvas.toDataURL('image/png');
    },
    []
  );

  // Translate the text pane (full text, best prose quality) AND the visual
  // overlay (per line, so each translation lands on its own line box).
  const translateAll = useCallback(
    async (paintLines: OcrLine[], paneText: string, langCode: string, srcCode: string) => {
      const langName = langNameOf(langCode);
      setStage(`Translating to ${langName}…`);
      const pane = paneText.trim()
        ? await translateText(paneText, langCode, langName, srcCode).catch(() => paneText)
        : '';
      setTranslatedText(pane);

      const translated: Array<{ line: OcrLine; text: string }> = [];
      const BATCH = 3;
      for (let i = 0; i < paintLines.length; i += BATCH) {
        const chunk = paintLines.slice(i, i + BATCH);
        const done = await Promise.all(
          chunk.map(async (line) => {
            try {
              const t = await translateText(line.text, langCode, langName, srcCode);
              return { line, text: t };
            } catch {
              return { line, text: line.text };
            }
          })
        );
        translated.push(...done);
      }
      setStage('Painting translations into the image…');
      const url = paintTranslated(translated);
      if (url) setTranslatedUrl(url);
    },
    [paintTranslated]
  );

  const processFile = useCallback(
    async (file: File) => {
      setBusy(true);
      setTranslatedUrl(null);
      setTranslatedText('');
      try {
        setStage('Reading text from your image…');
        const img = await loadImageFromFile(file);
        const scale = Math.min(1, MAX_W / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        baseCanvasRef.current = canvas;
        setOriginalUrl(canvas.toDataURL('image/png'));

        const lines = await ocrLines(canvas);
        if (!lines.length) throw new Error('No readable text found in this image.');
        linesRef.current = lines;
        const joined = lines.map((l) => l.text).join('\n');
        setSourceText(joined);

        await translateAll(lines, joined, target, source);
        toast({ title: 'Translation done!', description: 'Text and visual translation are ready below.' });
      } catch (err) {
        console.error(err);
        toast({
          title: 'Translation failed',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'destructive',
        });
      } finally {
        setBusy(false);
        setStage('');
      }
    },
    [target, source, ocrLines, translateAll]
  );

  // Re-translate after the user edits the extracted text or switches language.
  // Edited lines map back onto the original line boxes when the line count
  // still matches; otherwise the visual keeps the original line layout.
  const handleTranslateClick = async () => {
    if (busy || !linesRef.current.length) return;
    setBusy(true);
    try {
      const edited = sourceText.split('\n');
      const orig = linesRef.current;
      const paintLines =
        edited.length === orig.length
          ? orig.map((l, i) => ({ ...l, text: edited[i] }))
          : orig;
      await translateAll(paintLines, sourceText, target, source);
      toast({ title: 'Translation updated!' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Translation failed', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setBusy(false);
      setStage('');
    }
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please upload an image file.', variant: 'destructive' });
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Maximum 15MB per image.', variant: 'destructive' });
      return;
    }
    reset();
    void processFile(file);
  };

  // Paste an image anywhere on the page (like the main extractor).
  const handleFileRef = useRef(handleFile);
  handleFileRef.current = handleFile;
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
      const f = item?.getAsFile();
      if (f) handleFileRef.current(f);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  const copyPane = async (text: string, which: 'src' | 'dst') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast({ title: 'Copy failed', description: 'Select the text and copy it manually.', variant: 'destructive' });
    }
  };

  const downloadText = (text: string, name: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadImage = () => {
    if (!translatedUrl) return;
    const a = document.createElement('a');
    a.href = translatedUrl;
    a.download = 'translated-image.png';
    a.click();
  };

  const speakTranslation = () => {
    if (!translatedText || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(translatedText);
    u.lang = target;
    window.speechSynthesis.speak(u);
  };

  const counts = (t: string) => ({
    chars: t.length,
    words: t.trim() ? t.trim().split(/\s+/).length : 0,
  });
  const srcCounts = counts(sourceText);
  const dstCounts = counts(translatedText);
  const lineCountMismatch = originalUrl && sourceText.split('\n').length !== linesRef.current.length;

  const paneBtn = 'h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent transition-colors';

  // Short English language name for the FROM/TO bar ("Español (Spanish)" -> "Spanish").
  const shortLabel = (label: string): string =>
    label.includes('(') ? label.split('(')[1].replace(')', '').trim() : label;
  const swapLangs = () => {
    setSource(target);
    setTarget(source);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Upload — shown until an image is loaded */}
      {!originalUrl && (
        <div>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-6">
            <Select value={source} onValueChange={setSource}>
              <SelectTrigger className="w-[168px] sm:w-[200px]">
                <SelectValue placeholder="From" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {TARGET_LANGS.map((l) => (
                  <SelectItem key={l.code} value={l.code}>{shortLabel(l.label)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full"
              onClick={swapLangs}
              aria-label="Swap languages"
            >
              <ArrowRightLeft className="h-4 w-4" />
            </Button>
            <Select value={target} onValueChange={setTarget}>
              <SelectTrigger className="w-[168px] sm:w-[200px]">
                <SelectValue placeholder="To" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {TARGET_LANGS.map((l) => (
                  <SelectItem key={l.code} value={l.code}>{shortLabel(l.label)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div
            className="max-w-3xl mx-auto w-full border-2 border-dashed border-violet-400 rounded-2xl p-8 sm:p-12 text-center cursor-pointer hover:border-violet-500 hover:bg-accent/30 transition-all"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files?.[0]);
            }}
          >
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Upload className="w-7 h-7" />
              </div>
              <div>
                <p className="text-lg font-semibold">Drop, Upload or Paste Images</p>
                <p className="text-sm text-muted-foreground mt-1">JPG, PNG, WebP • up to 15MB • text is translated AND painted back into the picture</p>
              </div>
              <Button className="rounded-full px-8" onClick={(e) => e.stopPropagation()}>
                Browse Image
              </Button>
            </div>
          </div>

          {busy && (
            <div className="flex flex-col items-center gap-3 py-10">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">{stage}</p>
            </div>
          )}
        </div>
      )}

      {/* Results — same three-pane layout as the main extractor, plus visual */}
      {originalUrl && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <Sparkles className="h-5 w-5 text-amber-500" /> Results
            </h2>
            <Button
              variant="outline"
              onClick={reset}
              className="rounded-full border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700 gap-2"
            >
              <Power className="h-4 w-4" /> Start Over
            </Button>
          </div>

          <div className="grid lg:grid-cols-3 gap-4 items-start">
            {/* Pane 1 — Extracted Text */}
            <div className="rounded-2xl border border-border bg-card shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <FileText className="h-4 w-4 text-primary" /> Extracted Text
                </p>
                <div className="flex items-center gap-1">
                  <button className={paneBtn} title="Copy extracted text" onClick={() => copyPane(sourceText, 'src')}>
                    {copied === 'src' ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </button>
                  <button className={paneBtn} title="Download as .txt" onClick={() => downloadText(sourceText, 'extracted-text.txt')}>
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="rounded-xl bg-muted/40 p-2 mb-3">
                <img src={originalUrl} alt="Uploaded" className="w-full max-h-44 object-contain rounded-lg" />
              </div>
              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                disabled={busy}
                className="w-full min-h-[220px] rounded-xl border border-dashed border-violet-300 bg-background p-3 text-sm leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60"
                placeholder="Extracted text will appear here…"
              />
              <p className="mt-2 text-[11px] text-muted-foreground">
                {srcCounts.chars} characters • {srcCounts.words} words — you can edit this text, then press Translate Text.
              </p>
            </div>

            {/* Pane 2 — Translate To */}
            <div className="rounded-2xl border border-border bg-card shadow-sm p-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground mb-3">TRANSLATE TO</p>
              <Select value={target} onValueChange={setTarget} disabled={busy}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  {TARGET_LANGS.map((l) => (
                    <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button className="w-full mt-3 gap-2" onClick={handleTranslateClick} disabled={busy || !sourceText.trim()}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
                Translate Text
              </Button>
              {busy && stage && (
                <p className="mt-3 text-xs text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> {stage}
                </p>
              )}
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                The translation appears on the right, and below you'll also get a <strong>visual translation</strong> —
                the same picture with its text replaced in place, ready to download as PNG.
              </p>
              {lineCountMismatch && (
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                  Note: lines were added/removed in the edited text, so the visual translation keeps the original line layout.
                </p>
              )}
            </div>

            {/* Pane 3 — Translation */}
            <div className="rounded-2xl border border-border bg-card shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Globe className="h-4 w-4 text-primary" /> Translation
                </p>
                <div className="flex items-center gap-1">
                  <button className={paneBtn} title="Listen" onClick={speakTranslation} disabled={!translatedText}>
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button className={paneBtn} title="Copy translation" onClick={() => copyPane(translatedText, 'dst')}>
                    {copied === 'dst' ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </button>
                  <button className={paneBtn} title="Download as .txt" onClick={() => downloadText(translatedText, 'translation.txt')}>
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div
                dir="auto"
                className="w-full min-h-[292px] rounded-xl border border-dashed border-violet-300 bg-background p-3 text-sm leading-relaxed whitespace-pre-wrap"
              >
                {translatedText || <span className="text-muted-foreground">Translation will appear here…</span>}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                {dstCounts.chars} characters • {dstCounts.words} words • {langNameOf(target)}
              </p>
            </div>
          </div>

          {/* Visual translation — this tool's extra over the main extractor */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-foreground">Visual Translation</h3>
              {translatedUrl && (
                <Button onClick={downloadImage} className="gap-2 rounded-full" disabled={busy}>
                  <Download className="h-4 w-4" /> Download Translated PNG
                </Button>
              )}
            </div>
            <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
              <div className="rounded-2xl border border-border overflow-hidden bg-card">
                <p className="text-xs font-semibold px-4 py-2 border-b border-border text-muted-foreground">ORIGINAL</p>
                <img src={originalUrl} alt="Original" className="w-full h-auto" />
              </div>
              <div className="rounded-2xl border border-border overflow-hidden bg-card">
                <p className="text-xs font-semibold px-4 py-2 border-b border-border text-muted-foreground">TRANSLATED</p>
                {translatedUrl ? (
                  <img src={translatedUrl} alt="Translated" className="w-full h-auto" />
                ) : (
                  <div className="p-8 text-center text-sm text-muted-foreground flex items-center gap-2 justify-center">
                    <ImageIcon className="h-4 w-4" /> {busy ? stage || 'Translating…' : 'Press Translate Text to generate it.'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageTranslatorTool;
