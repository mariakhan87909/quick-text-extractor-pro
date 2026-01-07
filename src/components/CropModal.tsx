import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Lightbulb, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { CropArea, ImageFile } from '@/types/ImageTypes';
interface CropModalProps {
  isOpen: boolean;
  onClose: () => void;
  image: ImageFile | null;
  onCropComplete: (croppedFile: File) => void;
}

const CONTAINER_WIDTH = 850;
const CONTAINER_HEIGHT = 420;

const CropModal: React.FC<CropModalProps> = ({
  isOpen,
  onClose,
  image,
  onCropComplete
}) => {
  const [cropArea, setCropArea] = useState<CropArea>({
    x: 50,
    y: 50,
    width: 200,
    height: 200
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string>('');
  const [dragStart, setDragStart] = useState({
    x: 0,
    y: 0
  });
  const [imageContainerRef, setImageContainerRef] = useState<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const {
    toast
  } = useToast();

  // Mouse wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(prev => Math.max(0.5, Math.min(3, prev + delta)));
  }, []);

  // Pinch-to-zoom for touch devices
  const getTouchDistance = (touches: React.TouchList) => {
    if (touches.length < 2) return null;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const distance = getTouchDistance(e.touches);
      setLastTouchDistance(distance);
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchDistance !== null) {
      e.preventDefault();
      const distance = getTouchDistance(e.touches);
      if (distance !== null) {
        const scale = distance / lastTouchDistance;
        setZoom(prev => Math.max(0.5, Math.min(3, prev * scale)));
        setLastTouchDistance(distance);
      }
    }
  }, [lastTouchDistance]);

  const handleTouchEnd = useCallback(() => {
    setLastTouchDistance(null);
  }, []);

  const resetCropArea = () => {
    setCropArea({
      x: CONTAINER_WIDTH * 0.1,
      y: CONTAINER_HEIGHT * 0.1,
      width: CONTAINER_WIDTH * 0.8,
      height: CONTAINER_HEIGHT * 0.8
    });
  };
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, handle?: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!imageContainerRef) return;
    const rect = imageContainerRef.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;
    const startX = clientX - rect.left;
    const startY = clientY - rect.top;
    if (handle) {
      setIsResizing(true);
      setResizeHandle(handle);
    } else {
      setIsDragging(true);
      setDragStart({
        x: startX - cropArea.x,
        y: startY - cropArea.y
      });
    }
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!imageContainerRef || !isDragging && !isResizing) return;
    const rect = imageContainerRef.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    if (isDragging) {
      const newX = currentX - dragStart.x;
      const newY = currentY - dragStart.y;
      const maxX = rect.width - cropArea.width;
      const maxY = rect.height - cropArea.height;
      setCropArea(prev => ({
        ...prev,
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      }));
    } else if (isResizing) {
      setCropArea(prev => {
        let newArea = {
          ...prev
        };
        switch (resizeHandle) {
          case 'se':
            newArea.width = Math.max(50, currentX - prev.x);
            newArea.height = Math.max(50, currentY - prev.y);
            break;
          case 'sw':
            const newWidth = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = newWidth;
            newArea.height = Math.max(50, currentY - prev.y);
            break;
          case 'ne':
            newArea.width = Math.max(50, currentX - prev.x);
            const newHeight = Math.max(50, prev.y + prev.height - currentY);
            newArea.y = Math.max(0, currentY);
            newArea.height = newHeight;
            break;
          case 'nw':
            const newW = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = newW;
            const newH = Math.max(50, prev.y + prev.height - currentY);
            newArea.y = Math.max(0, currentY);
            newArea.height = newH;
            break;
          case 'e':
            newArea.width = Math.max(50, currentX - prev.x);
            break;
          case 'w':
            const wWidth = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = wWidth;
            break;
          case 'n':
            newArea.height = Math.max(50, prev.y + prev.height - currentY);
            newArea.y = Math.max(0, currentY);
            break;
          case 's':
            newArea.height = Math.max(50, currentY - prev.y);
            break;
        }
        const maxX = rect.width - newArea.width;
        const maxY = rect.height - newArea.height;
        newArea.x = Math.max(0, Math.min(newArea.x, maxX));
        newArea.y = Math.max(0, Math.min(newArea.y, maxY));
        return newArea;
      });
    }
  };
  const handlePointerUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle('');
  };
  const applyCrop = () => {
    if (!imageRef.current || !canvasRef.current || !image) {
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
    const processImage = () => {
      try {
        if (!imageContainerRef) return;
        const containerRect = imageContainerRef.getBoundingClientRect();
        const scaleX = img.naturalWidth / containerRect.width;
        const scaleY = img.naturalHeight / containerRect.height;
        const actualCropX = cropArea.x * scaleX;
        const actualCropY = cropArea.y * scaleY;
        const actualCropWidth = cropArea.width * scaleX;
        const actualCropHeight = cropArea.height * scaleY;
        canvas.width = actualCropWidth;
        canvas.height = actualCropHeight;
        ctx.drawImage(img, actualCropX, actualCropY, actualCropWidth, actualCropHeight, 0, 0, actualCropWidth, actualCropHeight);
        canvas.toBlob(blob => {
          if (blob) {
            const originalFile = image.file;
            const croppedFile = new File([blob], `cropped-${originalFile.name}`, {
              type: 'image/png'
            });
            onCropComplete(croppedFile);
            toast({
              title: "Success",
              description: "Image has been cropped successfully."
            });
            onClose();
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
    if (img.complete && img.naturalWidth > 0) {
      processImage();
    } else {
      img.onload = processImage;
    }
  };
  return <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        hideCloseButton 
        className="!left-0 !top-0 !translate-x-0 !translate-y-0 w-full h-full sm:!left-1/2 sm:!top-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2 sm:w-[90vw] sm:h-auto md:w-[85vw] lg:w-[900px] max-w-none sm:max-w-[950px] max-h-none sm:max-h-[90vh] overflow-hidden p-0 sm:p-4 md:p-6 rounded-none sm:rounded-lg"
      >
        {/* Desktop header */}
        <DialogHeader className="hidden sm:block space-y-2 pb-2">
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={onClose} className="flex items-center gap-1">
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Lightbulb className="h-4 w-4 text-yellow-500" />
              <span><strong>Quick Tip:</strong> For best results, crop image, make sure text is visible.</span>
            </div>
          </div>
        </DialogHeader>

        {/* Mobile header */}
        <div className="sm:hidden flex items-center justify-between p-2.5 border-b border-muted bg-background">
          <Button variant="ghost" size="sm" onClick={onClose} className="flex items-center gap-1 p-1.5 h-auto">
            <ChevronLeft className="h-4 w-4" />
            <span className="text-sm">Back</span>
          </Button>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Lightbulb className="h-3 w-3 text-yellow-500 flex-shrink-0" />
            <span className="text-[10px] leading-tight">Crop image, make sure text is visible</span>
          </div>
        </div>

        <DialogDescription className="sr-only">
          Crop the selected image by dragging the selection area and resizing using corner handles
        </DialogDescription>
        
        <div className="flex flex-col h-[calc(100%-60px)] sm:h-auto sm:space-y-4">
          {image && <div className="flex-1 flex justify-center items-center mx-auto w-full px-1 sm:px-2 py-2 sm:py-0">
              <div 
                ref={setImageContainerRef} 
                className="relative border-0 sm:border border-muted-foreground/20 rounded-none sm:rounded-xl overflow-hidden select-none touch-none shadow-none sm:shadow-sm w-full h-full sm:w-[90%] md:w-[85%] lg:w-auto sm:h-auto" 
                style={{ 
                  maxWidth: `${CONTAINER_WIDTH}px`, 
                  minHeight: '250px',
                  aspectRatio: `${CONTAINER_WIDTH} / ${CONTAINER_HEIGHT}`,
                  backgroundImage: 'linear-gradient(45deg, #e0e0e0 25%, transparent 25%), linear-gradient(-45deg, #e0e0e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e0e0e0 75%), linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)', 
                  backgroundSize: '16px 16px', 
                  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px', 
                  backgroundColor: '#f8f8f8' 
                }} 
                onPointerMove={handlePointerMove} 
                onPointerUp={handlePointerUp} 
                onPointerLeave={handlePointerUp}
                onWheel={handleWheel}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <img 
                  ref={imageRef} 
                  src={image.url} 
                  alt="Crop preview" 
                  className="w-full h-full object-contain block select-none transition-transform duration-200" 
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'center'
                  }} 
                  draggable={false} 
                />
                
                {/* Dark overlay outside crop area */}
                <div className="absolute inset-0 pointer-events-none" style={{
                  background: `linear-gradient(to right, rgba(0,0,0,0.5) ${cropArea.x}px, transparent ${cropArea.x}px, transparent ${cropArea.x + cropArea.width}px, rgba(0,0,0,0.5) ${cropArea.x + cropArea.width}px)`
                }}></div>
                <div className="absolute pointer-events-none" style={{
                  left: cropArea.x,
                  top: 0,
                  width: cropArea.width,
                  height: cropArea.y,
                  background: 'rgba(0,0,0,0.5)'
                }}></div>
                <div className="absolute pointer-events-none" style={{
                  left: cropArea.x,
                  top: cropArea.y + cropArea.height,
                  width: cropArea.width,
                  bottom: 0,
                  background: 'rgba(0,0,0,0.5)'
                }}></div>
                
                <div className="absolute border-2 border-white cursor-move select-none touch-none shadow-lg" style={{
              left: cropArea.x,
              top: cropArea.y,
              width: cropArea.width,
              height: cropArea.height
            }} onPointerDown={e => handlePointerDown(e)}>
                  {/* Grid lines */}
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {[...Array(9)].map((_, i) => <div key={i} className="border border-white/40"></div>)}
                  </div>
                  
                  {/* Center drag handle indicator */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                    <div className="bg-white/90 rounded-lg px-2 py-1 shadow-lg flex items-center gap-1">
                      <svg className="w-4 h-4 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l3 3 3-3M19 9l3 3-3 3M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0 -4 0" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Corner handles */}
                  <div className="absolute -top-1.5 -left-1.5 w-4 h-4 sm:w-4 sm:h-4 bg-gray-900 border border-white cursor-nw-resize hover:bg-gray-700 touch-none rounded-full shadow-md" onPointerDown={e => handlePointerDown(e, 'nw')}></div>
                  <div className="absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-4 sm:h-4 bg-gray-900 border border-white cursor-ne-resize hover:bg-gray-700 touch-none rounded-full shadow-md" onPointerDown={e => handlePointerDown(e, 'ne')}></div>
                  <div className="absolute -bottom-1.5 -left-1.5 w-4 h-4 sm:w-4 sm:h-4 bg-gray-900 border border-white cursor-sw-resize hover:bg-gray-700 touch-none rounded-full shadow-md" onPointerDown={e => handlePointerDown(e, 'sw')}></div>
                  <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 sm:w-4 sm:h-4 bg-gray-900 border border-white cursor-se-resize hover:bg-gray-700 touch-none rounded-full shadow-md" onPointerDown={e => handlePointerDown(e, 'se')}></div>
                  
                  {/* Edge handles */}
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-4 h-4 sm:w-4 sm:h-4 bg-gray-900 border border-white cursor-n-resize hover:bg-gray-700 touch-none rounded-full shadow-md" onPointerDown={e => handlePointerDown(e, 'n')}></div>
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-4 h-4 sm:w-4 sm:h-4 bg-gray-900 border border-white cursor-s-resize hover:bg-gray-700 touch-none rounded-full shadow-md" onPointerDown={e => handlePointerDown(e, 's')}></div>
                  <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-4 sm:h-4 bg-gray-900 border border-white cursor-w-resize hover:bg-gray-700 touch-none rounded-full shadow-md" onPointerDown={e => handlePointerDown(e, 'w')}></div>
                  <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-4 sm:h-4 bg-gray-900 border border-white cursor-e-resize hover:bg-gray-700 touch-none rounded-full shadow-md" onPointerDown={e => handlePointerDown(e, 'e')}></div>
                </div>
              </div>
            </div>}
          
          {/* Mobile: Only crop button centered at bottom */}
          <div className="sm:hidden p-4 pb-6">
            <Button onClick={applyCrop} className="w-full py-6 text-lg bg-gray-900 hover:bg-black text-white rounded-xl">
              Crop Image
            </Button>
          </div>

          {/* Desktop: Both buttons */}
          <div className="hidden sm:flex justify-center space-x-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={applyCrop} className="px-8 bg-gray-900 hover:bg-black text-white">
              Crop Image
            </Button>
          </div>
        </div>
        
        <canvas ref={canvasRef} className="hidden" />
      </DialogContent>
    </Dialog>;
};
export default CropModal;