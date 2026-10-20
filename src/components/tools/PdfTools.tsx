/**
 * PDF tools batch: PDF→JPG, Merge PDF, PDF→HTML, HTML→PDF, PDF→Excel, PDF→CSV.
 * pdf.js does the reading/rendering; everything stays in the browser.
 */
import React, { useState, useCallback, useRef } from 'react';
import { Upload, Download, Loader2, X, FileText, FilePlus2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import ToolCard, { downloadBlob, type ToolOutput } from './ToolCard';
import { buildXlsxBlob, toCsv } from '@/utils/miniXlsx';

const loadPdf = async (file: File): Promise<any> => {
  const pdfjsLib: any = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
  const data = await file.arrayBuffer();
  return pdfjsLib.getDocument({ data }).promise;
};

interface Line {
  text: string;
  items: Array<{ str: string; x: number; width: number; fontSize: number }>;
  baseline: number;
  fontSize: number;
  x0: number;
}

const pageLines = async (page: any): Promise<{ lines: Line[]; width: number; height: number }> => {
  const viewport = page.getViewport({ scale: 1 });
  const pdfjsLib: any = await import('pdfjs-dist');
  const tc = await page.getTextContent();
  const items: Array<{ str: string; x: number; y: number; width: number; fontSize: number }> = [];
  for (const item of tc.items || []) {
    if (!item?.str) continue;
    const t = pdfjsLib.Util.transform(viewport.transform, item.transform);
    items.push({ str: item.str, x: t[4], y: t[5], width: item.width || 0, fontSize: Math.hypot(t[2], t[3]) || 11 });
  }
  const sorted = items.sort((a, b) => a.y - b.y || a.x - b.x);
  const groups: (typeof items)[] = [];
  for (const it of sorted) {
    const g = groups.find((g) => Math.abs(g[0].y - it.y) < 4);
    if (g) g.push(it);
    else groups.push([it]);
  }
  const lines: Line[] = groups
    .map((g) => {
      const its = [...g].sort((a, b) => a.x - b.x);
      return {
        text: its.map((i) => i.str).join(' ').replace(/\s{2,}/g, ' ').trim(),
        items: its.map((i) => ({ str: i.str, x: i.x, width: i.width, fontSize: i.fontSize })),
        baseline: its[0].y,
        fontSize: Math.max(...its.map((i) => i.fontSize)),
        x0: Math.min(...its.map((i) => i.x)),
      };
    })
    .sort((a, b) => a.baseline - b.baseline);
  return { lines, width: viewport.width, height: viewport.height };
};

// Lines → table rows: split each line's items into cells at wide x-gaps.
const linesToRows = (lines: Line[]): string[][] => {
  const starts: number[] = [];
  for (const line of lines) {
    for (const it of line.items) {
      if (!starts.some((s) => Math.abs(s - it.x) <= 10)) starts.push(it.x);
    }
  }
  starts.sort((a, b) => a - b);
  return lines.map((line) => {
    const cells: string[] = new Array(Math.max(1, starts.length)).fill('');
    for (const it of line.items) {
      let ci = starts.findIndex((s) => Math.abs(s - it.x) <= 10);
      if (ci < 0) {
        ci = 0;
        for (let c = 0; c < starts.length; c++) if (it.x >= starts[c] - 10) ci = c;
      }
      cells[ci] = cells[ci] ? `${cells[ci]} ${it.str}` : it.str;
    }
    return cells;
  });
};

const allPdfRows = async (file: File): Promise<{ rows: string[][]; pages: number }> => {
  const pdf = await loadPdf(file);
  const rows: string[][] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const { lines } = await pageLines(page);
    rows.push(...linesToRows(lines));
  }
  return { rows, pages: pdf.numPages };
};

// ── PDF to JPG ──────────────────────────────────────────────────────────────
export const PdfToJpgTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const pdf = await loadPdf(file);
    const outputs: ToolOutput[] = [];
    const base = file.name.replace(/\.pdf$/i, '');
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      const blob: Blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/jpeg', 0.92));
      outputs.push({ name: `${base}-page-${p}.jpg`, blob });
    }
    return outputs;
  }, []);
  return <ToolCard accept="application/pdf" acceptLabel="PDF files" maxSizeMB={50} convertLabel="Convert to JPG" onConvert={onConvert} />;
};

