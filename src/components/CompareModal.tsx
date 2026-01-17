import React, { useState, useRef, useCallback } from 'react';
import { X, Download, Copy, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Slider } from '@/components/ui/slider';
import { useIsMobile } from '@/hooks/use-mobile';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageName: string;
  extractedText: string;
  onCopyText: (text: string) => void;
  onDownloadText: (text: string) => void;
  showCopyTooltip: boolean;
}

const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  imageName,
  extractedText,
  onCopyText,
  onDownloadText,
  showCopyTooltip
}) => {
  const [zoom, setZoom] = useState(100);
  const [activeTab, setActiveTab] = useState<'image' | 'text'>('image');
  const isMobile = useIsMobile();
  
  // Swipe gesture handling
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const minSwipeDistance = 50;

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!touchStartX.current || !touchEndX.current) return;
    
    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe && activeTab === 'image') {
      setActiveTab('text');
    } else if (isRightSwipe && activeTab === 'text') {
      setActiveTab('image');
    }
    
    touchStartX.current = null;
    touchEndX.current = null;
  }, [activeTab]);

  if (!isOpen) return null;

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 25, 25));

  // Mobile/Tablet Tab View
  if (isMobile) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3">
        <div className="bg-background rounded-lg shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden">
          {/* Header with Tabs */}
          <div className="flex items-center justify-center border-b border-border relative">
            <div className="flex justify-center">
              <button
                onClick={() => setActiveTab('image')}
                className={`py-3 px-6 text-sm font-medium transition-colors ${
                  activeTab === 'image'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Image
              </button>
              <button
                onClick={() => setActiveTab('text')}
                className={`py-3 px-6 text-sm font-medium transition-colors ${
                  activeTab === 'text'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Text
              </button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 absolute right-2"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Tab Content with swipe support */}
          <div 
            className="flex-1 overflow-auto"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {activeTab === 'image' ? (
              <div className="flex flex-col h-full">
                <div className="flex-1 p-3 overflow-auto bg-muted/20">
                  <div 
                    className="flex items-center justify-center min-h-[200px]"
                    style={{ 
                      transform: `scale(${zoom / 100})`,
                      transformOrigin: 'center center',
                      transition: 'transform 0.2s ease'
                    }}
                  >
                    <img 
                      src={imageUrl} 
                      alt={imageName}
                      className="max-w-full h-auto rounded-lg shadow-md"
                    />
                  </div>
                </div>
                {/* Zoom controls */}
                <div className="p-3 border-t border-border flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleZoomOut}
                    disabled={zoom <= 25}
                    className="h-8 w-8"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <Slider
                    value={[zoom]}
                    onValueChange={(value) => setZoom(value[0])}
                    min={25}
                    max={200}
                    step={5}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleZoomIn}
                    disabled={zoom >= 200}
                    className="h-8 w-8"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <span className="text-xs text-muted-foreground w-10 text-right">{zoom}%</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full">
                {/* Text actions */}
                <div className="p-3 border-b border-border flex items-center justify-between">
                  <div className="text-sm text-muted-foreground truncate flex-1">{imageName}</div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => onDownloadText(extractedText)}
                      className="h-8 w-8"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => onCopyText(extractedText)}
                          className="h-8 w-8"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="bg-green-600 text-white">
                        <p>Copied!</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                {/* Text content */}
                <div className="flex-1 p-3 overflow-auto bg-muted/20">
                  <div className="font-mono text-sm whitespace-pre-wrap text-foreground leading-relaxed">
                    {extractedText}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Desktop: Side-by-side view
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-end p-4 border-b border-border">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content - Side by side */}
        <div className="flex-1 overflow-auto grid grid-cols-2 gap-0">
          {/* Original Image Section */}
          <div className="border-r border-border flex flex-col">
            <div className="p-4 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">Original Image</h3>
            </div>
            <div className="flex-1 p-4 overflow-auto bg-muted/20">
              <div 
                className="flex items-center justify-center min-h-[300px]"
                style={{ 
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.2s ease'
                }}
              >
                <img 
                  src={imageUrl} 
                  alt={imageName}
                  className="max-w-full h-auto rounded-lg shadow-md"
                />
              </div>
            </div>
            {/* Zoom controls */}
            <div className="p-4 border-t border-border flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomOut}
                disabled={zoom <= 25}
                className="h-8 w-8"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Slider
                value={[zoom]}
                onValueChange={(value) => setZoom(value[0])}
                min={25}
                max={200}
                step={5}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomIn}
                disabled={zoom >= 200}
                className="h-8 w-8"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground w-12 text-right">{zoom}%</span>
            </div>
          </div>

          {/* Extracted Text Section */}
          <div className="flex flex-col">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Extracted Text</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onDownloadText(extractedText)}
                  className="h-8 w-8 shadow-sm hover:shadow-md"
                >
                  <Download className="h-4 w-4" />
                </Button>
                <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => onCopyText(extractedText)}
                      className="h-8 w-8 shadow-sm hover:shadow-md"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="bg-green-600 text-white">
                    <p>Copied!</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
            <div className="flex-1 p-4 overflow-auto bg-muted/20">
              <div className="text-sm text-muted-foreground mb-2">{imageName}</div>
              <div className="font-mono text-sm whitespace-pre-wrap text-foreground leading-relaxed">
                {extractedText}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompareModal;
