
import React, { useState, useEffect, useRef } from 'react';
import { FileImage, Download, Copy, Trash2, Loader2, Crop, Expand, Shrink } from 'lucide-react';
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
  onTextChange
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  // Auto-resize textarea based on content
  const calculateTextareaHeight = () => {
    if (!image.text) return '200px';
    
    const lineHeight = 20; // approximate line height
    const padding = 24; // padding top + bottom
    const lines = image.text.split('\n').length;
    const wordsPerLine = 80; // approximate characters per line
    const estimatedLines = Math.max(lines, Math.ceil(image.text.length / wordsPerLine));
    
    if (isExpanded) {
      // When expanded, size based on content with reasonable limits
      const expandedHeight = Math.min(Math.max(estimatedLines * lineHeight + padding, 300), 800);
      return `${expandedHeight}px`;
    } else {
      // Default collapsed size
      return '200px';
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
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

        {image.text && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Extracted Text</h3>
              <div className="flex items-center space-x-3">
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
                {/* Small image preview with filename */}
                <div className="flex items-center space-x-2 pl-3 border-l">
                  <div className="relative border rounded overflow-hidden flex-shrink-0">
                    <img 
                      src={image.url} 
                      alt="Preview"
                      className="w-8 h-8 object-cover"
                    />
                  </div>
                  <span className="text-xs text-muted-foreground truncate max-w-24">
                    {image.file.name}
                  </span>
                </div>
              </div>
            </div>
            
            <Textarea
              ref={textareaRef}
              value={image.text}
              onChange={(e) => onTextChange(e.target.value)}
              style={{ height: calculateTextareaHeight() }}
              className="font-mono text-sm transition-all duration-300 resize-none"
              placeholder="Extracted text will appear here..."
            />
          </div>
        )}
      </div>
    </Card>
  );
};

export default ImageDisplay;
