import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import ReviewSection from '@/components/ReviewSection';
import ImageUpload from '@/components/ImageUpload';
import ImageDisplay from '@/components/ImageDisplay';
import CropModal from '@/components/CropModal';
import BatchControls from '@/components/BatchControls';
import { extractTextFromImage } from '@/utils/ocrExtraction';
import { normalizeTextForClipboard } from '@/utils/clipboardText';
import { ImageFile } from '@/types/ImageTypes';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Loader2, FileImage, Crop, Trash2, Copy, Download, Expand, Shrink, RotateCcw, PenTool, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';
import { useBulkAccess } from '@/hooks/useBulkAccess';
import { useAuth } from '@/hooks/useAuth';
import LimitExceedModal from '@/components/LimitExceedModal';
import AuthModal from '@/components/AuthModal';
import { toast as sonnerToast } from 'sonner';

interface ImageToTextExtractorProps {
  onActivityChange?: (active: boolean) => void;
}

const ImageToTextExtractor: React.FC<ImageToTextExtractorProps> = ({ onActivityChange }) => {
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
  // Typed screenshots/documents should use fast OCR by default; handwriting can still be enabled manually.
  const [handwritingMode, setHandwritingMode] = useState(false);
  // User-selectable speed/accuracy trade-off; balanced is the safe default that never drops characters.
  const [speedMode, setSpeedMode] = useState<'fast' | 'balanced' | 'precision'>('balanced');
  const [currentProcessingIndex, setCurrentProcessingIndex] = useState(0);
  const [totalToProcess, setTotalToProcess] = useState(0);
  const convertButtonRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { freeImageLimit } = useBulkAccess();
  const { user } = useAuth();
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [limitAuthOpen, setLimitAuthOpen] = useState(false);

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

  const getDisplayedText = useCallback((text: string) => {
    if (!text) return '';

    const baseText = !preserveFormatting
      ? normalizeTextForClipboard(text, { preserveFormatting: false })
      : text.replace(/\r\n?/g, '\n');

    return baseText
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''))
      .join('\n')
      .trimEnd();
  }, [preserveFormatting]);

  const calculateTextareaHeight = useCallback((text: string, isExpanded: boolean) => {
    const displayedText = getDisplayedText(text);
    if (!displayedText) return '40px';

    const lineCount = displayedText.split('\n').length;
    const charsPerLine = isMobile ? 40 : 80;
    const estimatedLines = Math.max(lineCount, Math.ceil(displayedText.length / charsPerLine));
    const lineHeight = isMobile ? 22 : 24;
    const padding = 16;
    const calculatedHeight = estimatedLines * lineHeight + padding;

    if (isExpanded) {
      return `${Math.min(Math.max(calculatedHeight, 40), 500)}px`;
    }

    return `${Math.max(Math.min(calculatedHeight, 160), 40)}px`;
  }, [getDisplayedText, isMobile]);

  // Hide hero description when any image is processing or has been processed
  const isAnyProcessingOrProcessed = images.some(img => img.isProcessing || img.text);
  
  useEffect(() => {
    const heroDescription = document.querySelector('.hero-description');
    if (heroDescription) {
      if (isAnyProcessingOrProcessed || images.length > 0) {
        // Force-hide even on desktop breakpoints (overrides responsive display)
        heroDescription.classList.add('!hidden');
      } else {
        // Only remove the forced hide; responsive classes decide visibility
        heroDescription.classList.remove('!hidden');
      }
    }
  }, [isAnyProcessingOrProcessed, images.length]);

  const extractText = async (imageId?: string) => {
    const imagesToProcess = imageId ? images.filter(img => img.id === imageId) : images.filter(img => !img.text && !img.isProcessing);
    
    if (imagesToProcess.length === 0) return;

    // Auto-scroll to top so processing area is visible
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Set batch processing state if processing multiple images
    if (imagesToProcess.length > 1) {
      setBatchProcessing(true);
      setTotalToProcess(imagesToProcess.length);
      setCurrentProcessingIndex(0);
    }

    // Update processing state
    setImages(prev => prev.map(img => 
      imagesToProcess.some(processImg => processImg.id === img.id) 
        ? {
            ...img,
            isProcessing: true,
            text: '',
            rawText: '',
            ultraVerifiedText: '',
            hadUltraVerify: false,
            correctionsApplied: false,
          }
        : img
    ));

    for (let i = 0; i < imagesToProcess.length; i++) {
      const image = imagesToProcess[i];
      setCurrentProcessingIndex(i + 1);
      setProgress((i / imagesToProcess.length) * 100);

      try {
        const ocrResult = await extractTextFromImage(image.file, (imgProgress) => {
          const totalProgress = ((i + imgProgress / 100) / imagesToProcess.length) * 100;
          setProgress(Math.round(totalProgress));
        }, true, handwritingMode, ocrMode === 'formatted', speedMode);

        setImages(prev => prev.map(img => 
          img.id === image.id 
            ? {
                ...img,
                text: ocrResult.text,
                rawText: ocrResult.rawText,
                ultraVerifiedText: ocrResult.verifiedText,
                hadUltraVerify: ocrResult.hadUltraVerify,
                correctionsApplied: ocrResult.correctionsApplied,
                isProcessing: false,
              }
            : img
        ));

        toast({
          title: "Text extracted successfully",
          description: `${ocrResult.text.length} characters extracted from ${image.file.name}`,
          variant: "default"
        });

      } catch (error) {
        console.error('OCR Error:', error);
        
        const errorText = `Text extraction failed for ${image.file.name}. Try using a clearer image with better contrast.`;
        
        setImages(prev => prev.map(img => 
          img.id === image.id 
            ? {
                ...img,
                text: errorText,
                rawText: '',
                ultraVerifiedText: '',
                hadUltraVerify: false,
                correctionsApplied: false,
                isProcessing: false,
              }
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
    setCurrentProcessingIndex(0);
    setTotalToProcess(0);
    setTimeout(() => setProgress(0), 2000);
  };

  const HARD_MAX_IMAGES = 10;
  // Free plan cap comes from the admin panel; premium/disabled = hard cap only.
  const MAX_IMAGES = Math.min(HARD_MAX_IMAGES, freeImageLimit ?? HARD_MAX_IMAGES);
  const isFreeCapped = freeImageLimit !== null && freeImageLimit <= HARD_MAX_IMAGES;

  const addImage = (file: File) => {
    // Check max limit
    if (images.length >= MAX_IMAGES) {
      if (isFreeCapped) {
        setLimitModalOpen(true);
        return;
      }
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
      if (isFreeCapped) {
        setLimitModalOpen(true);
        return;
      }
      toast({
        title: "Maximum limit reached",
        description: `You can only upload up to ${MAX_IMAGES} images at a time`,
        variant: "destructive"
      });
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    if (filesToProcess.length < files.length) {
      if (isFreeCapped) {
        setLimitModalOpen(true);
      } else {
        toast({
          title: "Some images skipped",
          description: `Only ${remainingSlots} more image(s) can be added (max ${MAX_IMAGES})`,
          variant: "default"
        });
      }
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

  const copyToClipboard = useCallback(async (text: string) => {
    if (!text) return;

    try {
      // WhatsApp/mobile paste fix (especially for Urdu/Arabic):
      // 1) normalize weird spaces/zero-width chars
      // 2) avoid HTML clipboard payloads (some apps add extra line gaps)
      // 3) for RTL paragraph text, join hard-wrapped lines into paragraphs when needed
      const normalizedText = normalizeTextForClipboard(text, { preserveFormatting });

      await navigator.clipboard.writeText(normalizedText);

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
  }, [toast, preserveFormatting]);

  const downloadText = useCallback((text: string, filename?: string) => {
    if (text) {
      try {
        const blob = new Blob([text], { type: 'text/plain' });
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
  }, [toast]);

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
    setCurrentProcessingIndex(0);
    setTotalToProcess(0);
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
      <div id="image-to-text-tool" className="max-w-4xl mx-auto space-y-6">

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
              handwritingMode={handwritingMode}
              onHandwritingModeChange={setHandwritingMode}
              speedMode={speedMode}
              onSpeedModeChange={setSpeedMode}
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
              handwritingMode={handwritingMode}
              onHandwritingModeChange={setHandwritingMode}
              speedMode={speedMode}
              onSpeedModeChange={setSpeedMode}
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
                    <div className="flex flex-col gap-4 mb-6">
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
                            className="bg-black hover:bg-gray-800 text-white hover:text-white border-black hidden md:flex"
                          >
                            <RotateCcw className="h-4 w-4 mr-2" />
                            <span>Start Over</span>
                          </Button>
                          <Button
                            onClick={startOver}
                            variant="outline"
                            size="sm"
                            disabled={hasProcessingImages}
                            className="bg-black hover:bg-gray-800 text-white hover:text-white border-black md:hidden"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <Button
                            onClick={async () => {
                              const JSZip = (await import('jszip')).default;
                              const zip = new JSZip();
                              const usedNames = new Set<string>();
                              images.forEach((img, index) => {
                                if (!img.text) return;
                                const base = (img.file.name || `image-${index + 1}`).replace(/\.[^/.]+$/, '');
                                let name = `${base}.txt`;
                                let i = 1;
                                while (usedNames.has(name)) {
                                  name = `${base} (${i++}).txt`;
                                }
                                usedNames.add(name);
                                zip.file(name, img.text);
                              });
                              const blob = await zip.generateAsync({ type: 'blob' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = 'extracted-text.zip';
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            }}
                            className="bg-black hover:bg-gray-800 text-white border border-border"
                            size="sm"
                            disabled={!allImagesProcessed}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            <span>Download All</span>
                            <span className="ml-2 bg-white/20 text-white px-2 py-0.5 rounded text-xs">
                              {images.filter(img => img.text).length}
                            </span>
                          </Button>
                          <Button
                            onClick={async () => {
                              const JSZip = (await import('jszip')).default;
                              const zip = new JSZip();
                              const combined = images
                                .filter((img) => img.text)
                                .map((img, index) => {
                                  const name = img.file.name || `image-${index + 1}`;
                                  return `===== ${name} =====\n${img.text}`;
                                })
                                .join('\n\n');
                              zip.file('all-extracted-text.txt', combined);
                              const blob = await zip.generateAsync({ type: 'blob' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = 'all-extracted-text.zip';
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            }}
                            variant="outline"
                            size="sm"
                            disabled={!allImagesProcessed}
                            className="border-border"
                          >
                            <Download className="h-4 w-4 md:mr-2" />
                            <span className="hidden md:inline">Single TXT (ZIP)</span>
                          </Button>
                        </div>
                      </div>
                  {/* Smart Formatting Toggle Button */}
                      <div className="py-1">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setPreserveFormatting(!preserveFormatting)}
                          className={`h-7 md:h-8 text-xs md:text-sm font-medium transition-all rounded-md gap-0 md:gap-1 border ${!preserveFormatting ? 'bg-green-500 dark:bg-green-600 text-white hover:bg-green-600 dark:hover:bg-green-700 hover:text-white border-green-500 px-2 md:px-3' : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30 px-2 md:px-3'}`}
                        >
                          <span>✎</span>
                          Smart Formatting
                        </Button>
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
                        className="bg-black hover:bg-gray-800 text-white hover:text-white border-black"
                      >
                        <span className="hidden md:inline">Start Over</span>
                        <RotateCcw className="h-4 w-4 md:hidden" />
                      </Button>
                    </div>
                  )}

                  {/* Images with Output Boxes - Only show if not all processed */}
                  {!allImagesProcessed && (
                    <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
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
                                <div className="flex items-center space-x-2">
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button className="text-muted-foreground hover:text-foreground transition-colors">
                                        <Info className="h-4 w-4" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top" className="bg-gray-900 text-white border-gray-900 max-w-[260px] px-4 py-3 rounded-lg">
                                      <div className="flex flex-col gap-1">
                                        <span className="flex items-center gap-1.5 font-semibold text-sm">💡 Quick Tip:</span>
                                        <span className="text-xs text-gray-200 leading-relaxed">For best results, crop the image and ensure the text is clearly visible.</span>
                                      </div>
                                    </TooltipContent>
                                  </Tooltip>
                                  {!image.text && (
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => openCropModal(image)}
                                      className="h-8 px-2 sm:px-3 gap-1.5"
                                    >
                                      <Crop className="h-4 w-4" />
                                      <span className="text-sm hidden sm:inline">Crop</span>
                                    </Button>
                                  )}
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => removeImage(image.id)}
                                    className="h-8 px-2 sm:px-3 gap-1.5"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    <span className="text-sm hidden sm:inline">Delete</span>
                                  </Button>
                                </div>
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
                                  size="sm"
                                  className="h-9"
                                  onClick={() => copyToClipboard(image.text)}
                                >
                                  <Copy className="h-4 w-4 mr-2" />
                                  Copy
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-9"
                                  onClick={() => downloadText(image.text, `${image.file.name}-text.txt`)}
                                >
                                  <Download className="h-4 w-4 mr-2" />
                                  Download
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-9"
                                  onClick={() => toggleExpanded(image.id)}
                                >
                                  {expandedImages.has(image.id) ? (
                                    <>
                                      <Shrink className="h-4 w-4 mr-2" />
                                      Collapse
                                    </>
                                  ) : (
                                    <>
                                      <Expand className="h-4 w-4 mr-2" />
                                      Expand
                                    </>
                                  )}
                                </Button>
                              </div>
                            </div>
                            <Textarea
                              value={getDisplayedText(image.text)}
                              onChange={(e) => handleTextChange(image.id, e.target.value)}
                              style={{ height: calculateTextareaHeight(image.text, expandedImages.has(image.id)), minHeight: 0 }}
                              className="font-mono text-sm transition-all duration-300 resize-none mx-4 md:mx-0 shadow-none"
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
                        size="sm"
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        Clear All
                      </Button>

                      <Button
                        onClick={() => extractText()}
                        disabled={hasProcessingImages || !hasUnprocessedImages}
                        className="bg-black hover:bg-gray-800 text-white disabled:opacity-50 disabled:cursor-not-allowed h-10 border border-border"
                        size="sm"
                      >
                        Convert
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
                    preserveFormatting={preserveFormatting}
                    onPreserveFormattingChange={setPreserveFormatting}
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

        <LimitExceedModal
          open={limitModalOpen}
          onOpenChange={setLimitModalOpen}
          limit={freeImageLimit ?? MAX_IMAGES}
          onSubscribe={() => {
            setLimitModalOpen(false);
            if (user) {
              sonnerToast.success('You are signed in. Checkout is coming soon.');
              return;
            }
            setLimitAuthOpen(true);
          }}
        />
        <AuthModal
          open={limitAuthOpen}
          onOpenChange={setLimitAuthOpen}
          onSuccess={() => sonnerToast.success('Signed in — checkout is coming soon.')}
        />
      </div>
    </TooltipProvider>
  );
};

export default ImageToTextExtractor;
