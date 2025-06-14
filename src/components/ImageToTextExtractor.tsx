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

  const supportedFormats = ['PNG', 'JPG', 'JPEG', 'JFIF', 'WEBP', 'GIF', 'BMP'];

  // Enhanced image preprocessing with better text preservation
  const preprocessImage = async (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        // Optimal resolution scaling - maintain higher resolution for better OCR
        const maxSize = 2400; // Increased from 1920 for better text recognition
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 2); // Allow upscaling up to 2x
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        ctx.imageSmoothingEnabled = false; // Disable smoothing for crisp text
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // Improved image enhancement - less aggressive preprocessing
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Apply contrast enhancement instead of harsh binary conversion
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // Convert to grayscale
          const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
          
          // Apply adaptive contrast enhancement instead of binary threshold
          let enhanced;
          if (gray < 50) {
            enhanced = 0; // Very dark stays black
          } else if (gray > 200) {
            enhanced = 255; // Very light stays white
          } else {
            // Apply contrast enhancement for mid-tones
            enhanced = Math.min(255, Math.max(0, (gray - 50) * 1.7 + 50));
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
        }, 'image/png', 0.98); // Higher quality
      };
      
      img.onerror = () => {
        console.log('Image preprocessing failed, using original file');
        resolve(file);
      };
      
      img.src = URL.createObjectURL(file);
    });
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

  // Enhanced OCR with better settings and multiple attempts
  const extractText = async () => {
    if (!image) return;

    console.log('Starting OCR extraction for:', image.file.name);
    
    setImage(prev => prev ? { ...prev, isProcessing: true, text: '' } : null);
    setProgress(0);

    try {
      // Step 1: Preprocess image
      setProgress(10);
      const processedFile = await preprocessImage(image.file);
      setProgress(20);

      // Step 2: Run OCR with optimized settings for better text extraction
      const worker = await Tesseract.createWorker('eng');
      
      // Configure worker with settings optimized for complete text extraction
      await worker.setParameters({
        tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Changed from SINGLE_BLOCK to AUTO for better detection
        tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
        tessedit_char_whitelist: '', // Allow all characters
        preserve_interword_spaces: '1', // Preserve spaces between words
        user_defined_dpi: '300', // Higher DPI for better recognition
      });

      setProgress(30);

      // First attempt with preprocessed image
      let { data: { text: firstAttempt } } = await worker.recognize(processedFile);
      setProgress(60);

      // Second attempt with original image if first attempt seems incomplete
      let { data: { text: secondAttempt } } = await worker.recognize(image.file);
      setProgress(80);

      await worker.terminate();
      setProgress(90);

      // Choose the longer/better result
      let finalText = '';
      if (firstAttempt.length > secondAttempt.length) {
        finalText = firstAttempt;
      } else {
        finalText = secondAttempt;
      }

      // If both attempts are short, try a third approach with different PSM
      if (finalText.trim().length < 10) {
        console.log('Short text detected, trying alternative approach...');
        const worker2 = await Tesseract.createWorker('eng');
        await worker2.setParameters({
          tessedit_pageseg_mode: Tesseract.PSM.SINGLE_COLUMN, // Different segmentation mode
          tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
          preserve_interword_spaces: '1',
        });
        
        const { data: { text: thirdAttempt } } = await worker2.recognize(image.file);
        await worker2.terminate();
        
        if (thirdAttempt.length > finalText.length) {
          finalText = thirdAttempt;
        }
      }

      setProgress(95);

      // Step 3: Clean and format text while preserving structure
      let cleanedText = finalText
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/\s+/g, ' ') // Normalize multiple spaces
        .trim();

      setProgress(100);

      const resultText = cleanedText || 'No text detected in the image. Try using a clearer image with better contrast.';

      setImage(prev => prev ? { 
        ...prev, 
        text: resultText, 
        isProcessing: false 
      } : null);

      toast({
        title: "Text extraction completed",
        description: `Successfully extracted ${resultText.length} characters`,
        variant: "default"
      });

      setTimeout(() => setProgress(0), 2000);

    } catch (error) {
      console.error('OCR Error:', error);
      
      setProgress(0);
      
      const errorText = `Failed to extract text from this image.\n\nTry:\n• Using a higher quality image\n• Better lighting and contrast\n• Printed text instead of handwritten\n• Different image format`;
      
      setImage(prev => prev ? { 
        ...prev, 
        text: errorText, 
        isProcessing: false 
      } : null);
      
      toast({
        title: "Extraction failed",
        description: "OCR processing failed. Please try with a different image.",
        variant: "destructive"
      });
    }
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

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, handle?: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!imageContainerRef) return;
    
    const rect = imageContainerRef.getBoundingClientRect();
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;
    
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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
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

  const handleMouseUp = () => {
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
                    {!image.text && !image.isProcessing && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={openCropModal}
                        className="hidden xs:inline-flex"
                      >
                        <Crop className="h-4 w-4 mr-1" />
                        Crop
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={startOver}
                      className="text-red-600 hover:text-red-700"
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Start Over
                    </Button>
                  </div>
                </div>
                
                {image.isProcessing && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        {progress < 20 ? 'Preprocessing image...' : 
                         progress < 95 ? 'Extracting text...' : 'Finalizing...'}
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
                  className="relative border-2 border-dashed border-blue-300 rounded-lg overflow-hidden inline-block select-none"
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  <img 
                    ref={imageRef}
                    src={image.url} 
                    alt="Crop preview"
                    className="max-w-full max-h-96 object-contain block select-none"
                    draggable={false}
                  />
                  
                  <div 
                    className="absolute border-2 border-blue-500 bg-blue-500/20 cursor-move select-none"
                    style={{
                      left: cropArea.x,
                      top: cropArea.y,
                      width: cropArea.width,
                      height: cropArea.height,
                    }}
                    onMouseDown={(e) => handleMouseDown(e)}
                  >
                    <div className="absolute inset-0 border border-white/50"></div>
                    
                    <div 
                      className="absolute -top-2 -left-2 w-4 h-4 bg-blue-500 border-2 border-white cursor-nw-resize hover:bg-blue-600"
                      onMouseDown={(e) => handleMouseDown(e, 'nw')}
                    ></div>
                    <div 
                      className="absolute -top-2 -right-2 w-4 h-4 bg-blue-500 border-2 border-white cursor-ne-resize hover:bg-blue-600"
                      onMouseDown={(e) => handleMouseDown(e, 'ne')}
                    ></div>
                    <div 
                      className="absolute -bottom-2 -left-2 w-4 h-4 bg-blue-500 border-2 border-white cursor-sw-resize hover:bg-blue-600"
                      onMouseDown={(e) => handleMouseDown(e, 'sw')}
                    ></div>
                    <div 
                      className="absolute -bottom-2 -right-2 w-4 h-4 bg-blue-500 border-2 border-white cursor-se-resize hover:bg-blue-600"
                      onMouseDown={(e) => handleMouseDown(e, 'se')}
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
