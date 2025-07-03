
import React, { useState, useEffect, useRef } from 'react';
import { FileImage, Download, Copy, Trash2, Loader2, Crop, Expand, Shrink, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ImageFile } from '@/types/ImageTypes';

interface ImageDisplayProps {
  image: ImageFile;
  progress: number;
  showCopyTooltip: boolean;
  onExtractText: () => void;
  onCopyText: (text: string) => void;
  onDownloadText: (text: string) => void;
  onRemove: () => void;
  onOpenCrop: () => void;
  onTextChange: (text: string) => void;
  onStartOver?: () => void;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({
  image,
  progress,
  showCopyTooltip,
  onExtractText,
  onCopyText,
  onDownloadText,
  onRemove,
  onOpenCrop,
  onTextChange,
  onStartOver
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Calculate dynamic height based on text content
  const calculateHeight = () => {
    if (!image.text) return 'h-32';
    
    const lineCount = image.text.split('\n').length;
    const charCount = image.text.length;
    
    // Estimate if text fits in default box (roughly 8 lines)
    const estimatedLines = Math.max(lineCount, Math.ceil(charCount / 80));
    const textFitsInBox = estimatedLines <= 8;
    
    if (isExpanded) {
      if (textFitsInBox) {
        // If text already fits, expand just slightly
        return 'h-40';
      } else {
        // If text is long, expand to show reasonable coverage
        const expandedHeight = Math.min(estimatedLines * 1.5, 20);
        if (expandedHeight <= 12) return 'h-48';
        if (expandedHeight <= 16) return 'h-64';
        return 'h-80';
      }
    } else {
      // Default collapsed state
      if (charCount < 100) return 'h-20';
      if (charCount < 300) return 'h-32';
      if (charCount < 600) return 'h-40';
      if (lineCount > 10 || charCount > 1000) return 'h-48';
      return 'h-36';
    }
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {/* Only show image preview section if text hasn't been extracted yet */}
        {!image.text && (
          <div className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border">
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
                  onClick={onOpenCrop}
                >
                  <Crop className="h-4 w-4 mr-1" />
                  <span className="hidden sm:inline">Crop</span>
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={onRemove}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Remove</span>
              </Button>
            </div>
          </div>
        )}
        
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
        
        {/* Only show convert button if text hasn't been extracted */}
        {!image.text && (
          <div className="flex justify-end mb-4">
            <Button
              onClick={onExtractText}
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
        )}

        {image.text && (
          <div className="mt-4">
            {/* Start Over Button - Added above the text area */}
            {onStartOver && (
              <div className="flex justify-start mb-4">
                <Button
                  onClick={onStartOver}
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Start Over</span>
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                {/* Small image preview with filename */}
                <div className="relative border rounded overflow-hidden flex-shrink-0">
                  <img 
                    src={image.url} 
                    alt="Preview"
                    className="w-8 h-8 object-cover"
                  />
                </div>
                <span className="text-sm text-muted-foreground truncate max-w-48">
                  {image.file.name}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleExpand}
                >
                  {isExpanded ? (
                    <>
                      <Shrink className="h-4 w-4" />
                      <span className="hidden sm:inline ml-2">Shrink</span>
                    </>
                  ) : (
                    <>
                      <Expand className="h-4 w-4" />
                      <span className="hidden sm:inline ml-2">Expand</span>
                    </>
                  )}
                </Button>
                <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => onCopyText(image.text)}
                    >
                      <Copy className="h-4 w-4" />
                      <span className="hidden sm:inline ml-2">Copy</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="bg-green-600 text-white">
                    <p>Copied!</p>
                  </TooltipContent>
                </Tooltip>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onDownloadText(image.text)}
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline ml-2">Download</span>
                </Button>
              </div>
            </div>
            
            <Textarea
              value={image.text}
              onChange={(e) => onTextChange(e.target.value)}
              className={`font-mono text-sm transition-all duration-300 resize-none ${calculateHeight()}`}
              placeholder="Extracted text will appear here..."
            />
          </div>
        )}
      </div>
    </Card>
  );
};

export default ImageDisplay;
