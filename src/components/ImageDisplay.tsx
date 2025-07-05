import React, { useState, useEffect, useRef } from 'react';
import { FileImage, Download, Copy, Trash2, Loader2, Crop, Expand, Shrink, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';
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
  const isMobile = useIsMobile();

  const truncateFilename = (filename: string, maxLength: number = 15) => {
    if (filename.length <= maxLength) return filename;
    return filename.substring(0, maxLength) + '...';
  };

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
        {/* Show card-style interface when text hasn't been extracted yet */}
        {!image.text && (
          <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <div className="space-y-4">
              {/* File preview card */}
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="relative border rounded overflow-hidden flex-shrink-0">
                    <img 
                      src={image.url} 
                      alt="Uploaded"
                      className="w-12 h-12 object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {truncateFilename(image.file.name)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {(image.file.size / (1024 * 1024)).toFixed(2)} MB
                    </div>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={onRemove}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Processing progress */}
              {image.isProcessing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {progress < 25 ? 'Analyzing image...' : 
                       progress < 80 ? 'Extracting text with precision...' : 'Validating results...'}
                    </span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{progress}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>
              )}

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex space-x-2">
                  {!image.isProcessing && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={onOpenCrop}
                      className="text-gray-600 dark:text-gray-300"
                    >
                      <Crop className="h-4 w-4 mr-1" />
                      Crop
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={onRemove}
                    className="text-red-600 hover:text-red-700"
                  >
                    Clear All
                  </Button>
                </div>
                <Button
                  onClick={onExtractText}
                  disabled={image.isProcessing}
                  className="px-6 bg-black hover:bg-gray-800 text-white"
                  size="sm"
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
            </div>
          </div>
        )}

        {image.text && (
          <div className="mt-4">
            {/* Start Over Button */}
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
                  {truncateFilename(image.file.name)}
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
                      {!isMobile && <span className="ml-2">Shrink</span>}
                    </>
                  ) : (
                    <>
                      <Expand className="h-4 w-4" />
                      {!isMobile && <span className="ml-2">Expand</span>}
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
                      {!isMobile && <span className="ml-2">Copy</span>}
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
                  {!isMobile && <span className="ml-2">Download</span>}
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
