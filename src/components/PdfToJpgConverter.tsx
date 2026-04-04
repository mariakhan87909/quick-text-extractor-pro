import React, { useState, useCallback, useRef } from 'react';
import { Upload, Download, Image, Loader2, FileDown, Trash2, ZoomIn, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface ConvertedPage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
}

const PdfToJpgConverter: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [convertedPages, setConvertedPages] = useState<ConvertedPage[]>([]);
  const [fileName, setFileName] = useState('');
  const [quality, setQuality] = useState(0.92);
  const [scale, setScale] = useState(2);
  const [showAllPages, setShowAllPages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const VISIBLE_PAGES = 6;

  const convertPdfToJpg = useCallback(async (file: File) => {
    setIsConverting(true);
    setConvertedPages([]);
    setFileName(file.name.replace('.pdf', ''));
    setShowAllPages(false);

    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      const pages: ConvertedPage[] = [];

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: ctx, viewport }).promise;

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const response = await fetch(dataUrl);
        const blob = await response.blob();

        pages.push({ pageNumber: i, dataUrl, blob });
      }

      setConvertedPages(pages);
      toast({
        title: 'Conversion Complete',
        description: `${totalPages} page${totalPages > 1 ? 's' : ''} converted successfully.`,
      });
    } catch (error) {
      console.error('PDF conversion error:', error);
      toast({
        title: 'Conversion Failed',
        description: 'Could not convert the PDF. Please try another file.',
        variant: 'destructive',
      });
    } finally {
      setIsConverting(false);
    }
  }, [quality, scale]);

  const handleFile = useCallback((file: File) => {
    if (file.type !== 'application/pdf') {
      toast({ title: 'Invalid File', description: 'Please upload a PDF file.', variant: 'destructive' });
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      toast({ title: 'File Too Large', description: 'Maximum file size is 50MB.', variant: 'destructive' });
      return;
    }
    convertPdfToJpg(file);
  }, [convertPdfToJpg]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    if (e.target) e.target.value = '';
  }, [handleFile]);

  const downloadPage = useCallback((page: ConvertedPage) => {
    const link = document.createElement('a');
    link.href = page.dataUrl;
    link.download = `${fileName}_page_${page.pageNumber}.jpg`;
    link.click();
  }, [fileName]);

  const downloadAll = useCallback(() => {
    convertedPages.forEach((page, index) => {
      setTimeout(() => {
        downloadPage(page);
      }, index * 300);
    });
    toast({ title: 'Downloading All', description: `Downloading ${convertedPages.length} images...` });
  }, [convertedPages, downloadPage]);

  const clearAll = useCallback(() => {
    setConvertedPages([]);
    setFileName('');
    setShowAllPages(false);
  }, []);

  const visiblePages = showAllPages ? convertedPages : convertedPages.slice(0, VISIBLE_PAGES);
  const hiddenCount = convertedPages.length - VISIBLE_PAGES;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Upload Area */}
      {convertedPages.length === 0 && !isConverting && (
        <div
          className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-200 cursor-pointer ${
            isDragging
              ? 'border-primary bg-primary/5 scale-[1.01]'
              : 'border-border hover:border-primary/50 hover:bg-accent/30'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleFileInput}
          />
          <div className="flex flex-col items-center gap-4">
            <div className="bg-primary/10 rounded-full p-4">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="text-lg sm:text-xl font-semibold text-foreground mb-1">
                Drop your PDF here
              </p>
              <p className="text-sm text-muted-foreground">
                or click to browse • Max 50MB
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Settings Bar */}
      {convertedPages.length === 0 && !isConverting && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm">
          <div className="flex items-center gap-2">
            <label className="text-muted-foreground font-medium">Quality:</label>
            <select
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="border border-border rounded-lg px-3 py-1.5 bg-background text-foreground text-sm"
            >
              <option value={0.6}>Low (smaller file)</option>
              <option value={0.8}>Medium</option>
              <option value={0.92}>High</option>
              <option value={1}>Maximum</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-muted-foreground font-medium">Resolution:</label>
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="border border-border rounded-lg px-3 py-1.5 bg-background text-foreground text-sm"
            >
              <option value={1}>Standard (1x)</option>
              <option value={1.5}>Good (1.5x)</option>
              <option value={2}>High (2x)</option>
              <option value={3}>Ultra (3x)</option>
            </select>
          </div>
        </div>
      )}

      {/* Converting State */}
      {isConverting && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="text-lg font-medium text-foreground">Converting PDF pages...</p>
          <p className="text-sm text-muted-foreground">This may take a moment for large files</p>
        </div>
      )}

      {/* Results */}
      {convertedPages.length > 0 && (
        <div>
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <p className="text-sm text-muted-foreground font-medium">
              <span className="text-foreground font-semibold">{convertedPages.length}</span> page{convertedPages.length > 1 ? 's' : ''} converted
            </p>
            <div className="flex gap-2">
              {convertedPages.length > 1 && (
                <Button onClick={downloadAll} size="sm" className="gap-2">
                  <FileDown className="h-4 w-4" />
                  Download All
                </Button>
              )}
              <Button onClick={clearAll} variant="outline" size="sm" className="gap-2">
                <Trash2 className="h-4 w-4" />
                Clear
              </Button>
              <Button onClick={() => fileInputRef.current?.click()} variant="outline" size="sm" className="gap-2">
                <Upload className="h-4 w-4" />
                New PDF
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handleFileInput}
              />
            </div>
          </div>

          {/* Image Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visiblePages.map((page) => (
              <div
                key={page.pageNumber}
                className="group relative bg-background border border-border rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-muted/30">
                  <img
                    src={page.dataUrl}
                    alt={`Page ${page.pageNumber}`}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                </div>
                <div className="flex items-center justify-between p-3">
                  <span className="text-sm text-muted-foreground font-medium">
                    Page {page.pageNumber}
                  </span>
                  <Button
                    onClick={() => downloadPage(page)}
                    size="sm"
                    variant="ghost"
                    className="gap-1.5 text-primary hover:text-primary"
                  >
                    <Download className="h-4 w-4" />
                    JPG
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Show More / Show Less */}
          {convertedPages.length > VISIBLE_PAGES && (
            <div className="flex justify-center mt-6">
              <Button
                onClick={() => setShowAllPages(!showAllPages)}
                variant="outline"
                className="gap-2"
              >
                {showAllPages ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    Show {hiddenCount} More Page{hiddenCount > 1 ? 's' : ''}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PdfToJpgConverter;
