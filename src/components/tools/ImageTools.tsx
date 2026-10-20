/**
 * Image-based small tools: Invert Image, JPG to Word, JPG to Excel.
 * All run locally; OCR uses the app's credit-free engine (JPG→Word) or a
 * direct Tesseract pass with word boxes (JPG→Excel cell layout).
 */
import React, { useCallback } from 'react';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import ToolCard, { type ToolOutput } from './ToolCard';
import { extractTextFromImage } from '@/utils/ocrExtraction';
import { buildXlsxBlob } from '@/utils/miniXlsx';
import { collectTessWords } from '@/utils/tesseractWords';

// ── Invert Image ────────────────────────────────────────────────────────────
export const InvertImageTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i];
        d[i + 1] = 255 - d[i + 1];
        d[i + 2] = 255 - d[i + 2];
      }
      ctx.putImageData(imageData, 0, 0);
      const blob: Blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/png'));
      return [{ name: file.name.replace(/\.[^.]+$/, '') + '-inverted.png', blob }];
    } finally {
      URL.revokeObjectURL(url);
    }
  }, []);
  return <ToolCard accept="image/*" acceptLabel="JPG, PNG, WebP, GIF" maxSizeMB={25} convertLabel="Invert Colors" onConvert={onConvert} />;
};

// ── JPG to Word ─────────────────────────────────────────────────────────────
export const JpgToWordTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const result = await extractTextFromImage(file, () => {}, true, false, false, 'precision');
    const text = (result?.text || '').trim();
    if (!text) throw new Error('No text could be read from this image.');
    const paragraphs = text
      .split('\n')
      .map((line) => new Paragraph({ children: [new TextRun({ text: line, size: 22 })], spacing: { after: 120 } }));
    const doc = new Document({
      styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
      sections: [{ children: paragraphs }],
    });
    const blob = await Packer.toBlob(doc);
    return [{ name: file.name.replace(/\.[^.]+$/, '') + '.docx', blob }];
  }, []);
  return <ToolCard accept="image/*" acceptLabel="JPG, PNG, WebP, BMP" maxSizeMB={15} convertLabel="Convert to Word" onConvert={onConvert} />;
};

// ── JPG to Excel ────────────────────────────────────────────────────────────
interface OcrWordBox {
  text: string;
  x0: number;
  x1: number;
  y: number; // center
}

const ocrWords = async (file: File): Promise<{ words: OcrWordBox[]; text: string }> => {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = url;
  });
  const scale = Math.min(1, 2000 / img.naturalWidth);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);

  const { createWorker, PSM } = await import('tesseract.js');
  const worker = await createWorker('eng', 1, {
    workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@v6.0.1/dist/worker.min.js',
    corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@v6.1.0',
    langPath: 'https://tessdata.projectnaptha.com/4.0.0',
  });
  await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK, preserve_interword_spaces: '1' });
  const { data } = await worker.recognize(canvas, {}, { blocks: true } as any);
  await worker.terminate();
  const words: OcrWordBox[] = collectTessWords(data)
    .filter((w) => (w.confidence ?? 0) >= 40 && (w.text || '').trim())
    .map((w) => ({ text: w.text, x0: w.bbox.x0, x1: w.bbox.x1, y: (w.bbox.y0 + w.bbox.y1) / 2 }));
  return { words, text: data.text || '' };
};

export const JpgToExcelTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const { words, text } = await ocrWords(file);
    if (!words.length) throw new Error('No readable text found in this image.');
    // Cluster words into rows by vertical center.
    const rows: OcrWordBox[][] = [];
    const sorted = [...words].sort((a, b) => a.y - b.y || a.x0 - b.x0);
    for (const w of sorted) {
      const row = rows.find((r) => Math.abs(r[0].y - w.y) < 12);
      if (row) row.push(w);
      else rows.push([w]);
    }
    // Column boundaries from all word x-starts.
    const starts: number[] = [];
    for (const w of words) if (!starts.some((s) => Math.abs(s - w.x0) < 30)) starts.push(w.x0);
    starts.sort((a, b) => a - b);
    const data: string[][] = rows.map((row) => {
      const cells: string[] = new Array(Math.max(1, starts.length)).fill('');
      const line = [...row].sort((a, b) => a.x0 - b.x0);
      for (const w of line) {
        let ci = starts.findIndex((s) => Math.abs(s - w.x0) < 30);
        if (ci < 0) {
          ci = 0;
          for (let c = 0; c < starts.length; c++) if (w.x0 >= starts[c] - 30) ci = c;
        }
        cells[ci] = cells[ci] ? `${cells[ci]} ${w.text}` : w.text;
      }
      return cells;
    });
    if (!data.length || data.every((r) => r.every((c) => !c))) {
      // Fallback: one line of OCR text per spreadsheet row.
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => [l]);
      const blob = await buildXlsxBlob([{ name: 'Extracted Text', data: lines }]);
      return [{ name: file.name.replace(/\.[^.]+$/, '') + '.xlsx', blob }];
    }
    const blob = await buildXlsxBlob([{ name: 'Extracted Table', data }]);
    return [{ name: file.name.replace(/\.[^.]+$/, '') + '.xlsx', blob }];
  }, []);
  return <ToolCard accept="image/*" acceptLabel="JPG, PNG, WebP, BMP" maxSizeMB={15} convertLabel="Convert to Excel" onConvert={onConvert} />;
};
