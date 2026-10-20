import React, { useState, useCallback, useRef } from 'react';
import { Upload, Loader2, Trash2, X, ImageIcon, Download, RefreshCw, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import toolBoxImage from '@/assets/tool-box-image-new.png';

interface ImageItem {
  id: string;
  file: File;
  url: string;
  width: number;
  height: number;
}

interface PdfResult {
  name: string;
  blob: Blob;
  size: number;
}

const ImageToPdfConverter: React.FC = () => {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [convertProgress, setConvertProgress] = useState(0);
  const [convertedCount, setConvertedCount] = useState(0);
  const [pdfResults, setPdfResults] = useState<PdfResult[]>([]);
  const [pageSize, setPageSize] = useState<'fit' | 'a4' | 'letter'>('a4');
  const [margin, setMargin] = useState<'none' | 'small' | 'normal' | 'big'>('normal');
  const [mergeAll, setMergeAll] = useState(true);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => resolve({ width: 0, height: 0 });
      img.src = URL.createObjectURL(file);
    });
  };

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter(f =>
      f.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(f.name)
    );
    if (validFiles.length === 0) {
      toast({ title: 'Invalid Files', description: 'Please upload image files (JPG, PNG, WEBP, etc.)', variant: 'destructive' });
      return;
    }
    const newImages: ImageItem[] = [];
    for (const file of validFiles) {
      const dims = await loadImageDimensions(file);
      newImages.push({
        id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        file,
        url: URL.createObjectURL(file),
        width: dims.width,
        height: dims.height,
      });
    }
    setImages(prev => [...prev, ...newImages]);
    toast({ title: `${newImages.length} image${newImages.length > 1 ? 's' : ''} added` });
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) addFiles(e.target.files);
    if (e.target) e.target.value = '';
  }, [addFiles]);

  const removeImage = useCallback((id: string) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) URL.revokeObjectURL(img.url);
      return prev.filter(i => i.id !== id);
    });
  }, []);

  const clearAll = useCallback(() => {
    images.forEach(img => URL.revokeObjectURL(img.url));
    setImages([]);
  }, [images]);

  const startOver = useCallback(() => {
    images.forEach(img => URL.revokeObjectURL(img.url));
    setImages([]);
    setPdfResults([]);
    setConvertProgress(0);
    setConvertedCount(0);
  }, [images]);

  const truncateName = (name: string, max: number = 18) => {
    if (name.length <= max) return name;
    const ext = name.split('.').pop() || '';
    const base = name.slice(0, max - ext.length - 4);
    return `${base}...${ext}`;
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getPdfName = (originalName: string) => {
    const base = originalName.replace(/\.[^/.]+$/, '');
    return `${base}.pdf`;
  };

  const convertToPdf = useCallback(async () => {
    if (images.length === 0) return;
    setIsConverting(true);
    setConvertProgress(0);
    setConvertedCount(0);
    setPdfResults([]);

    try {
      const { jsPDF } = await import('jspdf');
      const marginValues = { none: 0, small: 5, normal: 10, big: 20 };
      const marginMm = marginValues[margin];
      const pageSizes = {
        a4: { portrait: [210, 297] as [number, number], landscape: [297, 210] as [number, number] },
        letter: { portrait: [215.9, 279.4] as [number, number], landscape: [279.4, 215.9] as [number, number] },
        fit: { portrait: [210, 297] as [number, number], landscape: [297, 210] as [number, number] },
      };
      const [pageW, pageH] = pageSizes[pageSize][orientation];

      const results: PdfResult[] = [];

      if (mergeAll && images.length > 1) {
        // Merge all images into one PDF
        const doc = new jsPDF({ orientation, unit: 'mm', format: pageSize === 'fit' ? 'a4' : pageSize });

        for (let i = 0; i < images.length; i++) {
          if (i > 0) doc.addPage();
          const img = images[i];
          const availW = pageW - marginMm * 2;
          const availH = pageH - marginMm * 2;
          const ratio = Math.min(availW / img.width, availH / img.height);
          const imgW = img.width * ratio;
          const imgH = img.height * ratio;
          const x = marginMm + (availW - imgW) / 2;
          const y = marginMm + (availH - imgH) / 2;

          const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(img.file);
          });

          const format = img.file.type.includes('png') ? 'PNG' : 'JPEG';
          doc.addImage(dataUrl, format, x, y, imgW, imgH);
          setConvertedCount(i + 1);
          setConvertProgress(Math.round(((i + 1) / images.length) * 100));
        }

        const blob = doc.output('blob');
        results.push({ name: 'merged-images.pdf', blob, size: blob.size });
      } else {
        // Separate PDF per image
        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          const doc = new jsPDF({ orientation, unit: 'mm', format: pageSize === 'fit' ? 'a4' : pageSize });

          const availW = pageW - marginMm * 2;
          const availH = pageH - marginMm * 2;
          const ratio = Math.min(availW / img.width, availH / img.height);
          const imgW = img.width * ratio;
          const imgH = img.height * ratio;
          const x = marginMm + (availW - imgW) / 2;
          const y = marginMm + (availH - imgH) / 2;

          const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(img.file);
          });

          const format = img.file.type.includes('png') ? 'PNG' : 'JPEG';
          doc.addImage(dataUrl, format, x, y, imgW, imgH);

          const blob = doc.output('blob');
          results.push({ name: getPdfName(img.file.name), blob, size: blob.size });
          setConvertedCount(i + 1);
          setConvertProgress(Math.round(((i + 1) / images.length) * 100));
        }
      }

      setPdfResults(results);
      toast({ title: 'Conversion Complete!', description: `${results.length} PDF${results.length > 1 ? 's' : ''} created.` });
    } catch (error) {
      console.error('PDF conversion error:', error);
      toast({ title: 'Conversion Failed', description: 'Could not create PDF. Please try again.', variant: 'destructive' });
    } finally {
      setIsConverting(false);
    }
  }, [images, pageSize, orientation, margin, mergeAll]);

  const downloadPdf = (result: PdfResult) => {
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadAll = async () => {
    if (pdfResults.length === 1) {
      downloadPdf(pdfResults[0]);
      return;
    }
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    pdfResults.forEach(r => zip.file(r.name, r.blob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'images-to-pdf.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Results view
  if (pdfResults.length > 0) {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-0">
        <div className="bg-background border border-border rounded-2xl p-4 sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl font-bold text-foreground">
              Result ({pdfResults.length})
            </h3>
            <div className="flex items-center gap-3">
              <Button onClick={startOver} variant="outline" size="sm" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">Start Over</span>
              </Button>
              <Button onClick={downloadAll} size="sm" className="gap-2 bg-foreground hover:bg-foreground/90 text-background">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Download All</span>
              </Button>
            </div>
          </div>

          {/* Result List */}
          <div className="space-y-3">
            {pdfResults.map((result, idx) => (
              <div key={idx} className="flex items-center gap-3 sm:gap-4 border border-border rounded-xl p-3 sm:p-4 bg-background">
                {/* PDF Icon */}
                <div className="shrink-0 w-10 h-12 sm:w-11 sm:h-14 rounded-lg border border-border bg-muted/30 flex items-center justify-center relative">
                  <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 text-[7px] font-bold text-red-500 bg-white px-0.5 rounded">PDF</span>
                </div>
                {/* File Name */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{truncateName(result.name, 24)}</p>
                </div>
                {/* Status */}
                <span className="text-sm text-violet-500 font-medium shrink-0 hidden sm:inline">Finished</span>
                {/* Size */}
                <span className="text-xs sm:text-sm text-muted-foreground shrink-0">PDF / {formatSize(result.size)}</span>
                {/* Download */}
                <Button onClick={() => downloadPdf(result)} variant="outline" size="sm" className="shrink-0">
                  <Download className="h-4 w-4 lg:hidden" />
                  <span className="hidden lg:inline">Download</span>
                </Button>
              </div>
            ))}
          </div>

          {/* Privacy */}
          <p className="text-xs text-muted-foreground mt-4 italic">
            *Your privacy is protected! No data is transmitted or stored.
          </p>
        </div>
      </div>
    );
  }

  // Converting - show progress
  if (isConverting) {
    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-4 lg:px-0">
        <div className="bg-background border border-border rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="shrink-0 w-12 h-14 rounded-lg border border-border bg-muted/30 flex items-center justify-center relative">
              <FileText className="h-6 w-6 text-muted-foreground" />
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 text-[7px] font-bold text-red-500 bg-white px-0.5 rounded">PDF</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-semibold text-foreground mb-0.5">Converting images to PDF...</p>
              <p className="text-sm text-muted-foreground">{convertedCount} of {images.length} files converted</p>
            </div>
          </div>
          <Progress value={convertProgress} className="h-2" />
          <p className="text-xs text-muted-foreground mt-4 italic">
            *Your privacy is protected! No data is transmitted or stored.
          </p>
        </div>
      </div>
    );
  }

  // No images - show upload box
  if (images.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-4 lg:px-0">
        <div
          className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-200 cursor-pointer ${
            isDragging
              ? 'border-violet-500 bg-violet-50/50 scale-[1.01]'
              : 'border-violet-400 hover:border-violet-500 hover:bg-accent/30'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileInput} />
          <div className="flex flex-col items-center gap-4">
            <img src={toolBoxImage} alt="Image to PDF" className="h-16 w-auto opacity-80" />
            <div>
              <p className="text-lg sm:text-xl font-semibold text-foreground mb-1">Drop, Upload or Paste Images</p>
              <p className="text-sm text-muted-foreground">Supported formats: JPG, PNG, WEBP, GIF</p>
            </div>
            <Button type="button" className="bg-violet-600 hover:bg-violet-700 text-white gap-2 px-6">
              <Upload className="h-4 w-4" />
              Browse
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Images uploaded - show two-column layout
  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-0">
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
        {/* Left Column - Upload + File List */}
        <div className="flex-1 min-w-0">
          <div
            className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200 mb-4 ${
              isDragging ? 'border-violet-500 bg-violet-50/50' : 'border-violet-400 hover:border-violet-500'
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileInput} />
            <p className="text-sm text-muted-foreground">
              Drag & Drop, or <span className="text-primary font-medium cursor-pointer hover:underline">Upload more files...</span>
            </p>
          </div>

          <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1 scrollbar-thin">
            {images.map((img) => (
              <div key={img.id} className="flex items-center gap-3 border border-border rounded-xl p-3 bg-background">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border border-border shrink-0 bg-muted/30">
                  <img src={img.url} alt={img.file.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{truncateName(img.file.name)}</p>
                  <p className="text-xs text-muted-foreground">{formatSize(img.file.size)}</p>
                </div>
                <button onClick={() => removeImage(img.id)} className="shrink-0 text-muted-foreground hover:text-foreground transition-colors p-1">
                  <X className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Button onClick={clearAll} size="sm" className="gap-2 bg-red-600 hover:bg-red-700 text-white">
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Clear All</span>
            </Button>

          </div>
          <p className="text-xs text-muted-foreground mt-3 italic">
            *Your privacy is protected! No data is transmitted or stored.
          </p>
        </div>

        {/* Right Column - Settings */}
        <div className="w-full lg:w-72 shrink-0 space-y-4 sm:space-y-5">
          <div>
            <h3 className="text-sm font-bold text-foreground mb-2 sm:mb-3">Page Orientation</h3>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <button
                onClick={() => setOrientation('portrait')}
                className={`flex flex-row sm:flex-col items-center gap-2 p-2 sm:p-3 rounded-lg sm:rounded-xl border-2 transition-all ${
                  orientation === 'portrait' ? 'border-violet-500 bg-violet-50' : 'border-border hover:border-muted-foreground/30'
                }`}
              >
                <div className="relative">
                  <div className={`w-6 h-8 sm:w-8 sm:h-10 border-2 rounded-sm flex items-center justify-center ${orientation === 'portrait' ? 'border-violet-500' : 'border-muted-foreground/50'}`}>
                    <ImageIcon className={`h-3 w-3 sm:h-4 sm:w-4 ${orientation === 'portrait' ? 'text-violet-500' : 'text-muted-foreground/50'}`} />
                  </div>
                  {orientation === 'portrait' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-3.5 sm:h-3.5 bg-violet-500 rounded-full flex items-center justify-center">
                      <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-white rounded-full" />
                    </div>
                  )}
                </div>
                <span className={`text-xs font-medium ${orientation === 'portrait' ? 'text-violet-500' : 'text-muted-foreground'}`}>Portrait</span>
              </button>
              <button
                onClick={() => setOrientation('landscape')}
                className={`flex flex-row sm:flex-col items-center gap-2 p-2 sm:p-3 rounded-lg sm:rounded-xl border-2 transition-all ${
                  orientation === 'landscape' ? 'border-violet-500 bg-violet-50' : 'border-border hover:border-muted-foreground/30'
                }`}
              >
                <div className="relative">
                  <div className={`w-8 h-6 sm:w-10 sm:h-8 border-2 rounded-sm flex items-center justify-center ${orientation === 'landscape' ? 'border-violet-500' : 'border-muted-foreground/50'}`}>
                    <ImageIcon className={`h-3 w-3 sm:h-4 sm:w-4 ${orientation === 'landscape' ? 'text-violet-500' : 'text-muted-foreground/50'}`} />
                  </div>
                  {orientation === 'landscape' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-3.5 sm:h-3.5 bg-violet-500 rounded-full flex items-center justify-center">
                      <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-white rounded-full" />
                    </div>
                  )}
                </div>
                <span className={`text-xs font-medium ${orientation === 'landscape' ? 'text-violet-500' : 'text-muted-foreground'}`}>Landscape</span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-foreground mb-2">Page Size</h3>
            <select value={pageSize} onChange={(e) => setPageSize(e.target.value as any)} className="w-full text-sm bg-background border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary">
              <option value="a4">A4 (297x210 mm)</option>
              <option value="letter">Letter (279x216 mm)</option>
              <option value="fit">Fit to Image</option>
            </select>
          </div>

          <div>
            <h3 className="text-sm font-bold text-foreground mb-2">Page Margin</h3>
            <select value={margin} onChange={(e) => setMargin(e.target.value as any)} className="w-full text-sm bg-background border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary">
              <option value="none">No Margin</option>
              <option value="small">Small</option>
              <option value="normal">Normal</option>
              <option value="big">Big</option>
            </select>
          </div>

          {images.length > 1 && (
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <div
                onClick={() => setMergeAll(!mergeAll)}
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                  mergeAll ? 'bg-green-500 border-green-500' : 'border-border hover:border-muted-foreground'
                }`}
              >
                {mergeAll && (
                  <svg className="w-3 h-3 text-primary-foreground" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <span className="text-sm text-foreground">Merge all images in one PDF</span>
            </label>
          )}

          <Button onClick={convertToPdf} disabled={isConverting} className="w-full gap-2 bg-violet-600 hover:bg-violet-700 text-white py-3 text-base font-semibold" size="lg">
            {isConverting ? (<><Loader2 className="h-5 w-5 animate-spin" />Converting...</>) : 'Convert'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImageToPdfConverter;
