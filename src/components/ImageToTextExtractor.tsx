
import React, { useState, useRef } from 'react';
import { Upload, FileImage, Download, Copy, RotateCcw, Loader2, Crop, X, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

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
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const { toast } = useToast();

  const supportedFormats = ['PNG', 'JPG', 'JPEG', 'JFIF', 'WEBP', 'BMP', 'HEIC'];

  const addImage = (file: File) => {
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      const newImage: ImageFile = {
        file,
        url,
        text: '',
        isProcessing: false
      };
      setImages(prev => [...prev, newImage]);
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

  const extractText = async (imageIndex: number) => {
    if (imageIndex < 0 || imageIndex >= images.length) return;

    setImages(prev => prev.map((img, idx) => 
      idx === imageIndex ? { ...img, isProcessing: true } : img
    ));
    
    setProgress(0);

    try {
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const formData = new FormData();
      formData.append('file', images[imageIndex].file);
      formData.append('apikey', 'helloworld');
      formData.append('language', 'eng');
      formData.append('isOverlayRequired', 'false');
      
      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      let extractedText = '';
      
      if (result.ParsedResults && result.ParsedResults.length > 0) {
        extractedText = result.ParsedResults[0].ParsedText || 'No text detected in the image.';
        extractedText = extractedText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
        
        if (!extractedText || extractedText === '') {
          extractedText = 'No text detected in the image.';
        }
      } else {
        extractedText = 'No text detected in the image.';
      }

      clearInterval(progressInterval);
      setProgress(100);
      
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
      setProgress(0);
      setImages(prev => prev.map((img, idx) => 
        idx === imageIndex ? { ...img, text: 'Unable to extract text from this image.', isProcessing: false } : img
      ));
      toast({
        title: "Extraction failed",
        description: "Unable to extract text from this image. Please try a different image.",
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = async (text: string) => {
    if (text) {
      try {
        await navigator.clipboard.writeText(text);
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
    // Reset crop area when opening modal
    setCropArea({ x: 50, y: 50, width: 200, height: 200 });
  };

  const closeCropModal = () => {
    setCropModalOpen(false);
    setCurrentCropImage('');
    setCurrentCropIndex(-1);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
    if (parentRect) {
      setDragStart({
        x: e.clientX - parentRect.left - cropArea.x,
        y: e.clientY - parentRect.top - cropArea.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const newX = e.clientX - rect.left - dragStart.x;
    const newY = e.clientY - rect.top - dragStart.y;
    
    // Constrain the crop area within the image bounds
    const maxX = rect.width - cropArea.width;
    const maxY = rect.height - cropArea.height;
    
    setCropArea(prev => ({
      ...prev,
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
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

    // Wait for image to load completely
    const processImage = () => {
      try {
        // Get the container dimensions
        const containerRect = img.getBoundingClientRect();
        
        // Calculate scale factors between displayed image and natural image
        const scaleX = img.naturalWidth / containerRect.width;
        const scaleY = img.naturalHeight / containerRect.height;

        // Calculate the actual crop dimensions
        const actualCropX = cropArea.x * scaleX;
        const actualCropY = cropArea.y * scaleY;
        const actualCropWidth = cropArea.width * scaleX;
        const actualCropHeight = cropArea.height * scaleY;

        // Set canvas size to crop area
        canvas.width = actualCropWidth;
        canvas.height = actualCropHeight;

        // Draw cropped portion of the image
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

        // Convert canvas to blob and create new file
        canvas.toBlob((blob) => {
          if (blob) {
            const originalFile = images[currentCropIndex].file;
            const croppedFile = new File([blob], `cropped-${originalFile.name}`, {
              type: 'image/png'
            });
            
            const croppedUrl = URL.createObjectURL(blob);
            
            // Clean up old URL
            URL.revokeObjectURL(images[currentCropIndex].url);
            
            // Update the image in the array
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
          } else {
            toast({
              title: "Error",
              description: "Failed to crop image. Please try again.",
              variant: "destructive"
            });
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

    // Ensure image is loaded before processing
    if (img.complete && img.naturalWidth > 0) {
      processImage();
    } else {
      img.onload = processImage;
    }
  };

  return (
    <>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Image Upload Section */}
        <Card className="p-6 relative">
          {/* Supported Files - Top Left */}
          <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 rounded text-xs font-medium z-10">
            Files Supported: {supportedFormats.slice(0, 4).join(' | ')}
          </div>
          
          {/* Supported Files - Top Right */}
          <div className="absolute top-4 right-4 bg-black text-white px-3 py-1 rounded text-xs font-medium z-10">
            {supportedFormats.slice(4).join(' | ')}
          </div>

          <h2 className="text-2xl font-semibold mb-6 text-center mt-8">Upload Your Image</h2>
          
          <div
            className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 hover:bg-muted/30 transition-all duration-200 cursor-pointer group"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={handleUploadAreaClick}
          >
            <div className="space-y-4">
              <div className="group-hover:scale-110 transition-transform duration-200">
                <Upload className="mx-auto h-16 w-16 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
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
          </div>
        </Card>

        {/* Uploaded Images Display */}
        {images.length > 0 && (
          <div className="space-y-6">
            {images.map((image, index) => (
              <Card key={index} className="p-6">
                <div className="space-y-4">
                  {/* Small Image Preview */}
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
                  
                  {/* Progress Bar */}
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

                  {/* Extracted Text */}
                  {image.text && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">Extracted Text</h3>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" onClick={() => copyToClipboard(image.text)}>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy
                          </Button>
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
              <span>Drag the selection area to crop the image</span>
            </div>
          </DialogHeader>
          
          <div className="space-y-4">
            {currentCropImage && (
              <div className="flex justify-center">
                <div 
                  className="relative border-2 border-dashed border-blue-300 rounded-lg overflow-hidden inline-block"
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  style={{ userSelect: 'none' }}
                >
                  <img 
                    ref={imageRef}
                    src={currentCropImage} 
                    alt="Crop preview"
                    className="max-w-full max-h-96 object-contain block"
                    draggable={false}
                    style={{ userSelect: 'none' }}
                  />
                  {/* Crop selection overlay */}
                  <div 
                    className="absolute border-2 border-blue-500 bg-blue-500/20 cursor-move"
                    style={{
                      left: cropArea.x,
                      top: cropArea.y,
                      width: cropArea.width,
                      height: cropArea.height,
                      userSelect: 'none'
                    }}
                    onMouseDown={handleMouseDown}
                  >
                    <div className="absolute inset-0 border border-white/50"></div>
                    {/* Corner resize handles */}
                    <div className="absolute -top-1 -left-1 w-3 h-3 bg-blue-500 border border-white"></div>
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 border border-white"></div>
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-blue-500 border border-white"></div>
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 border border-white"></div>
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
          
          {/* Hidden canvas for cropping */}
          <canvas ref={canvasRef} className="hidden" />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ImageToTextExtractor;
