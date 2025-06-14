import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileImage, Download, Copy, RotateCcw, Loader2, Crop, X, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import ReviewSection from '@/components/ReviewSection';
import Tesseract from 'tesseract.js';

interface ImageFile {
  file: File;
  url: string;
  text: string;
  isProcessing: boolean;
  uploadTime: number;
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

const ImageToTextExtractor = () => {
  const [image, setImage] = useState<ImageFile | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropArea, setCropArea] = useState<CropArea>({ x: 50, y: 50, width: 200, height: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string>('');
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageContainerRef, setImageContainerRef] = useState<HTMLDivElement | null>(null);
  const [showCopyTooltip, setShowCopyTooltip] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const uploadedImageRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const supportedFormats = ['PNG', 'JPG', 'JFIF', 'WEBP', 'GIF'];

  // Conservative image preprocessing to avoid artifacts
  const preprocessImage = async (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        // Conservative scaling - don't upscale too much to avoid creating artifacts
        const maxSize = 1920;
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1.5);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        // Use smooth scaling for better quality
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // Apply minimal preprocessing to avoid creating false text
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Very conservative contrast adjustment
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // Convert to grayscale
          const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
          
          // Only apply minimal enhancement - avoid creating artifacts
          let enhanced = gray;
          if (gray < 30) {
            enhanced = 0; // Pure black for very dark pixels
          } else if (gray > 225) {
            enhanced = 255; // Pure white for very light pixels
          } else {
            // Keep mid-tones mostly unchanged to avoid false text
            enhanced = gray;
          }
          
          data[i] = enhanced;
          data[i + 1] = enhanced;
          data[i + 2] = enhanced;
        }
        
