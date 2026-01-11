import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import ReviewSection from '@/components/ReviewSection';
import ImageUpload from '@/components/ImageUpload';
import ImageDisplay from '@/components/ImageDisplay';
import CropModal from '@/components/CropModal';
import BatchControls from '@/components/BatchControls';
import { extractTextFromImage } from '@/utils/ocrExtraction';
import { ImageFile } from '@/types/ImageTypes';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Loader2, FileImage, Crop, Trash2, Copy, Download, Expand, Shrink, RotateCcw, Languages } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const ImageToTextExtractor = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [currentImageForCrop, setCurrentImageForCrop] = useState<ImageFile | null>(null);
  const [batchCropMode, setBatchCropMode] = useState(false);
  const [currentCropIndex, setCurrentCropIndex] = useState(0);
  const [showCopyTooltip, setShowCopyTooltip] = useState<boolean>(false);
  const [batchProcessing, setBatchProcessing] = useState(false);
  const [expandedImages, setExpandedImages] = useState<Set<string>>(new Set());
  const [ocrMode, setOcrMode] = useState<'simple' | 'formatted'>('simple');
  const [preserveFormatting, setPreserveFormatting] = useState(true);
  const [fixUrduArabicSpacing, setFixUrduArabicSpacing] = useState(false);
  const convertButtonRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const toggleExpanded = useCallback((imageId: string) => {
    setExpandedImages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(imageId)) {
        newSet.delete(imageId);
      } else {
        newSet.add(imageId);
      }
      return newSet;
    });
  }, []);

  const calculateTextareaHeight = useCallback((text: string, isExpanded: boolean) => {
    if (!text) return '120px';
    
    const lineHeight = 20;
    const padding = 24;
    const lines = text.split('\n').length;
    const wordsPerLine = 80;
    const estimatedLines = Math.max(lines, Math.ceil(text.length / wordsPerLine));
    
    if (isExpanded) {
      const expandedHeight = Math.min(Math.max(estimatedLines * lineHeight + padding, 250), 500);
      return `${expandedHeight}px`;
    } else {
      return '120px';
    }
  }, []);

  const extractText = async (imageId?: string) => {
    const imagesToProcess = imageId ? images.filter(img => img.id === imageId) : images.filter(img => !img.text && !img.isProcessing);
    
    if (imagesToProcess.length === 0) return;

    // Set batch processing state if processing multiple images
    if (imagesToProcess.length > 1) {
      setBatchProcessing(true);
    }

    // Update processing state
    setImages(prev => prev.map(img => 
      imagesToProcess.some(processImg => processImg.id === img.id) 
        ? { ...img, isProcessing: true, text: '' }
        : img
    ));

    for (let i = 0; i < imagesToProcess.length; i++) {
      const image = imagesToProcess[i];
      setProgress((i / imagesToProcess.length) * 100);

      try {
        const resultText = await extractTextFromImage(image.file, (imgProgress) => {
          const totalProgress = ((i + imgProgress / 100) / imagesToProcess.length) * 100;
          setProgress(Math.round(totalProgress));
        }, preserveFormatting);

        setImages(prev => prev.map(img => 
          img.id === image.id 
            ? { ...img, text: resultText, isProcessing: false }
            : img
        ));

        toast({
          title: "Text extracted successfully",
          description: `${resultText.length} characters extracted from ${image.file.name}`,
          variant: "default"
        });

      } catch (error) {
        console.error('OCR Error:', error);
        
        const errorText = `Text extraction failed for ${image.file.name}. Try using a clearer image with better contrast.`;
        
        setImages(prev => prev.map(img => 
          img.id === image.id 
            ? { ...img, text: errorText, isProcessing: false }
            : img
        ));
        
        toast({
          title: "Extraction failed",
          description: `Failed to process ${image.file.name}`,
          variant: "destructive"
        });
      }
    }

    setProgress(100);
    setBatchProcessing(false);
    setTimeout(() => setProgress(0), 2000);
  };

  const MAX_IMAGES = 10;

  const addImage = (file: File) => {
    // Check max limit
    if (images.length >= MAX_IMAGES) {
      toast({
        title: "Maximum limit reached",
        description: `You can only upload up to ${MAX_IMAGES} images at a time`,
        variant: "destructive"
      });
      return;
    }

    console.log('Adding image:', file.name, 'Size:', file.size, 'Type:', file.type);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 10MB",
        variant: "destructive"
      });
      return;
    }

    try {
      const url = URL.createObjectURL(file);
      const newImage: ImageFile = {
        id: `image-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        url,
        text: '',
        isProcessing: false,
        uploadTime: Date.now()
      };
      
      setImages(prev => [...prev, newImage]);
      setProgress(0);
      
      toast({
        title: "Image uploaded",
        description: `${file.name} ready for extraction`,
        variant: "default"
      });
      
      console.log('Image uploaded successfully:', file.name);
      
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  const addMultipleImages = (files: File[]) => {
    console.log('Adding multiple images:', files.length);
    
    // Check max limit
    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      toast({
        title: "Maximum limit reached",
        description: `You can only upload up to ${MAX_IMAGES} images at a time`,
        variant: "destructive"
      });
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    if (filesToProcess.length < files.length) {
      toast({
        title: "Some images skipped",
        description: `Only ${remainingSlots} more image(s) can be added (max ${MAX_IMAGES})`,
        variant: "default"
      });
    }
    
    const validFiles: File[] = [];
    
    for (const file of filesToProcess) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: `${file.name} is not an image`,
          variant: "destructive"
        });
        continue;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: `${file.name} is larger than 10MB`,
          variant: "destructive"
        });
        continue;
      }
      
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    try {
      const newImages: ImageFile[] = validFiles.map((file, index) => ({
        id: `image-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        url: URL.createObjectURL(file),
        text: '',
        isProcessing: false,
        uploadTime: Date.now() + index
      }));
      
      setImages(prev => [...prev, ...newImages]);
      setProgress(0);
      
      toast({
        title: "Images uploaded",
        description: `${validFiles.length} images ready for extraction`,
        variant: "default"
      });
      
      console.log('Multiple images uploaded successfully:', validFiles.length);
      
    } catch (error) {
      console.error('Error uploading images:', error);
      toast({
        title: "Upload failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  // Fix Urdu/Arabic OCR spacing - removes character gaps while keeping words intact
  const fixRTLSpacing = useCallback((text: string): string => {
    // Arabic/Urdu character ranges
    const arabicRange = '\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF';
    
    // Remove spaces between Arabic/Urdu characters (OCR artifacts)
    // This regex finds: Arabic char + space(s) + Arabic char and removes the space
    const spaceBetweenChars = new RegExp(`([${arabicRange}])\\s+([${arabicRange}])`, 'g');
    
    let result = text;
    // Apply multiple times to catch cascading spaces
    let prev = '';
    while (prev !== result) {
      prev = result;
      result = result.replace(spaceBetweenChars, '$1$2');
    }
    
    return result;
  }, []);

  const copyToClipboard = useCallback(async (text: string) => {
    if (!text) return;

    try {
      // Apply Urdu/Arabic spacing fix if enabled
      let processedText = fixUrduArabicSpacing ? fixRTLSpacing(text) : text;

      // Normalize text for consistent paste across apps (mobile-friendly)
      const normalizedText = processedText
        .replace(/\r\n?/g, "\n")
        .replace(/[\u2028\u2029\u0085]/g, "\n")
        .replace(/\u00A0/g, " ") // NBSP -> normal space
        .replace(/\u200B/g, "") // remove zero-width space (often causes odd gaps)
        .split("\n")
        .map((line) => line.replace(/[ \t]+$/g, "")) // remove trailing spaces per line
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .replace(/[ \t]+\n/g, "\n");

      const escapeHtml = (s: string) =>
        s
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\"/g, "&quot;")
          .replace(/'/g, "&#039;");

      // Provide HTML + plain text to preserve whitespace/line breaks in rich-text destinations
      const html = `<pre dir="auto" style="margin:0;white-space:pre-wrap;unicode-bidi:plaintext;font:inherit;">${escapeHtml(normalizedText)}</pre>`;

      const canWriteRich =
        typeof window !== "undefined" &&
        !!navigator.clipboard &&
        "write" in navigator.clipboard &&
        "ClipboardItem" in window;

      if (canWriteRich) {
        const ClipboardItemCtor = (window as any).ClipboardItem;
        await (navigator.clipboard as any).write([
          new ClipboardItemCtor({
            "text/plain": new Blob([normalizedText], { type: "text/plain" }),
            "text/html": new Blob([html], { type: "text/html" }),
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(normalizedText);
      }

      setShowCopyTooltip(true);
      setTimeout(() => setShowCopyTooltip(false), 2000);
      toast({
        title: "Copied to clipboard",
        variant: "default",
      });
    } catch (error) {
      console.error('Copy failed:', error);
      toast({
        title: "Copy failed",
        variant: "destructive",
      });
    }
  }, [toast, fixUrduArabicSpacing, fixRTLSpacing]);

  const downloadText = useCallback((text: string, filename?: string) => {
    if (text) {
      try {
        // Apply Urdu/Arabic spacing fix if enabled
        const processedText = fixUrduArabicSpacing ? fixRTLSpacing(text) : text;
        
        const blob = new Blob([processedText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || `extracted-text-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Download started",
          variant: "default"
        });
      } catch (error) {
        console.error('Download failed:', error);
        toast({
          title: "Download failed",
          variant: "destructive"
        });
      }
    }
  }, [toast, fixUrduArabicSpacing, fixRTLSpacing]);

  const removeImage = useCallback((imageId: string) => {
    setImages(prev => {
      const imageToRemove = prev.find(img => img.id === imageId);
      if (imageToRemove?.url) {
        URL.revokeObjectURL(imageToRemove.url);
      }
      return prev.filter(img => img.id !== imageId);
    });
  }, []);

  const startOver = useCallback(() => {
    setImages(prev => {
      prev.forEach(img => {
        if (img.url) {
          URL.revokeObjectURL(img.url);
        }
      });
      return [];
    });
    setProgress(0);
    setBatchProcessing(false);
    setExpandedImages(new Set());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCropModal = useCallback((image: ImageFile) => {
    setCurrentImageForCrop(image);
    setCropModalOpen(true);
    setBatchCropMode(false);
    setCurrentCropIndex(0);
  }, []);

  const startBatchCrop = useCallback(() => {
    const unprocessedImages = images.filter(img => !img.text && !img.isProcessing);
    if (unprocessedImages.length === 0) return;
    
    setBatchCropMode(true);
    setCurrentCropIndex(0);
    setCurrentImageForCrop(unprocessedImages[0]);
    setCropModalOpen(true);
  }, [images]);

  const closeCropModal = useCallback(() => {
    setCropModalOpen(false);
    setCurrentImageForCrop(null);
    setBatchCropMode(false);
    setCurrentCropIndex(0);
  }, []);

  const handleCropComplete = useCallback((croppedFile: File) => {
    if (!currentImageForCrop) return;
    
    if (currentImageForCrop.url) {
      URL.revokeObjectURL(currentImageForCrop.url);
    }
    
    const croppedUrl = URL.createObjectURL(croppedFile);
    setImages(prev => prev.map(img => 
      img.id === currentImageForCrop.id 
        ? { ...img, file: croppedFile, url: croppedUrl, text: '', uploadTime: Date.now() }
        : img
    ));

    // If in batch mode, move to next image
    if (batchCropMode) {
      const unprocessedImages = images.filter(img => !img.text && !img.isProcessing);
      const nextIndex = currentCropIndex + 1;
      
      if (nextIndex < unprocessedImages.length) {
        setCurrentCropIndex(nextIndex);
        setCurrentImageForCrop(unprocessedImages[nextIndex]);
        toast({
          title: "Next image",
          description: `Cropping ${nextIndex + 1} of ${unprocessedImages.length}`,
        });
      } else {
        closeCropModal();
        toast({
          title: "Batch crop complete",
          description: `Cropped ${unprocessedImages.length} images`,
        });
      }
    }
  }, [currentImageForCrop, batchCropMode, images, currentCropIndex, closeCropModal, toast]);

  const handleTextChange = useCallback((imageId: string, text: string) => {
    setImages(prev => prev.map(img => 
      img.id === imageId ? { ...img, text } : img
    ));
  }, []);

  // Modified auto-scroll to scroll to convert button area
  useEffect(() => {
    if (images.length > 0 && convertButtonRef.current) {
      setTimeout(() => {
        convertButtonRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 300);
    }
  }, [images.length]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      images.forEach(img => {
        if (img.url) {
          URL.revokeObjectURL(img.url);
        }
      });
    };
  }, []);

  // Memoize computed values to prevent re-renders
  const hasProcessingImages = useMemo(() => images.some(img => img.isProcessing), [images]);
  const hasUnprocessedImages = useMemo(() => images.some(img => !img.text && !img.isProcessing), [images]);
  const hasProcessedImages = useMemo(() => images.some(img => img.text && !img.isProcessing), [images]);
  const allImagesProcessed = useMemo(() => images.length > 0 && images.every(img => img.text && !img.isProcessing), [images]);

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Image Upload Section - Show only when no images are being processed or processed */}
        {!hasProcessingImages && !hasProcessedImages && (
          images.length === 0 ? (
            <ImageUpload 
              onImageSelect={addImage}
              onMultipleImagesSelect={addMultipleImages}
              ocrMode={ocrMode}
              onOcrModeChange={setOcrMode}
              preserveFormatting={preserveFormatting}
              onPreserveFormattingChange={setPreserveFormatting}
            />
          ) : (
            <ImageUpload 
              onImageSelect={addImage}
              onMultipleImagesSelect={addMultipleImages}
              isMinimal={true}
              ocrMode={ocrMode}
              onOcrModeChange={setOcrMode}
              preserveFormatting={preserveFormatting}
              onPreserveFormattingChange={setPreserveFormatting}
            />
          )
        )}


        {/* Uploaded Images - Show below upload box */}
        {images.length > 0 && (
          <div className="space-y-4">
            {/* Batch View for Multiple Images */}
            {images.length > 1 && (
              <Card className="p-4">
                <div className="space-y-4">
                  {/* Result header with Start Over and Download All buttons */}
                  {hasProcessedImages && (
                    <div className="flex flex-col gap-3 mb-6">
                      <div className="flex justify-between items-center">
                        <span className="text-base font-medium text-foreground">
                          Result ({images.filter(img => img.text).length})
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={startOver}
                            variant="outline"
                            size="sm"
                            disabled={hasProcessingImages}
                            className="bg-[#F6F8FC] hover:bg-[#E8ECF4]"
                          >
                            <RotateCcw className="h-4 w-4 mr-2" />
                            <span className="hidden md:inline">Start Over</span>
                          </Button>
                          <Button
                            onClick={() => {
                              const allText = images.map((img, index) => 
                                `=== Image ${index + 1}: ${img.file.name} ===\n${img.text}\n\n`
                              ).join('');
                              downloadText(allText, 'batch-extracted-text.txt');
                            }}
                            className="bg-black hover:bg-gray-800 text-white"
                            size="sm"
                            disabled={!allImagesProcessed}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            <span>Download All</span>
                            <span className="ml-2 bg-white/20 text-white px-2 py-0.5 rounded text-xs">
                              {images.filter(img => img.text).length}
                            </span>
                          </Button>
                        </div>
                      </div>
                      {/* Urdu/Arabic Spacing Fix Toggle */}
                      <div className="flex items-center justify-end gap-2">
                        <Languages className="h-4 w-4 text-muted-foreground" />
                        <Label htmlFor="fix-urdu-spacing" className="text-sm text-muted-foreground cursor-pointer">
                          Fix Urdu/Arabic Spacing
                        </Label>
                        <Switch
                          id="fix-urdu-spacing"
                          checked={fixUrduArabicSpacing}
                          onCheckedChange={setFixUrduArabicSpacing}
                        />
                      </div>
                    </div>
                  )}



                  {/* Start Over button during processing - for bulk */}
                  {hasProcessingImages && !hasProcessedImages && (
                    <div className="flex justify-start mb-4">
                      <Button
                        onClick={startOver}
                        variant="outline"
                        size="sm"
                        className="bg-[#F6F8FC] hover:bg-[#E8ECF4]"
                      >
                        Start Over
                      </Button>
                    </div>
                  )}

                  {/* Images with Output Boxes - Only show if not all processed */}
                  {!allImagesProcessed && (
                    <div className="space-y-4">
                      {images.filter(img => !img.text).map((image) => (
                        <div key={image.id} className="space-y-3">
                          {/* Image Row */}
                          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                            <div className="flex items-center space-x-3">
                              <div className="relative border rounded overflow-hidden flex-shrink-0">
                                <img 
                                  src={image.url} 
                                  alt="Uploaded"
                                  className="w-10 h-10 object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2">
                                  <FileImage className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                                  <span className="text-sm font-medium truncate lg:hidden">
                                                    {image.file.name.length > 10 ? image.file.name.substring(0, 7) + '...' + (image.file.name.lastIndexOf('.') > 0 ? image.file.name.slice(image.file.name.lastIndexOf('.')) : '').substring(0, 4) : image.file.name}
                                                  </span>
                                                  <span className="text-sm font-medium truncate hidden lg:inline">{image.file.name}</span>
                                  {image.text && !image.isProcessing && (
                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                      Completed
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {(image.file.size / (1024 * 1024)).toFixed(2)} MB
                                </div>
                              </div>
                            </div>
                            <div className="flex space-x-2 flex-shrink-0">
                              {image.isProcessing ? (
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-muted-foreground">Processing</span>
                                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                </div>
                              ) : (
                                <>
                                  {!image.text && (
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => openCropModal(image)}
                                    >
                                      <Crop className="h-4 w-4" />
                                    </Button>
                                  )}
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => removeImage(image.id)}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Output Boxes - Show processed images */}
                  {hasProcessedImages && (
                    <div className="space-y-4">
                      {images.filter(img => img.text).map((image) => (
                        <Card key={image.id} className="p-4 max-w-5xl mx-auto">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="relative border rounded overflow-hidden flex-shrink-0">
                                  <img 
                                    src={image.url} 
                                    alt="Uploaded"
                                    className="w-8 h-8 object-cover"
                                  />
                                </div>
                                <span className="text-sm font-medium text-muted-foreground lg:hidden">
                                  {image.file.name.length > 10 ? image.file.name.substring(0, 7) + '...' + (image.file.name.lastIndexOf('.') > 0 ? image.file.name.slice(image.file.name.lastIndexOf('.')) : '').substring(0, 4) : image.file.name}
                                </span>
                                <span className="text-sm font-medium text-muted-foreground hidden lg:inline">
                                  {image.file.name}
                                </span>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-9 w-9"
                                  onClick={() => copyToClipboard(image.text)}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-9 w-9"
                                  onClick={() => downloadText(image.text, `${image.file.name}-text.txt`)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-9 w-9"
                                  onClick={() => toggleExpanded(image.id)}
                                >
                                  {expandedImages.has(image.id) ? (
                                    <Shrink className="h-4 w-4" />
                                  ) : (
                                    <Expand className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </div>
                            <Textarea
                              value={image.text}
                              onChange={(e) => handleTextChange(image.id, e.target.value)}
                              style={{ height: calculateTextareaHeight(image.text, expandedImages.has(image.id)) }}
                              className="font-mono text-sm transition-all duration-300 resize-none mx-4 md:mx-0"
                              placeholder="Extracted text will appear here..."
                            />
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Batch Control Buttons - Show both Convert and Clear All when not processed and not processing */}
                  {!hasProcessedImages && !hasProcessingImages && (
                    <div ref={convertButtonRef} className="flex items-center justify-between pt-4">
                      <Button
                        onClick={startOver}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                      >
                        Clear All
                      </Button>
                      <Button
                        onClick={() => extractText()}
                        disabled={hasProcessingImages || !hasUnprocessedImages}
                        className="bg-black hover:bg-gray-800 text-white"
                        size="sm"
                      >
                        {hasProcessingImages ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Converting...
                          </>
                        ) : (
                          'Convert'
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Single Image View */}
            {images.length === 1 && (
              <div className="space-y-6" ref={convertButtonRef}>
                {images.map((image) => (
                  <ImageDisplay
                    key={image.id}
                    image={image}
                    progress={progress}
                    showCopyTooltip={showCopyTooltip}
                    onExtractText={() => extractText(image.id)}
                    onCopyText={copyToClipboard}
                    onDownloadText={(text) => downloadText(text, `${image.file.name}-text.txt`)}
                    onRemove={() => removeImage(image.id)}
                    onOpenCrop={() => openCropModal(image)}
                    onTextChange={(text) => handleTextChange(image.id, text)}
                    onStartOver={startOver}
                    isSingleImage={true}
                    fixUrduArabicSpacing={fixUrduArabicSpacing}
                    onFixUrduArabicSpacingChange={setFixUrduArabicSpacing}
                  />
                ))}
              </div>
            )}

            {hasProcessedImages && (
              <ReviewSection className="mt-6" />
            )}
          </div>
        )}

        {/* Crop Modal */}
        <CropModal 
          isOpen={cropModalOpen}
          onClose={closeCropModal}
          image={currentImageForCrop}
          onCropComplete={handleCropComplete}
        />
        
        {batchCropMode && currentImageForCrop && (
          <div className="fixed bottom-4 right-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg z-50">
            Cropping {currentCropIndex + 1} of {images.filter(img => !img.text && !img.isProcessing).length}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
};

export default ImageToTextExtractor;
