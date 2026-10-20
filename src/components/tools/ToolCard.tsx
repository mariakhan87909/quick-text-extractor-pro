/**
 * Shared upload → convert → download card used by the simple converter tools.
 * Handles drag & drop, file validation, progress state, single or multi output
 * download (multi outputs also get a "Download all (ZIP)" button).
 */
import React, { useState, useCallback, useRef } from 'react';
import { Upload, Download, Loader2, X, FileCheck2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import JSZip from 'jszip';

export interface ToolOutput {
  name: string;
  blob: Blob;
}

export const downloadBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};

interface ToolCardProps {
  accept: string;
  acceptLabel: string;
  maxSizeMB?: number;
  convertLabel?: string;
  onConvert: (file: File) => Promise<ToolOutput[]>;
  children?: React.ReactNode;
}

const ToolCard: React.FC<ToolCardProps> = ({
  accept,
  acceptLabel,
  maxSizeMB = 50,
  convertLabel = 'Convert',
  onConvert,
  children,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [outputs, setOutputs] = useState<ToolOutput[] | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const acceptFile = useCallback(
    (f: File) => {
      if (f.size > maxSizeMB * 1024 * 1024) {
        toast({ title: 'File too large', description: `Maximum file size is ${maxSizeMB}MB.`, variant: 'destructive' });
        return;
      }
      setFile(f);
      setOutputs(null);
    },
    [maxSizeMB]
  );

  const convert = useCallback(async () => {
    if (!file) return;
    setBusy(true);
    try {
      const out = await onConvert(file);
      if (!out.length) throw new Error('Nothing could be converted from this file.');
      setOutputs(out);
      toast({ title: 'Done!', description: 'Your file is ready to download.' });
    } catch (err) {
      console.error(err);
      toast({
        title: 'Conversion failed',
        description: err instanceof Error ? err.message : 'Please try a different file.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  }, [file, onConvert]);

  const downloadAll = useCallback(async () => {
    if (!outputs) return;
    const zip = new JSZip();
    outputs.forEach((o) => zip.file(o.name, o.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'converted-files.zip');
  }, [outputs]);

  const formatSize = (b: number) => (b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / (1024 * 1024)).toFixed(2)} MB`);

  return (
    <div className="max-w-3xl mx-auto">
      {!file && (
        <div
          className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
            dragging ? 'border-violet-500 bg-violet-50/50 scale-[1.01]' : 'border-violet-400 hover:border-violet-500 hover:bg-accent/30'
          }`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) acceptFile(f); }}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) acceptFile(f); e.target.value = ''; }} />
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Upload className="w-7 h-7" />
            </div>
            <div>
              <p className="text-lg font-semibold">Drop your file here, or click to browse</p>
              <p className="text-sm text-muted-foreground mt-1">{acceptLabel} • Max {maxSizeMB}MB</p>
            </div>
            <Button className="rounded-full px-8">Browse File</Button>
            <p className="text-xs text-muted-foreground italic">*Your privacy is protected! Files are processed in your browser, never uploaded.</p>
          </div>
        </div>
      )}

      {file && !outputs && (
        <div className="bg-muted/20 border border-border rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3 bg-background border border-border rounded-xl p-3 mb-5">
            <FileCheck2 className="h-6 w-6 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setFile(null)} disabled={busy}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          {children}
          <div className="flex flex-col items-center gap-3">
            <Button onClick={convert} disabled={busy} className="bg-violet-600 hover:bg-violet-700 text-white px-10 py-5 text-base font-semibold rounded-full">
              {busy ? (<><Loader2 className="h-5 w-5 animate-spin mr-2" /> Converting…</>) : convertLabel}
            </Button>
            <p className="text-xs text-muted-foreground italic">*Processed locally in your browser — nothing is uploaded or stored.</p>
          </div>
        </div>
      )}

      {outputs && (
        <div className="bg-background border border-border rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Result</h3>
            <Button variant="outline" size="sm" onClick={() => { setFile(null); setOutputs(null); }}>Start Over</Button>
          </div>
          <div className="space-y-2">
            {outputs.map((o, i) => (
              <div key={i} className="flex items-center gap-3 border border-border rounded-xl p-3">
                <FileCheck2 className="h-5 w-5 text-emerald-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{o.name}</p>
                  <p className="text-xs text-muted-foreground">{formatSize(o.blob.size)}</p>
                </div>
                <Button onClick={() => downloadBlob(o.blob, o.name)} className="gap-2 rounded-full shrink-0">
                  <Download className="h-4 w-4" /> <span className="hidden sm:inline">Download</span>
                </Button>
              </div>
            ))}
          </div>
          {outputs.length > 1 && (
            <Button onClick={downloadAll} variant="outline" className="w-full mt-4 gap-2 rounded-full">
              <Package className="h-4 w-4" /> Download all as ZIP
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default ToolCard;