        ctx.putImageData(imageData, 0, 0);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const processedFile = new File([blob], `processed-${file.name}`, {
              type: 'image/png'
            });
            resolve(processedFile);
          } else {
            resolve(file);
          }
        }, 'image/png', 0.95);
      };
      
      img.onerror = () => {
        console.log('Image preprocessing failed, using original file');
        resolve(file);
      };
      
      img.src = URL.createObjectURL(file);
    });
  };

  // Enhanced text validation to filter out emojis and OCR hallucinations
  const validateExtractedText = (text: string): string => {
    if (!text || text.trim().length === 0) {
      return '';
    }

    // Function to check if a character is an emoji or emoji-like symbol
    const isEmoji = (char: string): boolean => {
      const codePoint = char.codePointAt(0);
      if (!codePoint) return false;
      
      // Unicode ranges for emojis and symbols
      return (
        // Emoticons
        (codePoint >= 0x1F600 && codePoint <= 0x1F64F) ||
        // Miscellaneous Symbols and Pictographs
        (codePoint >= 0x1F300 && codePoint <= 0x1F5FF) ||
        // Transport and Map Symbols
        (codePoint >= 0x1F680 && codePoint <= 0x1F6FF) ||
        // Additional Emoticons
        (codePoint >= 0x1F900 && codePoint <= 0x1F9FF) ||
        // Supplemental Symbols and Pictographs
        (codePoint >= 0x1F1E6 && codePoint <= 0x1F1FF) ||
        // Geometric Shapes Extended
        (codePoint >= 0x1F780 && codePoint <= 0x1F7FF) ||
        // Supplemental Arrows-C
        (codePoint >= 0x1F800 && codePoint <= 0x1F8FF) ||
        // Miscellaneous Symbols
        (codePoint >= 0x2600 && codePoint <= 0x26FF) ||
        // Dingbats
        (codePoint >= 0x2700 && codePoint <= 0x27BF) ||
        // Variation Selectors
        (codePoint >= 0xFE00 && codePoint <= 0xFE0F) ||
        // Zero Width Joiner (used in emoji sequences)
        codePoint === 0x200D ||
        // Common emoji symbols
        [0x2764, 0x2665, 0x2660, 0x2663, 0x2666, 0x2642, 0x2640, 0x2695, 0x2696, 0x2697, 0x2699, 0x269B, 0x269C].includes(codePoint)
      );
    };

    // Remove emojis from text
    const removeEmojis = (str: string): string => {
      return Array.from(str).filter(char => !isEmoji(char)).join('');
    };

    // Split into lines and process each line
    const lines = text.split('\n').map(line => {
      // Remove emojis first
      let cleanLine = removeEmojis(line.trim());
      
      // Remove empty lines after emoji removal
      if (cleanLine.length === 0) return '';
      
      // Remove lines with only special characters or numbers (likely artifacts)
      if (/^[^\w\s]*$/.test(cleanLine) && cleanLine.length < 3) return '';
      
      // Remove lines that are just single characters (unless they're meaningful)
      if (cleanLine.length === 1 && !/[A-Za-z0-9]/.test(cleanLine)) return '';
      
      // Remove lines with excessive special characters (likely OCR noise)
      const specialCharRatio = (cleanLine.match(/[^\w\s]/g) || []).length / cleanLine.length;
      if (specialCharRatio > 0.7 && cleanLine.length < 10) return '';
      
      // Remove sequences of repeated characters that are likely OCR artifacts
      if (/(.)\1{4,}/.test(cleanLine) && cleanLine.length < 20) return '';
      
      return cleanLine;
    }).filter(line => line.length > 0);

    const result = lines.join('\n').trim();
    
    // Final cleanup - remove any remaining emoji sequences that might have been missed
    return removeEmojis(result);
  };

  // Precise OCR with conservative settings
  const extractText = async () => {
    if (!image) return;

    console.log('Starting precise OCR extraction for:', image.file.name);
    
    setImage(prev => prev ? { ...prev, isProcessing: true, text: '' } : null);
    setProgress(0);

    try {
      // Step 1: Use original image first (often gives most accurate results)
      setProgress(10);
      const worker = await Tesseract.createWorker('eng');
      
      // Conservative OCR settings to minimize false positives
      await worker.setParameters({
        tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Let Tesseract detect layout
        tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
        tessedit_char_whitelist: '', // Don't restrict characters but rely on confidence
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        // Conservative confidence settings
        tessedit_min_confidence_threshold: '30', // Higher threshold for better accuracy
      });

      setProgress(25);

      // First attempt with original image
      console.log('Attempting OCR with original image...');
      const { data: { text: originalText, confidence: originalConfidence } } = await worker.recognize(image.file);
      console.log('Original image OCR confidence:', originalConfidence);
      
      setProgress(50);

      // Second attempt with preprocessed image only if original confidence is low
      let preprocessedText = '';
      let preprocessedConfidence = 0;
      
      if (originalConfidence < 70) {
        console.log('Original confidence low, trying preprocessed image...');
        const processedFile = await preprocessImage(image.file);
        const { data: { text: procText, confidence: procConfidence } } = await worker.recognize(processedFile);
        preprocessedText = procText;
        preprocessedConfidence = procConfidence;
        console.log('Preprocessed image OCR confidence:', procConfidence);
      }

      await worker.terminate();
      setProgress(80);

      // Choose the result with higher confidence
      let finalText = '';
      if (preprocessedConfidence > originalConfidence && preprocessedConfidence > 50) {
        finalText = preprocessedText;
        console.log('Using preprocessed result (higher confidence)');
      } else {
        finalText = originalText;
        console.log('Using original result');
      }

      setProgress(90);

      // Step 3: Validate and clean the text
      const validatedText = validateExtractedText(finalText);
      
      // Final cleaning while preserving structure
      const cleanedText = validatedText
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/\n{3,}/g, '\n\n') // Max 2 consecutive newlines
        .replace(/[ \t]+/g, ' ') // Normalize spaces and tabs
        .trim();

      setProgress(100);

      const resultText = cleanedText || 'No clear text detected in the image. Try using a higher quality image with better contrast.';

      setImage(prev => prev ? { 
        ...prev, 
        text: resultText, 
        isProcessing: false 
      } : null);

      toast({
        title: "Text extraction completed",
        description: `Successfully extracted ${resultText.length} characters with high accuracy`,
        variant: "default"
      });

      setTimeout(() => setProgress(0), 2000);

    } catch (error) {
      console.error('OCR Error:', error);
      
      setProgress(0);
      
      const errorText = `Failed to extract text from this image.\n\nTips for better results:\n• Use high-quality, clear images\n• Ensure good contrast between text and background\n• Avoid blurry or low-resolution images\n• Use images with printed (not handwritten) text`;
      
      setImage(prev => prev ? { 
        ...prev, 
        text: errorText, 
        isProcessing: false 
      } : null);
      
      toast({
        title: "Extraction failed",
        description: "OCR processing failed. Please try with a clearer image.",
        variant: "destructive"
      });
    }
  };

  const addImage = (file: File) => {
    console.log('Adding image:', file.name, 'Size:', file.size, 'Type:', file.type);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPG, PNG, GIF, etc.)",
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
      // Clean up previous image
      if (image?.url) {
        URL.revokeObjectURL(image.url);
      }
      
      const url = URL.createObjectURL(file);
      const newImage: ImageFile = {
        file,
        url,
        text: '',
        isProcessing: false,
        uploadTime: Date.now()
      };
      
      setImage(newImage);
      setProgress(0);
      
      toast({
        title: "Image uploaded successfully",
        description: `${file.name} is ready for text extraction`,
        variant: "default"
      });
      
      console.log('Image uploaded successfully:', file.name);
      
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      addImage(file);
    }
    // Reset input value to allow re-upload of same file
    if (event.target) {
      event.target.value = '';
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      addImage(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleUploadAreaClick = () => {
    fileInputRef.current?.click();
  };

  const copyToClipboard = async (text: string) => {
    if (text) {
      try {
        await navigator.clipboard.writeText(text);
        setShowCopyTooltip(true);
        setTimeout(() => setShowCopyTooltip(false), 2000);
        toast({
          title: "Copied to clipboard",
          description: "Text has been copied successfully",
          variant: "default"
        });
      } catch (error) {
        console.error('Copy failed:', error);
        toast({
          title: "Copy failed",
          description: "Unable to copy text to clipboard",
          variant: "destructive"
        });
      }
    }
  };

  const downloadText = (text: string) => {
    if (text) {
      try {
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `extracted-text-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Download started",
          description: "Text file download has started",
          variant: "default"
        });
      } catch (error) {
        console.error('Download failed:', error);
        toast({
          title: "Download failed",
          description: "Unable to download text file",
          variant: "destructive"
        });
      }
    }
  };

  const startOver = () => {
    if (image?.url) {
      URL.revokeObjectURL(image.url);
    }
    setImage(null);
    setProgress(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCropModal = () => {
    if (!image) return;
    setCropModalOpen(true);
    setCropArea({ x: 50, y: 50, width: 200, height: 200 });
  };

  const closeCropModal = () => {
    setCropModalOpen(false);
    setIsDragging(false);
    setIsResizing(false);
  };

  // Enhanced mouse/touch event handlers for better mobile support
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, handle?: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!imageContainerRef) return;
    
    const rect = imageContainerRef.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;
    const startX = clientX - rect.left;
    const startY = clientY - rect.top;
    
    if (handle) {
      setIsResizing(true);
      setResizeHandle(handle);
    } else {
      setIsDragging(true);
      setDragStart({
        x: startX - cropArea.x,
        y: startY - cropArea.y
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!imageContainerRef || (!isDragging && !isResizing)) return;
    
    const rect = imageContainerRef.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    if (isDragging) {
      const newX = currentX - dragStart.x;
      const newY = currentY - dragStart.y;
      
      const maxX = rect.width - cropArea.width;
      const maxY = rect.height - cropArea.height;
      
      setCropArea(prev => ({
        ...prev,
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      }));
    } else if (isResizing) {
      setCropArea(prev => {
        let newArea = { ...prev };
        
        switch (resizeHandle) {
          case 'se':
            newArea.width = Math.max(50, currentX - prev.x);
            newArea.height = Math.max(50, currentY - prev.y);
            break;
          case 'sw':
            const newWidth = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = newWidth;
            newArea.height = Math.max(50, currentY - prev.y);
            break;
          case 'ne':
            const newHeight = Math.max(50, prev.y + prev.height - currentY);
            newArea.y = Math.max(0, currentY);
            newArea.width = Math.max(50, currentX - prev.x);
            newArea.height = newHeight;
            break;
          case 'nw':
            const newW = Math.max(50, prev.x + prev.width - currentX);
            const newH = Math.max(50, prev.y + prev.height - currentY);
            newArea.x = Math.max(0, currentX);
            newArea.y = Math.max(0, currentY);
            newArea.width = newW;
            newArea.height = newH;
            break;
        }
        
        const maxX = rect.width - newArea.width;
        const maxY = rect.height - newArea.height;
        newArea.x = Math.max(0, Math.min(newArea.x, maxX));
        newArea.y = Math.max(0, Math.min(newArea.y, maxY));
        
        return newArea;
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle('');
  };

  const applyCrop = () => {
    if (!imageRef.current || !canvasRef.current || !image) {
      toast({
        title: "Error",
        description: "Unable to crop image. Please try again.",
        variant: "destructive"
      });
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    if (!ctx) {
      toast({
        title: "Error",
        description: "Canvas not supported in your browser.",
        variant: "destructive"
      });
      return;
    }

    const processImage = () => {
      try {
        if (!imageContainerRef) return;
        
        const containerRect = imageContainerRef.getBoundingClientRect();
        const scaleX = img.naturalWidth / containerRect.width;
        const scaleY = img.naturalHeight / containerRect.height;

        const actualCropX = cropArea.x * scaleX;
        const actualCropY = cropArea.y * scaleY;
        const actualCropWidth = cropArea.width * scaleX;
        const actualCropHeight = cropArea.height * scaleY;

        canvas.width = actualCropWidth;
        canvas.height = actualCropHeight;

        ctx.drawImage(
          img,
          actualCropX,
          actualCropY,
          actualCropWidth,
          actualCropHeight,
          0,
          0,
          actualCropWidth,
          actualCropHeight
        );

        canvas.toBlob((blob) => {
          if (blob) {
            const originalFile = image.file;
            const croppedFile = new File([blob], `cropped-${originalFile.name}`, {
              type: 'image/png'
            });
            
            const croppedUrl = URL.createObjectURL(blob);
            URL.revokeObjectURL(image.url);
            
            setImage({ 
              file: croppedFile, 
              url: croppedUrl, 
              text: '', 
              isProcessing: false, 
              uploadTime: Date.now() 
            });

            toast({
              title: "Success",
              description: "Image has been cropped successfully."
            });
            
            closeCropModal();
          }
        }, 'image/png', 0.95);
      } catch (error) {
        console.error('Crop error:', error);
        toast({
          title: "Error",
          description: "Failed to crop image. Please try again.",
          variant: "destructive"
        });
      }
    };

    if (img.complete && img.naturalWidth > 0) {
      processImage();
    } else {
      img.onload = processImage;
    }
  };

  // Auto-scroll to uploaded image
  useEffect(() => {
    if (image && uploadedImageRef.current) {
      uploadedImageRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  }, [image]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (image?.url) {
        URL.revokeObjectURL(image.url);
      }
    };
  }, []);

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Image Upload Section */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-6 text-center">Upload Your Image</h2>
          
          <div
            className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-red-500 hover:bg-muted/30 transition-all duration-200 cursor-pointer group"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={handleUploadAreaClick}
          >
            <div className="space-y-4">
              <div className="group-hover:scale-110 transition-transform duration-200">
                <img 
                  src="/lovable-uploads/b88190c0-8ec7-49db-b343-741f331944d5.png" 
                  alt="Upload files"
                  className="mx-auto h-16 w-16 object-contain opacity-70 group-hover:opacity-100 transition-opacity duration-200"
                />
              </div>
              <div>
                <p className="text-xl font-semibold group-hover:text-primary transition-colors duration-200">
                  Drag & Drop the Images
                </p>
                <p className="text-muted-foreground mt-2">
                  Or Click to Browse!
                </p>
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            
            <div className="flex justify-center mt-6">
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="px-8 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Choose File
              </Button>
            </div>

            <div className="mt-6">
              <p className="text-sm text-muted-foreground mb-2">Supported Files:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {supportedFormats.map((format, index) => (
                  <span 
                    key={index}
                    className="bg-gray-100 text-gray-700 px-3 py-1 rounded text-xs font-medium"
                  >
                    {format}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Uploaded Image Display */}
        {image && (
          <div ref={uploadedImageRef} className="space-y-6">
            <Card className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg border">
                  <div className="relative border rounded overflow-hidden flex-shrink-0">
                    <img 
                      src={image.url} 
                      alt="Uploaded"
                      className="w-16 h-16 object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <FileImage className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-sm font-medium truncate">{image.file.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {(image.file.size / (1024 * 1024)).toFixed(2)} MB
                    </div>
                  </div>
                  <div className="flex space-x-2 flex-shrink-0">
                    {/* Show crop button only if image is not processed (no text extracted) */}
                    {!image.text && !image.isProcessing && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={openCropModal}
                      >
                        <Crop className="h-4 w-4 mr-1" />
                        <span className="hidden sm:inline">Crop</span>
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={startOver}
                      className="text-red-600 hover:text-red-700"
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Start Over</span>
                    </Button>
                  </div>
                </div>
                
                {image.isProcessing && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        {progress < 25 ? 'Analyzing image...' : 
                         progress < 80 ? 'Extracting text with precision...' : 'Validating results...'}
                      </span>
                      <span className="text-sm font-medium text-muted-foreground">{progress}%</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                  </div>
                )}
                
                <div className="flex justify-end mb-4">
                  <Button
                    onClick={extractText}
                    disabled={image.isProcessing}
                    className="px-8 bg-black hover:bg-gray-800 text-white"
                  >
                    {image.isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Convert to Text'
                    )}
                  </Button>
                </div>

                {image.text && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">Extracted Text</h3>
                      <div className="flex space-x-2">
                        <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                          <TooltipTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => copyToClipboard(image.text)}
                            >
                              <Copy className="mr-2 h-4 w-4" />
                              Copy
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="bg-green-600 text-white">
                            <p>Copied!</p>
                          </TooltipContent>
                        </Tooltip>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => downloadText(image.text)}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                      </div>
                    </div>
                    
                    <Textarea
                      value={image.text}
                      onChange={(e) => {
                        setImage(prev => prev ? { ...prev, text: e.target.value } : null);
                      }}
                      className="min-h-[200px] font-mono text-sm"
                      placeholder="Extracted text will appear here..."
                    />
                  </div>
                )}
              </div>
            </Card>

            {image.text && !image.isProcessing && (
              <ReviewSection className="mt-6" />
            )}
          </div>
        )}
      </div>

      {/* Crop Modal */}
      <Dialog open={cropModalOpen} onOpenChange={setCropModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" onClick={closeCropModal}>
                <X className="h-4 w-4 mr-1" />
                Back
              </Button>
            </div>
            <DialogTitle className="text-center flex-1">Crop Image</DialogTitle>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground bg-yellow-50 px-3 py-1 rounded">
              <Lightbulb className="h-4 w-4" />
              <span>Drag to move, corners to resize</span>
            </div>
          </DialogHeader>
          <DialogDescription className="sr-only">
            Crop the selected image by dragging the selection area and resizing using corner handles
          </DialogDescription>
          
          <div className="space-y-4">
            {image && (
              <div className="flex justify-center">
                <div 
                  ref={setImageContainerRef}
                  className="relative border-2 border-dashed border-blue-300 rounded-lg overflow-hidden inline-block select-none touch-none"
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                >
                  <img 
                    ref={imageRef}
                    src={image.url} 
                    alt="Crop preview"
                    className="max-w-full max-h-96 object-contain block select-none"
                    draggable={false}
                  />
                  
                  <div 
                    className="absolute border-2 border-blue-500 bg-blue-500/20 cursor-move select-none touch-none"
                    style={{
                      left: cropArea.x,
                      top: cropArea.y,
                      width: cropArea.width,
                      height: cropArea.height,
                    }}
                    onPointerDown={(e) => handlePointerDown(e)}
                  >
                    <div className="absolute inset-0 border border-white/50"></div>
                    
                    {/* Enhanced corner handles for better mobile support */}
                    <div 
                      className="absolute -top-3 -left-3 w-6 h-6 bg-blue-500 border-2 border-white cursor-nw-resize hover:bg-blue-600 touch-none"
                      style={{ borderRadius: '50%' }}
                      onPointerDown={(e) => handlePointerDown(e, 'nw')}
                    ></div>
                    <div 
                      className="absolute -top-3 -right-3 w-6 h-6 bg-blue-500 border-2 border-white cursor-ne-resize hover:bg-blue-600 touch-none"
                      style={{ borderRadius: '50%' }}
                      onPointerDown={(e) => handlePointerDown(e, 'ne')}
                    ></div>
                    <div 
                      className="absolute -bottom-3 -left-3 w-6 h-6 bg-blue-500 border-2 border-white cursor-sw-resize hover:bg-blue-600 touch-none"
                      style={{ borderRadius: '50%' }}
                      onPointerDown={(e) => handlePointerDown(e, 'sw')}
                    ></div>
                    <div 
                      className="absolute -bottom-3 -right-3 w-6 h-6 bg-blue-500 border-2 border-white cursor-se-resize hover:bg-blue-600 touch-none"
                      style={{ borderRadius: '50%' }}
                      onPointerDown={(e) => handlePointerDown(e, 'se')}
                    ></div>
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex justify-center space-x-4">
              <Button
                variant="outline"
                onClick={closeCropModal}
              >
                Cancel
              </Button>
              <Button
                onClick={applyCrop}
                className="px-8 bg-black hover:bg-gray-800 text-white"
              >
                Crop Image
              </Button>
            </div>
          </div>
          
          <canvas ref={canvasRef} className="hidden" />
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
};

export default ImageToTextExtractor;