// ── Merge PDF (multi-file) ──────────────────────────────────────────────────
export const MergePdfTool: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const pdfs = Array.from(list).filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    if (!pdfs.length) {
      toast({ title: 'No PDFs', description: 'Please choose PDF files.', variant: 'destructive' });
      return;
    }
    setFiles((prev) => [...prev, ...pdfs]);
  };

  const merge = async () => {
    if (files.length < 2) {
      toast({ title: 'Add more files', description: 'Select at least two PDFs to merge.', variant: 'destructive' });
      return;
    }
    setBusy(true);
    try {
      const { jsPDF } = await import('jspdf');
      let doc: any = null;
      for (const file of files) {
        const pdf = await loadPdf(file);
        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const viewport = page.getViewport({ scale: 2 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const ctx = canvas.getContext('2d')!;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          const img = canvas.toDataURL('image/jpeg', 0.92);
          const w = viewport.width / 2;
          const h = viewport.height / 2;
          if (!doc) doc = new jsPDF({ unit: 'pt', format: [w, h] });
          else doc.addPage([w, h]);
          doc.addImage(img, 'JPEG', 0, 0, w, h);
        }
      }
      downloadBlob(doc.output('blob'), 'merged.pdf');
      toast({ title: 'Done!', description: 'Your merged PDF is downloading.' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Merge failed', description: 'One of the PDFs could not be read.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="border-2 border-dashed border-violet-400 rounded-2xl p-8 text-center cursor-pointer hover:border-violet-500 hover:bg-accent/30 transition-all" onClick={() => inputRef.current?.click()}>
        <input ref={inputRef} type="file" accept="application/pdf" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        <FilePlus2 className="w-10 h-10 mx-auto text-primary mb-3" />
        <p className="font-semibold">Add PDF files to merge</p>
        <p className="text-sm text-muted-foreground">Files are combined in the order shown below.</p>
      </div>
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-3 border border-border rounded-xl p-3 bg-background">
              <FileText className="h-5 w-5 text-red-500 shrink-0" />
              <span className="text-sm font-medium flex-1 truncate">{i + 1}. {f.name}</span>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="text-center pt-2">
            <Button onClick={merge} disabled={busy || files.length < 2} className="bg-violet-600 hover:bg-violet-700 text-white px-10 py-5 rounded-full font-semibold gap-2">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />} Merge PDFs
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

// ── PDF to HTML ─────────────────────────────────────────────────────────────
export const PdfToHtmlTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const pdf = await loadPdf(file);
    const pageHtml: string[] = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const { lines, width, height } = await pageLines(page);
      const divs = lines
        .filter((l) => l.text)
        .map((l) => {
          const top = l.baseline - l.fontSize;
          return `<div style="position:absolute;left:${l.x0}px;top:${top}px;font-size:${l.fontSize}px;white-space:nowrap;">${l.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>`;
        })
        .join('');
      pageHtml.push(`<div class="page" style="position:relative;width:${width}px;height:${height}px;margin:16px auto;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.2);font-family:Helvetica,Arial,sans-serif;">${divs}</div>`);
    }
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${file.name.replace(/\.pdf$/i, '')}</title></head><body style="background:#e5e7eb;margin:0;padding:8px;">${pageHtml.join('')}</body></html>`;
    return [{ name: file.name.replace(/\.pdf$/i, '') + '.html', blob: new Blob([html], { type: 'text/html' }) }];
  }, []);
  return <ToolCard accept="application/pdf" acceptLabel="PDF files" maxSizeMB={50} convertLabel="Convert to HTML" onConvert={onConvert} />;
};

// ── HTML to PDF ─────────────────────────────────────────────────────────────
export const HtmlToPdfTool: React.FC = () => {
  const [html, setHtml] = useState('<h1 style="font-family:Arial">Hello!</h1><p style="font-family:Arial">Edit this HTML, preview it, then download it as a PDF.</p>');
  const [busy, setBusy] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const convert = async () => {
    if (!previewRef.current) return;
    setBusy(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');
      const canvas = await html2canvas(previewRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW;
      const imgH = (canvas.height * pageW) / canvas.width;
      const img = canvas.toDataURL('image/jpeg', 0.95);
      let heightLeft = imgH;
      let position = 0;
      pdf.addImage(img, 'JPEG', 0, position, imgW, imgH);
      heightLeft -= pageH;
      while (heightLeft > 0) {
        position -= pageH;
        pdf.addPage();
        pdf.addImage(img, 'JPEG', 0, position, imgW, imgH);
        heightLeft -= pageH;
      }
      downloadBlob(pdf.output('blob'), 'html-page.pdf');
      toast({ title: 'Done!', description: 'Your PDF is downloading.' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Failed', description: 'Could not render that HTML.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          rows={14}
          spellCheck={false}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <div className="border border-border rounded-xl bg-white overflow-hidden">
          <div ref={previewRef} className="p-6 text-black min-h-[300px]" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
      <div className="text-center mt-5">
        <Button onClick={convert} disabled={busy || !html.trim()} className="bg-violet-600 hover:bg-violet-700 text-white px-10 py-5 rounded-full font-semibold gap-2">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />} Download PDF
        </Button>
      </div>
    </div>
  );
};

// ── PDF to Excel ────────────────────────────────────────────────────────────
export const PdfToExcelTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const { rows } = await allPdfRows(file);
    if (!rows.length) throw new Error('No text layer found in this PDF (it may be a scan).');
    const blob = await buildXlsxBlob([{ name: 'PDF Data', data: rows }]);
    return [{ name: file.name.replace(/\.pdf$/i, '') + '.xlsx', blob }];
  }, []);
  return <ToolCard accept="application/pdf" acceptLabel="PDF files with a text layer" maxSizeMB={50} convertLabel="Convert to Excel" onConvert={onConvert} />;
};

// ── PDF to CSV ──────────────────────────────────────────────────────────────
export const PdfToCsvTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const { rows } = await allPdfRows(file);
    if (!rows.length) throw new Error('No text layer found in this PDF (it may be a scan).');
    return [{ name: file.name.replace(/\.pdf$/i, '') + '.csv', blob: new Blob([toCsv(rows)], { type: 'text/csv' }) }];
  }, []);
  return <ToolCard accept="application/pdf" acceptLabel="PDF files with a text layer" maxSizeMB={50} convertLabel="Convert to CSV" onConvert={onConvert} />;
};
