/**
 * Text-input tools: Text to PDF, Text to Word, Text to Image.
 * Plain textarea in, finished file out — no uploads, everything local.
 */
import React, { useState, useCallback } from 'react';
import { Download, Loader2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { downloadBlob } from './ToolCard';

const TextInputShell: React.FC<{
  placeholder: string;
  actionLabel: string;
  busy: boolean;
  onAction: (text: string) => Promise<void>;
  children?: React.ReactNode;
}> = ({ placeholder, actionLabel, busy, onAction, children }) => {
  const [text, setText] = useState('');
  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-background border border-border rounded-2xl p-4 sm:p-6">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          rows={10}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary resize-y"
        />
        {children}
        <div className="flex flex-col items-center gap-2 mt-4">
          <Button
            disabled={busy || !text.trim()}
            onClick={() => void onAction(text)}
            className="bg-violet-600 hover:bg-violet-700 text-white px-10 py-5 text-base font-semibold rounded-full gap-2"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
            {actionLabel}
          </Button>
          <p className="text-xs text-muted-foreground">{text.length.toLocaleString()} characters • processed locally, nothing is uploaded</p>
        </div>
      </div>
    </div>
  );
};

// ── Text to PDF ─────────────────────────────────────────────────────────────
export const TextToPdfTool: React.FC = () => {
  const [busy, setBusy] = useState(false);
  const onAction = useCallback(async (text: string) => {
    setBusy(true);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 48;
      const fontSize = 11;
      const lineH = fontSize * 1.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(fontSize);
      let y = margin;
      for (const rawLine of text.split('\n')) {
        const wrapped = rawLine.trim() === '' ? [''] : doc.splitTextToSize(rawLine, pageW - margin * 2);
        for (const line of wrapped as string[]) {
          if (y > pageH - margin) {
            doc.addPage();
            y = margin;
          }
          doc.text(line, margin, y);
          y += lineH;
        }
      }
      downloadBlob(doc.output('blob'), 'text-document.pdf');
      toast({ title: 'Done!', description: 'Your PDF is downloading.' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Failed', description: 'Could not create the PDF.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  }, []);
  return <TextInputShell placeholder="Type or paste your text here — every line becomes part of your PDF…" actionLabel="Download PDF" busy={busy} onAction={onAction} />;
};

// ── Text to Word ────────────────────────────────────────────────────────────
export const TextToWordTool: React.FC = () => {
  const [busy, setBusy] = useState(false);
  const onAction = useCallback(async (text: string) => {
    setBusy(true);
    try {
      const paragraphs = text.split('\n').map(
        (line) => new Paragraph({ children: [new TextRun({ text: line, size: 22 })], spacing: { after: 120 } })
      );
      const doc = new Document({
        styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
        sections: [{ children: paragraphs }],
      });
      downloadBlob(await Packer.toBlob(doc), 'text-document.docx');
      toast({ title: 'Done!', description: 'Your Word file is downloading.' });
    } catch (err) {
      console.error(err);
      toast({ title: 'Failed', description: 'Could not create the Word file.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  }, []);
  return <TextInputShell placeholder="Type or paste your text here — blank lines become paragraph breaks…" actionLabel="Download Word (.docx)" busy={busy} onAction={onAction} />;
};

// ── Text to Image ───────────────────────────────────────────────────────────
export const TextToImageTool: React.FC = () => {
  const [busy, setBusy] = useState(false);
  const [dark, setDark] = useState(false);
  const onAction = useCallback(
    async (text: string) => {
      setBusy(true);
      try {
        const width = 1080;
        const padding = 64;
        const fontSize = 34;
        const lineH = fontSize * 1.45;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        ctx.font = `500 ${fontSize}px Georgia, serif`;
        const maxTextW = width - padding * 2;
        const lines: string[] = [];
        for (const raw of text.split('\n')) {
          const words = raw.split(/\s+/).filter(Boolean);
          if (!words.length) {
            lines.push('');
            continue;
          }
          let line = '';
          for (const w of words) {
            const trial = line ? `${line} ${w}` : w;
            if (ctx.measureText(trial).width > maxTextW && line) {
              lines.push(line);
              line = w;
            } else {
              line = trial;
            }
          }
          if (line) lines.push(line);
        }
        canvas.width = width;
        canvas.height = Math.ceil(padding * 2 + lines.length * lineH);
        const c2 = canvas.getContext('2d')!;
        c2.fillStyle = dark ? '#111827' : '#ffffff';
        c2.fillRect(0, 0, canvas.width, canvas.height);
        c2.font = `500 ${fontSize}px Georgia, serif`;
        c2.fillStyle = dark ? '#f9fafb' : '#111827';
        c2.textBaseline = 'top';
        lines.forEach((l, i) => c2.fillText(l, padding, padding + i * lineH));
        const blob: Blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/png'));
        downloadBlob(blob, 'text-image.png');
        toast({ title: 'Done!', description: 'Your image is downloading.' });
      } catch (err) {
        console.error(err);
        toast({ title: 'Failed', description: 'Could not create the image.', variant: 'destructive' });
      } finally {
        setBusy(false);
      }
    },
    [dark]
  );
  return (
    <TextInputShell
      placeholder="Write the words you want turned into a shareable image…"
      actionLabel="Download Image (PNG)"
      busy={busy}
      onAction={onAction}
    >
      <label className="flex items-center gap-2 mt-3 text-sm cursor-pointer select-none">
        <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} className="accent-primary h-4 w-4" />
        Dark background
      </label>
      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
        <FileText className="h-3.5 w-3.5" /> Tip: quotes and short poems look great as images.
      </div>
    </TextInputShell>
  );
};
