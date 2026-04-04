import React, { useState, useCallback, useRef } from 'react';
import { Upload, Download, Loader2, FileDown, Trash2, ChevronDown, ChevronUp, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface ExtractedImage {
  id: string;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
  pageNumber: number;
  format: string;
}

const PdfImageExtractor: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedImages, setExtractedImages] = useState<ExtractedImage[]>([]);
  const [fileName, setFileName] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const VISIBLE_COUNT = 6;

  const extractImages = useCallback(async (file: File) => {
    setIsExtracting(true);
    setExtractedImages([]);
    setFileName(file.name.replace('.pdf', ''));
    setShowAll(false);

    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      setProgress({ current: 0, total: totalPages });

      const images: ExtractedImage[] = [];
      let imgIndex = 0;

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        setProgress({ current: pageNum, total: totalPages });
        const page = await pdf.getPage(pageNum);
        const opList = await page.getOperatorList();
        const { fnArray, argsArray } = opList;

        for (let i = 0; i < fnArray.length; i++) {
          if (
            fnArray[i] === (pdfjsLib.OPS as any).paintJpegXObject ||
            fnArray[i] === pdfjsLib.OPS.paintImageXObject
          ) {
            const imgName = argsArray[i][0];
            try {
              const imgData = await new Promise<any>((resolve, reject) => {
                const obj = (page as any).objs.get(imgName);
                if (obj) {
                  resolve(obj);
                } else {
                  // Wait for the object
                  (page as any).objs.get(imgName, resolve);
                  setTimeout(() => reject(new Error('timeout')), 5000);
                }
              });

              if (!imgData || !imgData.width || !imgData.height) continue;
              // Skip tiny images (likely artifacts/icons)
              if (imgData.width < 50 || imgData.height < 50) continue;

              const canvas = document.createElement('canvas');
              canvas.width = imgData.width;
              canvas.height = imgData.height;
              const ctx = canvas.getContext('2d')!;

              // Handle different image data types
              if (imgData.bitmap) {
                ctx.drawImage(imgData.bitmap, 0, 0);
              } else if (imgData.data) {
                const imageData = ctx.createImageData(imgData.width, imgData.height);
                // pdfjs image data may be RGB (3 channels) or RGBA (4 channels)
                const src = imgData.data;
                const dst = imageData.data;
                const srcLen = src.length;
                const pixelCount = imgData.width * imgData.height;

                if (srcLen === pixelCount * 4) {
                  // RGBA
                  dst.set(src);
                } else if (srcLen === pixelCount * 3) {
                  // RGB -> RGBA
                  for (let p = 0; p < pixelCount; p++) {
                    dst[p * 4] = src[p * 3];
                    dst[p * 4 + 1] = src[p * 3 + 1];
                    dst[p * 4 + 2] = src[p * 3 + 2];
                    dst[p * 4 + 3] = 255;
                  }
                } else if (srcLen === pixelCount) {
                  // Grayscale
                  for (let p = 0; p < pixelCount; p++) {
                    dst[p * 4] = src[p];
                    dst[p * 4 + 1] = src[p];
                    dst[p * 4 + 2] = src[p];
                    dst[p * 4 + 3] = 255;
                  }
                } else {
                  continue;
                }
                ctx.putImageData(imageData, 0, 0);
              } else {
                continue;
              }

              const isJpeg = fnArray[i] === (pdfjsLib.OPS as any).paintJpegXObject;
              const mimeType = isJpeg ? 'image/jpeg' : 'image/png';
              const format = isJpeg ? 'JPG' : 'PNG';
              const dataUrl = canvas.toDataURL(mimeType, 0.95);
              const response = await fetch(dataUrl);
              const blob = await response.blob();

              images.push({
                id: `img_${imgIndex++}`,
                dataUrl,
                blob,
                width: imgData.width,
                height: imgData.height,
                pageNumber: pageNum,
                format,
              });
            } catch {
              // Skip images that fail to extract
            }
          }
        }
      }

      setExtractedImages(images);

      if (images.length === 0) {
        toast({
          title: 'No Images Found',
          description: 'This PDF does not contain extractable embedded images.',
        });
      } else {
        toast({
          title: 'Extraction Complete',
          description: `${images.length} image${images.length > 1 ? 's' : ''} extracted from ${totalPages} page${totalPages > 1 ? 's' : ''}.`,
        });
      }
    } catch (error) {
      console.error('PDF image extraction error:', error);
      toast({
        title: 'Extraction Failed',
        description: 'Could not process the PDF. Please try another file.',
        variant: 'destructive',
      });
    } finally {
      setIsExtracting(false);
      setProgress({ current: 0, total: 0 });
    }
  }, []);

  const handleFile = useCallback((file: File) => {
    if (file.type !== 'application/pdf') {
      toast({ title: 'Invalid File', description: 'Please upload a PDF file.', variant: 'destructive' });
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      toast({ title: 'File Too Large', description: 'Maximum file size is 50MB.', variant: 'destructive' });
      return;
    }
    extractImages(file);
  }, [extractImages]);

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

  const downloadImage = useCallback((img: ExtractedImage) => {
    const ext = img.format.toLowerCase();
    const link = document.createElement('a');
    link.href = img.dataUrl;
    link.download = `${fileName}_image_${img.id}.${ext}`;
    link.click();
  }, [fileName]);

  const downloadAll = useCallback(() => {
    extractedImages.forEach((img, index) => {
      setTimeout(() => downloadImage(img), index * 300);
    });
    toast({ title: 'Downloading All', description: `Downloading ${extractedImages.length} images...` });
  }, [extractedImages, downloadImage]);

  const clearAll = useCallback(() => {
    setExtractedImages([]);
    setFileName('');
    setShowAll(false);
  }, []);

  const visibleImages = showAll ? extractedImages : extractedImages.slice(0, VISIBLE_COUNT);
  const hiddenCount = extractedImages.length - VISIBLE_COUNT;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Upload Area */}
      {extractedImages.length === 0 && !isExtracting && (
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

      {/* Extracting State */}
      {isExtracting && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="text-lg font-medium text-foreground">Extracting images from PDF...</p>
          {progress.total > 0 && (
            <p className="text-sm text-muted-foreground">
              Processing page {progress.current} of {progress.total}
            </p>
          )}
        </div>
      )}

      {/* Results */}
      {extractedImages.length > 0 && (
        <div>
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <p className="text-sm text-muted-foreground font-medium">
              <span className="text-foreground font-semibold">{extractedImages.length}</span> image{extractedImages.length > 1 ? 's' : ''} extracted
            </p>
            <div className="flex gap-2">
              {extractedImages.length > 1 && (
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
            {visibleImages.map((img) => (
              <div
                key={img.id}
                className="group relative bg-background border border-border rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative aspect-square overflow-hidden bg-muted/30 flex items-center justify-center">
                  <img
                    src={img.dataUrl}
                    alt={`Extracted image from page ${img.pageNumber}`}
                    className="max-w-full max-h-full object-contain"
                    loading="lazy"
                  />
                </div>
                <div className="flex items-center justify-between p-3">
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium">Page {img.pageNumber}</span>
                    <span className="mx-1.5">•</span>
                    <span>{img.width}×{img.height}</span>
                    <span className="mx-1.5">•</span>
                    <span>{img.format}</span>
                  </div>
                  <Button
                    onClick={() => downloadImage(img)}
                    size="sm"
                    variant="ghost"
                    className="gap-1.5 text-primary hover:text-primary"
                  >
                    <Download className="h-4 w-4" />
                    Save
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Show More / Less */}
          {extractedImages.length > VISIBLE_COUNT && (
            <div className="flex justify-center mt-6">
              <Button
                onClick={() => setShowAll(!showAll)}
                variant="outline"
                className="gap-2"
              >
                {showAll ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    Show {hiddenCount} More Image{hiddenCount > 1 ? 's' : ''}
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

export default PdfImageExtractor;
