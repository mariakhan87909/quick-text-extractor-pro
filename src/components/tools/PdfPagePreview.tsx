import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Check, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PdfPagePreview({ pdf, number, selected, onToggle, disabled }: {
  pdf: PDFDocumentProxy; number: number; selected: boolean; onToggle: () => void; disabled: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [image, setImage] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let task: ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | undefined;
    (async () => {
      try {
        const page = await pdf.getPage(number);
        if (cancelled) return;
        const natural = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(260 / natural.width, 340 / natural.height) });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Preview unavailable');
        task = page.render({ canvasContext: context, viewport });
        await task.promise;
        if (!cancelled) setImage(canvas.toDataURL('image/png'));
      } catch { if (!cancelled) setFailed(true); }
    })();
    return () => { cancelled = true; task?.cancel(); };
  }, [pdf, number, visible]);
  return <div ref={ref}>
    <Button variant="ghost" disabled={disabled} aria-label={`Page ${number}`} aria-pressed={selected} onClick={onToggle}
      className={`relative h-auto w-full flex-col gap-2 rounded-lg p-2 border shadow-none ${selected ? 'border-primary bg-primary/5 hover:bg-primary/10' : 'border-border bg-background hover:bg-muted/50'}`}>
      <span className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded bg-muted/40">
        {image ? <img src={image} alt={`PDF page ${number}`} className="h-full w-full object-contain" /> : failed ? <FileText className="text-muted-foreground" /> : <Loader2 className="animate-spin text-muted-foreground" />}
      </span>
      <span className="text-xs font-medium">Page {number}</span>
      {selected && <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" /></span>}
    </Button>
  </div>;
}