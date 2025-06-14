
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
  const cleanupTimerRef = useRef<NodeJS.Timeout | null>(null);
  const cacheCleanupTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const supportedFormats = ['PNG', 'JPG', 'JFIF', 'WEBP', 'HEIC'];

  // Auto cleanup function for images older than 5 minutes
  const cleanupOldImages = () => {
    if (image && Date.now() - image.uploadTime > 5 * 60 * 1000) { // 5 minutes
      console.log('Auto-cleaning up old image:', image.file.name);
      if (image.url) {
        URL.revokeObjectURL(image.url);
      }
      setImage(null);
      toast({
        title: "Image cleaned up",
        description: "Image was automatically removed to save storage space.",
        variant: "default"
      });
    }
  };

  // Clear browser cache function
  const clearCache = () => {
    try {
      // Clear various browser caches
      if ('caches' in window) {
        caches.keys().then(names => {
          names.forEach(name => {
            caches.delete(name);
          });
        });
      }
      
      // Clear session storage
      sessionStorage.clear();
      
      console.log('Cache cleared automatically');
      
      toast({
        title: "Cache cleared",
        description: "Browser cache cleared to free up space.",
        variant: "default"
      });
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  };

  // Set up automatic cleanup timers
  useEffect(() => {
    // Set up image cleanup timer (check every minute)
    const imageCleanupInterval = setInterval(cleanupOldImages, 60 * 1000);
    
    // Set up cache cleanup timer (every hour)
    const cacheCleanupInterval = setInterval(clearCache, 60 * 60 * 1000);
    
    // Store timer refs
    cleanupTimerRef.current = imageCleanupInterval;
    cacheCleanupTimerRef.current = cacheCleanupInterval;
    
    return () => {
      if (cleanupTimerRef.current) {
        clearInterval(cleanupTimerRef.current);
      }
      if (cacheCleanupTimerRef.current) {
        clearInterval(cacheCleanupTimerRef.current);
      }
    };
  }, []);

  // Auto-scroll to uploaded image when a new image is added
  useEffect(() => {
    if (image && uploadedImageRef.current) {
      uploadedImageRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  }, [image]);

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (image?.url) {
        URL.revokeObjectURL(image.url);
      }
      if (cleanupTimerRef.current) {
        clearInterval(cleanupTimerRef.current);
      }
      if (cacheCleanupTimerRef.current) {
        clearInterval(cacheCleanupTimerRef.current);
      }
    };
  }, []);

  const addImage = (file: File) => {
    if (file.type.startsWith('image/')) {
      // Clean up previous image URL if it exists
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
    } else {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPG, PNG, GIF, etc.)",
        variant: "destructive"
      });
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      addImage(file);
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

  const extractText = async () => {
    if (!image) return;

    console.log('Starting OCR extraction for:', image.file.name);
    
    // Set processing state immediately
    setImage(prev => prev ? { ...prev, isProcessing: true, text: '' } : null);
    setProgress(0);

    let progressInterval: NodeJS.Timeout | null = null;
    let timeoutId: NodeJS.Timeout | null = null;

    try {
      // Start progress animation
      progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            return 90; // Stop at 90% until API responds
          }
          return prev + 5;
        });
      }, 300);

      console.log('Preparing FormData for OCR API...');
      
      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error('OCR request timed out after 30 seconds'));
        }, 30000); // 30 second timeout
      });

      // Prepare form data with optimized settings
      const formData = new FormData();
      formData.append('file', image.file);
      formData.append('apikey', 'helloworld');
      formData.append('language', 'eng');
      formData.append('isOverlayRequired', 'false');
      formData.append('OCREngine', '2'); // Use engine 2 for better accuracy
      formData.append('detectOrientation', 'true');
      formData.append('isTable', 'true');
      formData.append('scale', 'true');
      
      console.log('Sending request to OCR.space API...');
      
      // Create the fetch promise
      const fetchPromise = fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: formData,
        signal: AbortController ? new AbortController().signal : undefined
      });
      
      // Race between fetch and timeout
      const response = await Promise.race([fetchPromise, timeoutPromise]) as Response;
      
      // Clear timeout if request completed
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      console.log('OCR API response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`OCR API returned status ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log('OCR API result received');
      
      // Clear progress interval and set to 95%
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      setProgress(95);
      
      let extractedText = '';
      
      // Enhanced error checking
      if (result.IsErroredOnProcessing === true) {
        console.error('OCR API processing error:', result.ErrorMessage);
        const errorMessages = Array.isArray(result.ErrorMessage) 
          ? result.ErrorMessage.join(', ') 
          : result.ErrorMessage || 'Unknown processing error';
        throw new Error(errorMessages);
      }
      
      // Process results with better validation
      if (result.ParsedResults && Array.isArray(result.ParsedResults) && result.ParsedResults.length > 0) {
        const parsedResult = result.ParsedResults[0];
        console.log('Processing parsed result...');
        
        if (parsedResult.ErrorMessage && parsedResult.ErrorMessage.trim() !== '') {
          console.error('Parse error:', parsedResult.ErrorMessage);
          throw new Error(parsedResult.ErrorMessage);
        }
        
        if (parsedResult.ParsedText !== undefined && parsedResult.ParsedText !== null) {
          extractedText = parsedResult.ParsedText.toString();
          
          // Clean up the text more thoroughly
          extractedText = extractedText
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .replace(/\n{3,}/g, '\n\n') // Replace multiple newlines with double newlines
            .trim();
          
          console.log('Text extracted successfully, length:', extractedText.length);
          
          if (extractedText === '' || extractedText.length === 0) {
            extractedText = 'No text detected in the image. The image might be too blurry, low quality, or contain no readable text.';
          }
        } else {
          console.warn('ParsedText is null or undefined');
          extractedText = 'No text detected in the image. Please try with a clearer image or different format.';
        }
      } else {
        console.warn('No ParsedResults found in API response');
        extractedText = 'No text detected in the image. Please ensure the image contains readable text and try again.';
      }

      console.log('Final extracted text preview:', extractedText.substring(0, 100) + '...');
      
      // Complete progress
      setProgress(100);
      
      // Update the image with extracted text
      setImage(prev => prev ? { 
        ...prev, 
        text: extractedText, 
        isProcessing: false 
      } : null);
      
      // Show success toast
      toast({
        title: "Text extraction completed",
        description: `Successfully extracted ${extractedText.length} characters from the image.`,
        variant: "default"
      });
      
      // Reset progress after a short delay
      setTimeout(() => {
        setProgress(0);
      }, 2000);
      
    } catch (error) {
      console.error('OCR Error details:', error);
      
      // Clear intervals and timeouts
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      setProgress(0);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred during text extraction';
      const fallbackText = `Error extracting text: ${errorMessage}\n\nPlease try:\n- Using a higher quality image\n- Ensuring the image contains clear, readable text\n- Checking your internet connection\n- Trying again in a few moments`;
      
      console.log('Setting error text:', fallbackText);
      
      setImage(prev => prev ? { 
        ...prev, 
        text: fallbackText, 
        isProcessing: false 
      } : null);
      
      toast({
        title: "Extraction failed",
        description: `Unable to extract text: ${errorMessage}`,
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = async (text: string) => {
    if (text) {
      try {
        await navigator.clipboard.writeText(text);
        setShowCopyTooltip(true);
        setTimeout(() => {
          setShowCopyTooltip(false);
        }, 2000);
      } catch (error) {
        console.error('Copy failed:', error);
      }
    }
  };

  const downloadText = (text: string) => {
    if (text) {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `extracted-text.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const startOver = () => {
    if (image?.url) {
      URL.revokeObjectURL(image.url);
    }
    setImage(null);
    setProgress(0);
    
    // Scroll to top of page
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

            {/* Supported Files Display - Moved inside input box */}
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
                    {/* Show Crop button only if no text has been extracted yet */}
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
                    {/* Mobile version - icon only */}
                    {!image.text && !image.isProcessing && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={openCropModal}
                        className="xs:hidden"
                      >
                        <Crop className="h-4 w-4" />
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={startOver}
                      className="text-red-600 hover:text-red-700 hidden xs:inline-flex"
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Start Over
                    </Button>
                    {/* Mobile version - icon only */}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={startOver}
                      className="text-red-600 hover:text-red-700 xs:hidden"
                    >
                      <RotateCcw className="h-4 w-4" />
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
                
                {/* Convert button moved to the right side */}
                <div className="flex justify-end mb-4">
                  <Button
                    onClick={extractText}
                    disabled={image.isProcessing}
                    className="px-8 bg-black hover:bg-gray-800 text-white"
                  >
                    {image.isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        <span className="hidden xs:inline">Processing...</span>
                      </>
                    ) : (
                      <>
                        <span className="hidden xs:inline">Convert</span>
                        <span className="xs:hidden">Convert</span>
                      </>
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
                              className="hidden xs:inline-flex"
                            >
                              <Copy className="mr-2 h-4 w-4" />
                              Copy
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="bg-green-600 text-white">
                            <p>Copied!</p>
                          </TooltipContent>
                        </Tooltip>
                        {/* Mobile version - icon only */}
                        <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                          <TooltipTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => copyToClipboard(image.text)}
                              className="xs:hidden"
                            >
                              <Copy className="h-4 w-4" />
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
                          className="hidden xs:inline-flex"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                        {/* Mobile version - icon only */}
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => downloadText(image.text)}
                          className="xs:hidden"
                        >
                          <Download className="h-4 w-4" />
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

            {/* Review Section - Added below the output */}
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
