import React, { useState, useCallback, useRef } from 'react';
import { Upload, Download, Loader2, Trash2, X, GripVertical, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface ImageItem {
  id: string;
  file: File;
  url: string;
  width: number;
  height: number;
}

const ImageToPdfConverter: React.FC = () => {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [pageSize, setPageSize] = useState<'fit' | 'a4' | 'letter'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragItem = useRef<number | null>(null);
  const dragOver = useRef<number | null>(null);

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
    if (e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
    }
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

  const handleDragStart = (index: number) => {
    dragItem.current = index;
  };

  const handleDragEnter = (index: number) => {
    dragOver.current = index;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOver.current !== null && dragItem.current !== dragOver.current) {
      setImages(prev => {
        const copy = [...prev];
        const dragged = copy.splice(dragItem.current!, 1)[0];
        copy.splice(dragOver.current!, 0, dragged);
        return copy;
      });
    }
    dragItem.current = null;
    dragOver.current = null;
  };

  const convertToPdf = useCallback(async () => {
    if (images.length === 0) return;
    setIsConverting(true);

    try {
      const { jsPDF } = await import('jspdf');

      // Page dimensions in mm
      const pageSizes = {
        a4: { portrait: [210, 297], landscape: [297, 210] },
        letter: { portrait: [215.9, 279.4], landscape: [279.4, 215.9] },
        fit: { portrait: [210, 297], landscape: [297, 210] },
      };

      const [pageW, pageH] = pageSizes[pageSize][orientation];
      const doc = new jsPDF({ orientation, unit: 'mm', format: pageSize === 'fit' ? 'a4' : pageSize });
      const margin = 10;

      for (let i = 0; i < images.length; i++) {
        if (i > 0) doc.addPage();

        const img = images[i];
        const availW = pageW - margin * 2;
        const availH = pageH - margin * 2;

        // Calculate scaled dimensions to fit
        const ratio = Math.min(availW / img.width, availH / img.height);
        const imgW = img.width * ratio;
        const imgH = img.height * ratio;

        // Center on page
        const x = margin + (availW - imgW) / 2;
        const y = margin + (availH - imgH) / 2;

        // Read image as data URL
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(img.file);
        });

        const format = img.file.type.includes('png') ? 'PNG' : 'JPEG';
        doc.addImage(dataUrl, format, x, y, imgW, imgH);
      }

      doc.save('images-to-pdf.pdf');
      toast({ title: 'PDF Created!', description: `${images.length} image${images.length > 1 ? 's' : ''} merged into PDF.` });
    } catch (error) {
      console.error('PDF conversion error:', error);
      toast({ title: 'Conversion Failed', description: 'Could not create PDF. Please try again.', variant: 'destructive' });
    } finally {
      setIsConverting(false);
    }
  }, [images, pageSize, orientation]);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-10 text-center transition-all duration-200 cursor-pointer ${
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
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileInput}
        />
        <div className="flex flex-col items-center gap-3">
          <div className="bg-primary/10 rounded-full p-4">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <div>
            <p className="text-lg sm:text-xl font-semibold text-foreground mb-1">
              {images.length > 0 ? 'Add more images' : 'Drop your images here'}
            </p>
            <p className="text-sm text-muted-foreground">
              JPG, PNG, WEBP, GIF • Multiple files supported
            </p>
          </div>
        </div>
      </div>

      {/* Images List & Settings */}
      {images.length > 0 && (
        <div className="mt-6 space-y-4">
          {/* Settings Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 border border-border rounded-xl p-3 sm:p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-muted-foreground">Page Size</label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as any)}
                  className="text-sm bg-background border border-border rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="a4">A4</option>
                  <option value="letter">Letter</option>
                  <option value="fit">Fit to Image</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-muted-foreground">Orientation</label>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as any)}
                  className="text-sm bg-background border border-border rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">{images.length} image{images.length > 1 ? 's' : ''}</span>
              <Button onClick={clearAll} variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive h-8 px-2">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Image thumbnails - horizontal scroll */}
          <div className="bg-muted/30 border border-border rounded-xl p-3 sm:p-4">
            <p className="text-xs text-muted-foreground mb-3 font-medium">Drag to reorder • Images will appear in this order in PDF</p>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {images.map((img, index) => (
                <div
                  key={img.id}
                  className="shrink-0 relative group cursor-grab active:cursor-grabbing"
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragEnter={() => handleDragEnter(index)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-lg overflow-hidden border border-border bg-background shadow-sm hover:shadow-md transition-shadow relative">
                    <img src={img.url} alt={img.file.name} className="w-full h-full object-cover" loading="lazy" />
                    {/* Page number badge */}
                    <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {index + 1}
                    </div>
                  </div>
                  {/* Remove button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); removeImage(img.id); }}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Convert Button */}
          <div className="flex justify-center">
            <Button
              onClick={convertToPdf}
              disabled={isConverting}
              size="lg"
              className="gap-2 px-6 sm:px-8"
            >
              {isConverting ? (
                <>
                  <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                  <span className="hidden sm:inline">Creating PDF...</span>
                  <span className="sm:hidden">Converting...</span>
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="hidden sm:inline">Convert to PDF</span>
                  <span className="sm:hidden">Convert</span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageToPdfConverter;
