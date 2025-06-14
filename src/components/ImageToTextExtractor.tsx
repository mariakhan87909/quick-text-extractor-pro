import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileImage, Download, Copy, RotateCcw, Loader2, Crop, X, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ImageFile {
  file: File;
  url: string;
  text: string;
  isProcessing: boolean;
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

const ImageToTextExtractor = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [currentCropImage, setCurrentCropImage] = useState<string>('');
  const [currentCropIndex, setCurrentCropIndex] = useState<number>(-1);
  const [cropArea, setCropArea] = useState<CropArea>({ x: 50, y: 50, width: 200, height: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string>('');
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageContainerRef, setImageContainerRef] = useState<HTMLDivElement | null>(null);
  const [showCopyTooltip, setShowCopyTooltip] = useState<{ [key: number]: boolean }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const uploadedImagesRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const supportedFormats = ['PNG', 'JPG', 'JPEG', 'JFIF', 'WEBP', 'BMP', 'HEIC'];

  // Auto-scroll to uploaded images when a new image is added
  useEffect(() => {
    if (images.length > 0 && uploadedImagesRef.current) {
      uploadedImagesRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  }, [images.length]);

  const addImage = (file: File) => {
    console.log('Attempting to add image:', file.name, file.type, file.size);
    
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      const newImage: ImageFile = {
        file,
        url,
        text: '',
        isProcessing: false
      };
      setImages(prev => {
        console.log('Adding image to state, current count:', prev.length);
        return [...prev, newImage];
      });
      
      toast({
        title: "Image uploaded successfully",
        description: `${file.name} has been uploaded and is ready for processing.`
      });
    } else {
      console.error('Invalid file type:', file.type);
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPG, PNG, GIF, etc.)",
        variant: "destructive"
      });
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File input change event triggered');
    const file = event.target.files?.[0];
    if (file) {
      console.log('File selected:', file.name);
      addImage(file);
    } else {
      console.log('No file selected');
    }
    
    // Reset the input value to allow selecting the same file again
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    
    console.log('Drop event triggered');
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      console.log('File dropped:', file.name);
      addImage(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const triggerFileInput = () => {
    console.log('Triggering file input click');
    if (fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      console.error('File input ref is null');
    }
  };

  const handleUploadAreaClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    console.log('Upload area clicked');
    triggerFileInput();
  };

  const handleChooseFileClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    console.log('Choose file button clicked');
    triggerFileInput();
  };

  const extractText = async (imageIndex: number) => {
    if (imageIndex < 0 || imageIndex >= images.length) return;

    setImages(prev => prev.map((img, idx) => 
      idx === imageIndex ? { ...img, isProcessing: true } : img
    ));
    
    setProgress(0);

    let progressInterval: NodeJS.Timeout | null = null;

    try {
      // Start progress animation
      progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 85) {
            if (progressInterval) clearInterval(progressInterval);
            return 85; // Stop at 85% until API responds
          }
          return prev + 15;
        });
      }, 300);

      console.log('Starting OCR processing for image:', images[imageIndex].file.name);

      const formData = new FormData();
      formData.append('file', images[imageIndex].file);
      formData.append('apikey', 'helloworld');
      formData.append('language', 'eng');
      formData.append('isOverlayRequired', 'false');
      formData.append('OCREngine', '2');
      
      console.log('Sending request to OCR API...');
      
      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: formData
      });
      
      console.log('OCR API response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('OCR API result:', result);
      
      // Clear progress interval and set to 90%
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      setProgress(90);
      
      let extractedText = '';
      
      if (result.ParsedResults && result.ParsedResults.length > 0) {
        extractedText = result.ParsedResults[0].ParsedText || 'No text detected in the image.';
        extractedText = extractedText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
        
        if (!extractedText || extractedText === '') {
          extractedText = 'No text detected in the image.';
        }
      } else if (result.ErrorMessage && result.ErrorMessage.length > 0) {
        console.error('OCR API error:', result.ErrorMessage);
        throw new Error(result.ErrorMessage[0]);
      } else {
        extractedText = 'No text detected in the image.';
      }

      console.log('Extracted text:', extractedText);
      
      // Complete progress
      setProgress(100);
      
      // Update the image with extracted text after a short delay
      setTimeout(() => {
        setImages(prev => prev.map((img, idx) => 
          idx === imageIndex ? { ...img, text: extractedText, isProcessing: false } : img
        ));
        setProgress(0);
      }, 500);
      
      toast({
        title: "Text extraction completed",
        description: "Text has been successfully extracted from your image."
      });
      
    } catch (error) {
      console.error('OCR Error:', error);
      
      // Clear progress interval if it exists
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      
      setProgress(0);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      setImages(prev => prev.map((img, idx) => 
        idx === imageIndex ? { 
          ...img, 
          text: `Error: Unable to extract text from this image. ${errorMessage}`, 
          isProcessing: false 
        } : img
      ));
      
      toast({
        title: "Extraction failed",
        description: `Unable to extract text from this image: ${errorMessage}`,
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = async (text: string, index: number) => {
    if (text) {
      try {
        await navigator.clipboard.writeText(text);
        setShowCopyTooltip(prev => ({ ...prev, [index]: true }));
        setTimeout(() => {
          setShowCopyTooltip(prev => ({ ...prev, [index]: false }));
        }, 2000);
        toast({
          title: "Copied to clipboard",
          description: "The extracted text has been copied to your clipboard."
        });
      } catch (error) {
        console.error('Copy failed:', error);
      }
    }
  };

  const downloadText = (text: string, index: number) => {
    if (text) {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `extracted-text-${index + 1}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const startOver = (index: number) => {
    setImages(prev => prev.filter((_, idx) => idx !== index));
  };

  const openCropModal = (imageUrl: string, index: number) => {
    setCurrentCropImage(imageUrl);
    setCurrentCropIndex(index);
    setCropModalOpen(true);
    setCropArea({ x: 50, y: 50, width: 200, height: 200 });
  };

  const closeCropModal = () => {
    setCropModalOpen(false);
    setCurrentCropImage('');
    setCurrentCropIndex(-1);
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
          case 'se': // bottom-right
            newArea.width = Math.max(50, currentX - prev.x);
            newArea.height = Math.max(50, currentY - prev.y);
            break;
          case 'sw': // bottom-left
            const newWidth = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = newWidth;
            newArea.height = Math.max(50, currentY - prev.y);
            break;
          case 'ne': // top-right
            const newHeight = Math.max(50, prev.y + prev.height - currentY);
            newArea.y = Math.max(0, currentY);
            newArea.width = Math.max(50, currentX - prev.x);
            newArea.height = newHeight;
            break;
          case 'nw': // top-left
            const newW = Math.max(50, prev.x + prev.width - currentX);
            const newH = Math.max(50, prev.y + prev.height - currentY);
            newArea.x = Math.max(0, currentX);
            newArea.y = Math.max(0, currentY);
            newArea.width = newW;
            newArea.height = newH;
            break;
        }
        
        // Constrain to image bounds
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
    if (!imageRef.current || !canvasRef.current || currentCropIndex === -1) {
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
            const originalFile = images[currentCropIndex].file;
            const croppedFile = new File([blob], `cropped-${originalFile.name}`, {
              type: 'image/png'
            });
            
            const croppedUrl = URL.createObjectURL(blob);
            URL.revokeObjectURL(images[currentCropIndex].url);
            
            setImages(prev => prev.map((img, idx) => 
              idx === currentCropIndex 
                ? { ...img, file: croppedFile, url: croppedUrl, text: '' }
                : img
            ));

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

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Image Upload Section */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-6 text-center">Upload Your Image</h2>
          
          <div
            className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 hover:bg-muted/30 transition-all duration-200 cursor-pointer group"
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
                  Or Paste here!
                </p>
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
              key={Date.now()} // Force re-render to ensure clean state
            />
            
            <div className="flex justify-center mt-6">
              <Button
                type="button"
                onClick={handleChooseFileClick}
                className="px-8 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Choose File
              </Button>
            </div>
          </div>

          {/* Supported Files Display - Moved below input box */}
          <div className="mt-4 text-center">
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
        </Card>

        {/* Uploaded Images Display */}
        {images.length > 0 && (
          <div ref={uploadedImagesRef} className="space-y-6">
            {images.map((image, index) => (
              <Card key={index} className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg border">
                    <div className="relative border rounded overflow-hidden flex-shrink-0">
                      <img 
                        src={image.url} 
                        alt={`Uploaded ${index + 1}`}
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
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => openCropModal(image.url, index)}
                      >
                        <Crop className="h-4 w-4 mr-1" />
                        Crop
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => startOver(index)}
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
                        <span className="text-sm font-medium text-muted-foreground">Processing...</span>
                        <span className="text-sm font-medium text-muted-foreground">{progress}%</span>
                      </div>
                      <Progress value={progress} className="w-full" />
                    </div>
                  )}
                  
                  <div className="flex justify-center mb-4">
                    <Button
                      onClick={() => extractText(index)}
                      disabled={image.isProcessing}
                      className="px-8 bg-black hover:bg-gray-800 text-white"
                    >
                      {image.isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        'Convert'
                      )}
                    </Button>
                  </div>

                  {image.text && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">Extracted Text</h3>
                        <div className="flex space-x-2">
                          <Tooltip open={showCopyTooltip[index]} onOpenChange={() => {}}>
                            <TooltipTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => copyToClipboard(image.text, index)}
                              >
                                <Copy className="mr-2 h-4 w-4" />
                                Copy
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="bg-green-600 text-white">
                              <p>Copied!</p>
                            </TooltipContent>
                          </Tooltip>
                          <Button variant="outline" size="sm" onClick={() => downloadText(image.text, index)}>
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </Button>
                        </div>
                      </div>
                      
                      <Textarea
                        value={image.text}
                        onChange={(e) => {
                          setImages(prev => prev.map((img, idx) => 
                            idx === index ? { ...img, text: e.target.value } : img
                          ));
                        }}
                        className="min-h-[200px] font-mono text-sm"
                        placeholder="Extracted text will appear here..."
                      />
                    </div>
                  )}
                </div>
              </Card>
            ))}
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
            {currentCropImage && (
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
                    src={currentCropImage} 
                    alt="Crop preview"
                    className="max-w-full max-h-96 object-contain block select-none"
                    draggable={false}
                  />
                  
                  {/* Crop selection overlay */}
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
                    
                    {/* Resize handles */}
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
