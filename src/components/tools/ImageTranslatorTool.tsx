/**
 * Image Translator — reads text from a photo, translates it line by line, and
 * paints the translation back into the image at the original positions, so the
 * downloaded picture looks like the source with text swapped, not a plain text
 * dump. 100% client-side; free providers via translateText (server best-effort).
 */
import React, { useState, useCallback, useRef } from 'react';
import { Upload, Download, Loader2, Languages, Image as ImageIcon, X } from 'lucide-react';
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

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });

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

const ImageTranslatorTool: React.FC = () => {
  const [target, setTarget] = useState('ur');
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [translatedUrl, setTranslatedUrl] = useState<string | null>(null);
  const [translatedText, setTranslatedText] = useState('');
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setOriginalUrl(null);
    setTranslatedUrl(null);
    setTranslatedText('');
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

  const translateImage = useCallback(async (file: File) => {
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
      setOriginalUrl(canvas.toDataURL('image/png'));

      const lines = await ocrLines(canvas);
      if (!lines.length) throw new Error('No readable text found in this image.');

      const lang = TARGET_LANGS.find((l) => l.code === target)!;
      const langName = lang.label.split('(')[1]?.replace(')', '') || lang.label;

      setStage(`Translating ${lines.length} text lines to ${langName}…`);
      // Translate in small parallel batches to keep free providers happy.
      const translated: Array<{ line: OcrLine; text: string }> = [];
      const BATCH = 3;
      for (let i = 0; i < lines.length; i += BATCH) {
        const chunk = lines.slice(i, i + BATCH);
        const done = await Promise.all(
          chunk.map(async (line) => {
            try {
              const t = await translateText(line.text, target, langName);
              return { line, text: t };
            } catch {
              return { line, text: line.text };
            }
          })
        );
        translated.push(...done);
      }

      setStage('Painting translations into the image…');
      // Paint from bottom to top so sampling still reads the original pixels.
      for (const { line, text } of [...translated].reverse()) {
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
        // Wrap to fit width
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

      setTranslatedUrl(canvas.toDataURL('image/png'));
      setTranslatedText(translated.map((t) => t.text).join('\n'));
      toast({ title: 'Translation done!', description: 'Download the translated image below.' });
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
  }, [target, ocrLines]);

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
    void translateImage(file);
  };

  const download = () => {
    if (!translatedUrl) return;
    const a = document.createElement('a');
    a.href = translatedUrl;
    a.download = 'translated-image.png';
    a.click();
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Languages className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Translate to:</span>
        </div>
        <Select value={target} onValueChange={setTarget}>
          <SelectTrigger className="w-[190px]">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent className="max-h-64">
            {TARGET_LANGS.map((l) => (
              <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Upload */}
      {!originalUrl && (
        <div
          className="border-2 border-dashed border-violet-400 rounded-2xl p-8 sm:p-12 text-center cursor-pointer hover:border-violet-500 hover:bg-accent/30 transition-all"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Upload className="w-7 h-7" />
            </div>
            <div>
              <p className="text-lg font-semibold">Upload a photo to translate</p>
              <p className="text-sm text-muted-foreground mt-1">JPG, PNG, WebP • up to 15MB • text is painted back in place</p>
            </div>
            <Button className="rounded-full px-8">Browse Image</Button>
          </div>
        </div>
      )}

      {/* Working */}
      {busy && (
        <div className="flex flex-col items-center gap-3 py-10">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{stage}</p>
        </div>
      )}

      {/* Results */}
      {originalUrl && !busy && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <Button variant="outline" size="sm" onClick={reset} className="gap-2">
              <X className="h-4 w-4" /> New image
            </Button>
            {translatedUrl && (
              <Button onClick={download} className="gap-2 rounded-full">
                <Download className="h-4 w-4" /> Download PNG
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
                  <ImageIcon className="h-4 w-4" /> Translation in progress…
                </div>
              )}
            </div>
          </div>
          {translatedText && (
            <div className="mt-4 rounded-2xl border border-border bg-card p-4">
              <p className="text-xs font-semibold text-muted-foreground mb-2">EXTRACTED & TRANSLATED TEXT</p>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{translatedText}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageTranslatorTool;
