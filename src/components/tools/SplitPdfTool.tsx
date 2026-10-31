import { useEffect, useMemo, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';
import { Scissors, Upload, ShieldCheck, FileText, X, Download, Package, CheckCircle2, Loader2, RotateCcw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { buildSplitGroups, createSplitPdfs, type SplitMode } from '@/utils/splitPdf';
import { downloadBlob } from './ToolCard';
import PdfPagePreview from './PdfPagePreview';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
const sizeLabel = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
type Output = Awaited<ReturnType<typeof createSplitPdfs>>;

export default function SplitPdfTool() {
  const input = useRef<HTMLInputElement>(null);
  const previewRef = useRef<pdfjs.PDFDocumentProxy | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<PDFDocument | null>(null);
  const [preview, setPreview] = useState<pdfjs.PDFDocumentProxy | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<SplitMode>('every');
  const [ranges, setRanges] = useState('');
  const [interval, setInterval] = useState('1');
  const [selected, setSelected] = useState<number[]>([]);
  const [outputs, setOutputs] = useState<Output>([]);
  const [progress, setProgress] = useState(0);
  const pageCount = source?.getPageCount() ?? 0;
  useEffect(() => () => { void previewRef.current?.destroy(); }, []);

  const selection = useMemo(() => {
    if (!pageCount) return { groups: [] as number[][], error: '' };
    try { return { groups: buildSplitGroups(mode, pageCount, ranges, Number(interval), selected), error: '' }; }
    catch (err) { return { groups: [] as number[][], error: err instanceof Error ? err.message : 'Check your page selection.' }; }
  }, [pageCount, mode, ranges, interval, selected]);
  const highlighted = new Set(selection.groups.flat());

  const reset = () => {
    void previewRef.current?.destroy(); previewRef.current = null;
    setFile(null); setSource(null); setPreview(null); setOutputs([]); setError('');
  };
  const openFile = async (next: File) => {
    if (loading || busy) return;
    if (!/\.pdf$/i.test(next.name) && next.type !== 'application/pdf') { setError('Please choose a PDF file.'); return; }
    if (next.size > 50 * 1024 * 1024) { setError('Please choose a PDF smaller than 50 MB.'); return; }
    reset(); setLoading(true);
    try {
      const data = new Uint8Array(await next.arrayBuffer());
      const document = await PDFDocument.load(data);
      if (!document.getPageCount()) throw new Error('This PDF has no pages.');
      setSource(document); setFile(next); setMode('every'); setInterval('1');
      setRanges(`1-${document.getPageCount()}`); setSelected([]);
      try {
        const rendered = await pdfjs.getDocument({ data: data.slice(), isEvalSupported: false }).promise;
        previewRef.current = rendered; setPreview(rendered);
      } catch { /* Page copying remains available even if a preview fails. */ }
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      setError(/encrypt|password/i.test(message) ? 'This PDF is password-protected. Unlock it before splitting.' : 'This PDF could not be opened. Please choose a valid, unlocked PDF.');
    } finally { setLoading(false); }
  };
  const split = async () => {
    if (!source || !file || selection.error || !selection.groups.length) return;
    setBusy(true); setError(''); setProgress(0);
    try { setOutputs(await createSplitPdfs(source, selection.groups, file.name.replace(/\.pdf$/i, ''), setProgress)); }
    catch { setError('The PDF could not be split. Please try a different page selection.'); }
    finally { setBusy(false); }
  };
  const downloadZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      outputs.forEach((output) => zip.file(output.name, output.blob));
      downloadBlob(await zip.generateAsync({ type: 'blob' }), `${file?.name.replace(/\.pdf$/i, '') ?? 'split'}-split.zip`);
    } catch { setError('Download could not be prepared. Please try again.'); }
    finally { setZipping(false); }
  };

  return <div className="mx-auto max-w-5xl">
    <input ref={input} aria-label="Upload PDF" type="file" accept="application/pdf,.pdf" className="hidden" disabled={loading || busy} onChange={(e) => { const next = e.target.files?.[0]; if (next) void openFile(next); e.target.value = ''; }} />
    {error && <div role="alert" className="mb-4 flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}
    {!file && <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); const next = e.dataTransfer.files[0]; if (next) void openFile(next); }}
      className={`flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed px-5 py-10 text-center transition-colors ${dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/20'}`}>
      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 text-primary"><Scissors className="h-7 w-7" /></div>
      <div><h2 className="text-lg font-semibold">Drop your PDF here</h2><p className="mt-1 text-sm text-muted-foreground">PDF files · Up to 50 MB</p></div>
      <Button disabled={loading} onClick={() => input.current?.click()} className="px-7">{loading ? <Loader2 className="animate-spin" /> : <Upload />}{loading ? 'Opening PDF…' : 'Choose PDF'}</Button>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" />Your file stays on your device</span>
    </div>}

    {file && <>
      <div className="flex items-center gap-3 border-b border-border py-4">
        <FileText className="h-7 w-7 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold" title={file.name}>{file.name}</p><p className="text-xs text-muted-foreground">{pageCount} pages · {sizeLabel(file.size)}</p></div>
        <Button variant="ghost" size="icon" aria-label="Remove PDF" title="Remove PDF" disabled={busy || loading || zipping} onClick={reset}><X /></Button>
      </div>
      {outputs.length === 0 ? <div className="grid gap-6 py-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">Page preview</h2>{mode === 'selected' && <div className="flex gap-1"><Button variant="ghost" size="sm" disabled={busy} onClick={() => setSelected(Array.from({ length: pageCount }, (_, i) => i + 1))}>Select all</Button><Button variant="ghost" size="sm" disabled={busy} onClick={() => setSelected([])}>Clear</Button></div>}</div>
          {loading ? <div className="flex h-56 items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading pages…</div> : preview ? <div className="grid max-h-[560px] grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-3">
            {Array.from({ length: pageCount }, (_, i) => <PdfPagePreview key={i + 1} pdf={preview} number={i + 1} selected={highlighted.has(i + 1)} disabled={busy} onToggle={() => { setMode('selected'); setSelected((previous) => previous.includes(i + 1) ? previous.filter((p) => p !== i + 1) : [...previous, i + 1]); }} />)}
          </div> : <p className="py-10 text-sm text-muted-foreground">Preview unavailable. You can still split this PDF by page number.</p>}
        </div>
        <div className="border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <h2 className="mb-4 text-base font-semibold">Split options</h2>
          <div role="group" aria-label="Split mode" className="mb-5 grid gap-2">
            {([{ value: 'every', title: 'Split every', icon: Scissors }, { value: 'ranges', title: 'Custom ranges', icon: FileText }, { value: 'selected', title: 'Extract selected pages', icon: CheckCircle2 }] as const).map(({ value, title, icon: Icon }) => <Button key={value} variant={mode === value ? 'secondary' : 'ghost'} aria-pressed={mode === value} disabled={busy} onClick={() => setMode(value)} className={`justify-start shadow-none ${mode === value ? 'text-primary' : ''}`}><Icon />{title}</Button>)}
          </div>
          {mode === 'every' && <div><label htmlFor="split-interval" className="mb-2 block text-sm font-medium">Pages per PDF</label><Input id="split-interval" type="number" min={1} max={pageCount} value={interval} disabled={busy} onChange={(e) => setInterval(e.target.value)} /></div>}
          {mode === 'ranges' && <div><label htmlFor="split-ranges" className="mb-2 block text-sm font-medium">Page ranges</label><Input id="split-ranges" placeholder="1-3, 5, 7-9" value={ranges} disabled={busy} onChange={(e) => setRanges(e.target.value)} /><p className="mt-2 text-xs text-muted-foreground">Example: 1-3, 5, 7-9</p></div>}
          {mode === 'selected' && <p className="text-sm text-muted-foreground">{selected.length} of {pageCount} pages selected</p>}
          {selection.error && <p role="alert" className="mt-3 text-xs text-destructive">{selection.error}</p>}
          <div className="mt-6 border-t border-border pt-4"><div className="mb-4 flex items-center justify-between text-sm"><span className="text-muted-foreground">Output</span><span className="font-semibold">{selection.groups.length} PDF{selection.groups.length !== 1 ? 's' : ''}</span></div>
            <Button className="w-full" disabled={busy || loading || !!selection.error} onClick={() => void split()}>{busy ? <Loader2 className="animate-spin" /> : <Scissors />}{busy ? 'Splitting…' : 'Split PDF'}</Button>
            {busy && <Progress value={progress} aria-label="Splitting progress" className="mt-3 h-1.5" />}
          </div>
        </div>
      </div> : <div className="py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-lg font-semibold"><CheckCircle2 className="h-5 w-5 text-primary" />{outputs.length} PDF{outputs.length !== 1 ? 's' : ''} ready</h2><Button variant="ghost" disabled={zipping} onClick={() => setOutputs([])}><RotateCcw />Change selection</Button></div>
        <div className="divide-y divide-border">{outputs.map((output) => <div key={output.name} className="flex items-center gap-3 py-3"><FileText className="h-5 w-5 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="break-all text-sm font-medium">{output.name}</p><p className="text-xs text-muted-foreground">{output.pages.length} page{output.pages.length !== 1 ? 's' : ''} · {sizeLabel(output.blob.size)}</p></div><Button variant="secondary" size="icon" aria-label={`Download ${output.name}`} title={`Download ${output.name}`} onClick={() => downloadBlob(output.blob, output.name)}><Download /></Button></div>)}</div>
        <div className="mt-5 flex flex-wrap gap-3"><Button disabled={zipping} onClick={() => outputs.length === 1 ? downloadBlob(outputs[0].blob, outputs[0].name) : void downloadZip()}>{zipping ? <Loader2 className="animate-spin" /> : outputs.length === 1 ? <Download /> : <Package />}{outputs.length === 1 ? 'Download PDF' : zipping ? 'Preparing ZIP…' : 'Download all as ZIP'}</Button><Button variant="secondary" disabled={zipping} onClick={reset}>Split another PDF</Button></div>
      </div>}
    </>}
  </div>;
}