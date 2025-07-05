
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
    <div
      className="border-2 border-dashed border-gray-300 hover:border-red-500 rounded-lg p-8 text-center bg-white hover:bg-gray-50/50 transition-all duration-200 cursor-pointer group w-full max-w-4xl mx-auto shadow-sm"
      style={{
        background: 'linear-gradient(to bottom, #ffffff, #f8f9fa)',
        borderStyle: 'dashed',
        borderWidth: '2px',
        borderColor: '#d1d5db'
      }}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onClick={handleUploadAreaClick}
    >
      <div className="space-y-4 bg-gray-50/30 rounded-lg p-6 border border-gray-100">
        <div className="group-hover:scale-110 transition-transform duration-200">
          <img 
            src="/lovable-uploads/b88190c0-8ec7-49db-b343-741f331944d5.png" 
            alt="Upload files"
            className="mx-auto h-12 w-12 object-contain opacity-70 group-hover:opacity-100 transition-opacity duration-200"
          />
        </div>
        <div>
          <p className="text-lg font-semibold group-hover:text-primary transition-colors duration-200 text-gray-700">
            Drop, Upload or Paste Images
          </p>
          <p className="text-muted-foreground mt-2 text-sm">
            Supported formats: JPG, PNG, GIF, JFIF (JPEG), HEIC, PDF
          </p>
        </div>
        
        <div className="flex justify-center mt-4">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md text-sm font-medium"
          >
            📁 Browse
          </Button>
        </div>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageSelect}
        className="hidden"
      />

      <div className="mt-4">
        <p className="text-xs text-gray-500 italic">
          *Your privacy is protected! No data is transmitted or stored.
        </p>
      </div>
    </div>
  );
};

export default ImageUpload;
