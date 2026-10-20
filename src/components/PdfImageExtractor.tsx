import React, { useState, useCallback, useRef } from 'react';
import JSZip from 'jszip';
import { Upload, Download, Loader2, RefreshCw, X, Eye } from 'lucide-react';
import pdfIcon from '@/assets/pdf-to-text-icon-new.png';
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
  const [fileSize, setFileSize] = useState(0);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [viewImage, setViewImage] = useState<ExtractedImage | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractImages = useCallback(async (file: File) => {
    setIsExtracting(true);
    setExtractedImages([]);
    setFileName(file.name);
    setFileSize(file.size);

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
    link.download = `${fileName.replace(/\.pdf$/i, '')}_image_${img.id}.${ext}`;
    link.click();
  }, [fileName]);

  const downloadAll = useCallback(async () => {
    const zip = new JSZip();
    const baseName = fileName.replace(/\.pdf$/i, '');
    extractedImages.forEach((img, index) => {
      const ext = img.format.toLowerCase();
      zip.file(`${baseName}_image_${index + 1}.${ext}`, img.blob);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${baseName}_images.zip`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Download Complete', description: `${extractedImages.length} images saved as ZIP.` });
  }, [extractedImages, fileName]);

  const clearAll = useCallback(() => {
    setExtractedImages([]);
    setFileName('');
  }, []);

  return (
    <div className={`mx-auto px-3 sm:px-4 lg:px-0 ${extractedImages.length > 0 ? 'max-w-5xl' : 'max-w-3xl'}`}>
      {/* Upload Area */}
      {extractedImages.length === 0 && !isExtracting && (
        <div
          className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 lg:p-12 text-center transition-all duration-200 cursor-pointer ${
            isDragging
              ? 'border-violet-500 bg-violet-50/50 scale-[1.01]'
              : 'border-violet-400 hover:border-violet-500 hover:bg-accent/30'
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
          <div className="flex flex-col items-center gap-3 sm:gap-4">
            <img src={pdfIcon} alt="PDF to Image" className="h-16 sm:h-20 w-auto" />
            <div>
              <p className="text-base sm:text-lg lg:text-xl font-semibold text-foreground mb-1">
                Drop, Upload or Paste PDF
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Supported format: PDF • Max 50MB
              </p>
            </div>
            <Button type="button" className="bg-violet-600 hover:bg-violet-700 text-white gap-2 px-6">
              <Upload className="h-4 w-4" />
              Browse
            </Button>
            <p className="text-[10px] sm:text-xs text-muted-foreground italic">
              *Your privacy is protected! No data is transmitted or stored.
            </p>
          </div>
        </div>
      )}

      {/* Extracting State */}
      {isExtracting && (
        <div className="bg-muted/30 border border-border rounded-xl p-3 sm:p-4 lg:p-5">
          {/* File info row */}
          <div className="flex items-center gap-2 sm:gap-3 mb-3">
            <div className="shrink-0 w-8 h-8 sm:w-10 sm:h-10 bg-white border border-border rounded-lg flex items-center justify-center">
              <svg className="w-4 h-5 sm:w-5 sm:h-6" viewBox="0 0 20 24" fill="none">
                <path d="M12 0H2C0.9 0 0 0.9 0 2v20c0 1.1 0.9 2 2 2h16c1.1 0 2-0.9 2-2V8l-8-8z" fill="#E8E8E8"/>
                <path d="M12 0v8h8L12 0z" fill="#BDBDBD"/>
                <rect x="2" y="14" width="8" height="4" rx="1" fill="#E53935"/>
                <text x="6" y="17.2" fill="white" fontSize="3.5" fontWeight="bold" textAnchor="middle">PDF</text>
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-foreground truncate">{fileName}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                {(fileSize / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
            <div className="shrink-0 text-[10px] sm:text-xs text-muted-foreground font-medium">
              {progress.total > 0 ? `${progress.current}/${progress.total} pages` : 'Starting...'}
            </div>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-border rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
              style={{ width: progress.total > 0 ? `${(progress.current / progress.total) * 100}%` : '10%' }}
            />
          </div>
        </div>
      )}

      {/* Results */}
      {extractedImages.length > 0 && (
        <div>
          {/* Header Row - Result count & Start Over */}
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg font-bold text-foreground">
              Result ({extractedImages.length})
            </h3>
            <Button onClick={clearAll} variant="outline" size="sm" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">Start over</span>
            </Button>
          </div>

          {/* File Card */}
          <div className="bg-muted/30 border border-border rounded-xl p-3 sm:p-4 lg:p-5">
            {/* Filename & Download */}
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <p className="text-xs sm:text-sm lg:text-base font-semibold text-foreground truncate mr-3">
                {fileName}
              </p>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {extractedImages.length > 1 && (
                  <Button onClick={downloadAll} variant="outline" size="sm" className="gap-2">
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">Download</span>
                  </Button>
                )}
                <Button onClick={clearAll} variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Horizontal Scrollable Image Strip */}
            <div className="relative">
              <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-3 scrollbar-thin">
                {extractedImages.map((img) => (
                  <div
                    key={img.id}
                    className="shrink-0 group relative"
                    title={`Page ${img.pageNumber} • ${img.width}×${img.height}`}
                  >
                    <div className="w-16 h-22 sm:w-20 sm:h-28 lg:w-24 lg:h-32 rounded-lg overflow-hidden border border-border bg-background shadow-sm hover:shadow-md transition-shadow">
                      <img
                        src={img.dataUrl}
                        alt={`Extracted image from page ${img.pageNumber}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    {/* Hover overlay with view & download */}
                    <div className="absolute inset-0 rounded-lg bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-1.5 sm:gap-2">
                      <button
                        onClick={() => setViewImage(img)}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="View"
                      >
                        <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-foreground" />
                      </button>
                      <button
                        onClick={() => downloadImage(img)}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Download"
                      >
                        <Download className="h-3 w-3 sm:h-4 sm:w-4 text-foreground" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {/* Scroll fade indicator */}
              {extractedImages.length > 8 && (
                <div className="absolute right-0 top-0 bottom-3 w-12 bg-gradient-to-l from-muted/30 to-transparent pointer-events-none rounded-r-xl" />
              )}
            </div>
          </div>

          {/* Upload another */}
          <div className="flex justify-center mt-3 sm:mt-4">
            <Button onClick={() => fileInputRef.current?.click()} variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground text-xs sm:text-sm">
              <Upload className="h-4 w-4" />
              Extract from another PDF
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
      )}

      {/* Image View Modal */}
      {viewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setViewImage(null)}
        >
          <div
            className="relative bg-background rounded-xl max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-3 border-b border-border">
              <p className="text-sm font-medium text-foreground">
                Page {viewImage.pageNumber} • {viewImage.width}×{viewImage.height} • {viewImage.format}
              </p>
              <div className="flex items-center gap-2">
                <Button onClick={() => downloadImage(viewImage)} size="sm" variant="outline" className="gap-1.5 h-8">
                  <Download className="h-3.5 w-3.5" />
                  Download
                </Button>
                <button onClick={() => setViewImage(null)} className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            {/* Image */}
            <div className="flex items-center justify-center p-4 max-h-[80vh] overflow-auto">
              <img
                src={viewImage.dataUrl}
                alt={`Extracted image from page ${viewImage.pageNumber}`}
                className="max-w-full max-h-[75vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfImageExtractor;
