
import React, { useState, useRef } from 'react';
import { Upload, FileImage, Download, Copy, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

interface ImageFile {
  file: File;
  url: string;
  text: string;
  isProcessing: boolean;
}

const ImageToTextExtractor = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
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
      if (images.length === 0) {
        setSelectedImageIndex(0);
      }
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
      // Simulate progress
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

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, idx) => idx !== index));
    if (selectedImageIndex === index) {
      setSelectedImageIndex(images.length > 1 ? 0 : null);
    } else if (selectedImageIndex !== null && selectedImageIndex > index) {
      setSelectedImageIndex(selectedImageIndex - 1);
    }
  };

  const clearAll = () => {
    setImages([]);
    setSelectedImageIndex(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const currentImage = selectedImageIndex !== null ? images[selectedImageIndex] : null;

  return (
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
          {currentImage ? (
            <div className="space-y-4">
              <img
                src={currentImage.url}
                alt="Preview"
                className="max-w-full max-h-64 mx-auto rounded-lg shadow-md"
              />
              <p className="text-muted-foreground">
                {currentImage.file.name} ({((currentImage.file.size || 0) / 1024 / 1024).toFixed(2)} MB)
              </p>
              
              {/* Image thumbnails */}
              {images.length > 1 && (
                <div className="flex flex-wrap gap-2 justify-center mt-4">
                  {images.map((img, index) => (
                    <div
                      key={index}
                      className={`relative cursor-pointer border-2 rounded-lg overflow-hidden ${
                        selectedImageIndex === index ? 'border-primary' : 'border-border'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImageIndex(index);
                      }}
                    >
                      <img
                        src={img.url}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-16 h-16 object-cover"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(index);
                        }}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="group-hover:scale-110 transition-transform duration-200">
                <Upload className="mx-auto h-16 w-16 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
              </div>
              <div>
                <p className="text-xl font-semibold group-hover:text-primary transition-colors duration-200">
                  Click to upload or drag and drop
                </p>
                <p className="text-muted-foreground mt-2">
                  Select an image file to extract text from it
                </p>
              </div>
            </div>
          )}
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
          
          {!currentImage && (
            <div className="flex justify-center mt-6">
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="px-8 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Upload className="mr-2 h-4 w-4" />
                Choose File
              </Button>
            </div>
          )}
        </div>

        {currentImage && (
          <div className="mt-6">
            {/* Progress Bar */}
            {currentImage.isProcessing && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Processing...</span>
                  <span className="text-sm font-medium text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>
            )}
            
            <div className="flex justify-center space-x-4">
              <Button
                onClick={() => selectedImageIndex !== null && extractText(selectedImageIndex)}
                disabled={currentImage.isProcessing}
                className="px-8"
              >
                {currentImage.isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Extract Text'
                )}
              </Button>
              
              <Button variant="outline" onClick={clearAll}>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear All
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Extracted Text Section */}
      {currentImage?.text && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Extracted Text</h2>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={() => copyToClipboard(currentImage.text)}>
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </Button>
              <Button variant="outline" size="sm" onClick={() => downloadText(currentImage.text, selectedImageIndex || 0)}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
          
          <Textarea
            value={currentImage.text}
            onChange={(e) => {
              if (selectedImageIndex !== null) {
                setImages(prev => prev.map((img, idx) => 
                  idx === selectedImageIndex ? { ...img, text: e.target.value } : img
                ));
              }
            }}
            className="min-h-[200px] font-mono text-sm"
            placeholder="Extracted text will appear here..."
          />
        </Card>
      )}
    </div>
  );
};

export default ImageToTextExtractor;
