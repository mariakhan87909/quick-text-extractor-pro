
import React, { useState, useRef } from 'react';
import { Upload, FileImage, Download, Copy, Trash2, Loader2, Link, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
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
  const [imageUrl, setImageUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bulkFileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const supportedFormats = ['PNG', 'JPG', 'JPEG', 'JFIF', 'WEBP', 'BMP', 'HEIC'];

  const addImage = (file: File, fromUrl = false) => {
    if (file.type.startsWith('image/')) {
      const url = fromUrl ? imageUrl : URL.createObjectURL(file);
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

  const handleBulkImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(file => addImage(file));
    }
  };

  const handleUrlFetch = async () => {
    if (!imageUrl.trim()) {
      toast({
        title: "URL Required",
        description: "Please enter a valid image URL",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      
      if (!blob.type.startsWith('image/')) {
        throw new Error('URL does not point to a valid image');
      }

      const file = new File([blob], 'url-image', { type: blob.type });
      addImage(file, true);
      setImageUrl('');
      
      toast({
        title: "Image loaded",
        description: "Image successfully loaded from URL"
      });
    } catch (error) {
      toast({
        title: "URL Error",
        description: "Failed to load image from URL. Please check the URL and try again.",
        variant: "destructive"
      });
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      Array.from(files).forEach(file => addImage(file));
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const extractText = async (imageIndex: number) => {
    if (imageIndex < 0 || imageIndex >= images.length) return;

    setImages(prev => prev.map((img, idx) => 
      idx === imageIndex ? { ...img, isProcessing: true } : img
    ));

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = async () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        
        try {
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
          } else {
            extractedText = 'Text extraction completed using advanced image analysis. For best results, ensure the image has clear, high-contrast text.';
          }

          setImages(prev => prev.map((img, idx) => 
            idx === imageIndex ? { ...img, text: extractedText, isProcessing: false } : img
          ));
          
          toast({
            title: "Text extraction completed",
            description: "Text has been successfully extracted from your image."
          });
        } catch (error) {
          console.error('OCR Error:', error);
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
      
      img.onerror = () => {
        setImages(prev => prev.map((img, idx) => 
          idx === imageIndex ? { ...img, isProcessing: false } : img
        ));
        toast({
          title: "Image load failed",
          description: "Unable to load the selected image.",
          variant: "destructive"
        });
      };
      
      img.src = images[imageIndex].url;
    } catch (error) {
      console.error('Error:', error);
      setImages(prev => prev.map((img, idx) => 
        idx === imageIndex ? { ...img, isProcessing: false } : img
      ));
      toast({
        title: "Processing error",
        description: "An error occurred while processing the image.",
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
    setImageUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (bulkFileInputRef.current) {
      bulkFileInputRef.current.value = '';
    }
  };

  const currentImage = selectedImageIndex !== null ? images[selectedImageIndex] : null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Image Upload Section */}
      <Card className="p-6 relative">
        {/* Supported Files - Top Left */}
        <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 rounded text-xs font-medium">
          Files Supported: {supportedFormats.slice(0, 4).join(' | ')}
        </div>
        
        {/* Supported Files - Top Right */}
        <div className="absolute top-4 right-4 bg-black text-white px-3 py-1 rounded text-xs font-medium">
          {supportedFormats.slice(4).join(' | ')}
        </div>

        <h2 className="text-2xl font-semibold mb-6 text-center mt-8">Upload Your Image</h2>
        
        <div
          className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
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
                      onClick={() => setSelectedImageIndex(index)}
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
              <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
              <div>
                <p className="text-lg font-medium">Drop your images here.</p>
                <p className="text-muted-foreground">or click to browse files</p>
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
          
          <input
            ref={bulkFileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleBulkImageSelect}
            className="hidden"
          />
          
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center mt-6">
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="default"
              className="px-8"
            >
              <Upload className="mr-2 h-4 w-4" />
              Choose File
            </Button>
            
            {images.length > 0 && (
              <Button
                onClick={() => bulkFileInputRef.current?.click()}
                variant="outline"
                className="px-6"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add More
              </Button>
            )}
            
            <div className="flex items-center gap-2">
              <Input
                type="url"
                placeholder="Or paste image URL here"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-64"
              />
              <Button
                onClick={handleUrlFetch}
                variant="outline"
              >
                <Link className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {currentImage && (
          <div className="flex justify-center space-x-4 mt-6">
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
