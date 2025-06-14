
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supportedFormats = ['PNG', 'JPG', 'JFIF', 'WEBP', 'GIF'];

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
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
      onImageSelect(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleUploadAreaClick = () => {
    fileInputRef.current?.click();
  };

  return (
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
  );
};

export default ImageUpload;
