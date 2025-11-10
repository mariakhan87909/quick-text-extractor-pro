
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Upload, Paperclip, Plus } from 'lucide-react';
import uploadIcon from '@/assets/upload-tool-home-icon.svg';

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
  isMinimal?: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelect, isMinimal = false }) => {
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

  if (isMinimal) {
    return (
      <div className="w-full max-w-4xl mx-auto mb-4">
        <div
          className="bg-background border-2 border-dashed border-blue-500 hover:border-blue-600 dark:border-blue-400 dark:hover:border-blue-500 rounded-lg p-6 text-center hover:bg-accent/30 dark:hover:bg-accent/20 transition-all duration-200 cursor-pointer group"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={handleUploadAreaClick}
        >
          <div className="flex items-center justify-center space-x-3">
            <Upload className="h-5 w-5 text-blue-500 dark:text-blue-400 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
            <p className="text-sm font-medium text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
              Add more images or <span className="text-blue-500 dark:text-blue-400 font-semibold">Browse</span>
            </p>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div
        className="bg-background border-2 border-dashed border-blue-500 hover:border-blue-400 dark:border-blue-400 dark:hover:border-blue-300 rounded-lg p-8 text-center hover:bg-accent/30 dark:hover:bg-accent/20 transition-all duration-200 cursor-pointer group shadow-sm"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={handleUploadAreaClick}
      >
        <div className="space-y-4">
          <div className="group-hover:scale-105 transition-transform duration-200">
            <img src={uploadIcon} alt="Upload" className="mx-auto h-20 w-20 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
          </div>
          <div>
            <p className="text-lg font-medium text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
              Drag and drop images, <span className="text-blue-500 dark:text-blue-400 font-semibold">Browse</span>, or <Paperclip className="inline h-4 w-4" />
            </p>
            <p className="text-muted-foreground text-sm mt-2">
              Upload your images to convert them to text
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
            className="px-8 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-medium rounded-md shadow-sm"
          >
            Browse Files
          </Button>
        </div>

        <div className="mt-4">
          <p className="text-sm text-muted-foreground mb-3">Supported formats:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {supportedFormats.map((format, index) => (
              <span 
                key={index}
                className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-xs font-medium border border-border"
              >
                {format}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageUpload;
