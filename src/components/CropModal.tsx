
import React, { useState, useRef } from 'react';
import { X, Lightbulb, ZoomIn, ZoomOut, RotateCw, Lock, Unlock, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { CropArea, ImageFile } from '@/types/ImageTypes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CropModalProps {
  isOpen: boolean;
  onClose: () => void;
  image: ImageFile | null;
  onCropComplete: (croppedFile: File) => void;
}

const CropModal: React.FC<CropModalProps> = ({ isOpen, onClose, image, onCropComplete }) => {
  const [cropArea, setCropArea] = useState<CropArea>({ x: 50, y: 50, width: 200, height: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string>('');
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageContainerRef, setImageContainerRef] = useState<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspectLocked, setAspectLocked] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const { toast } = useToast();

  const resetCropArea = () => {
    if (!imageContainerRef) return;
    const rect = imageContainerRef.getBoundingClientRect();
    setCropArea({
      x: rect.width * 0.1,
      y: rect.height * 0.1,
      width: rect.width * 0.8,
      height: rect.height * 0.8
    });
  };

  const setAspectRatioPreset = (ratio: string) => {
    if (!imageContainerRef) return;
    const rect = imageContainerRef.getBoundingClientRect();
    
    let newRatio: number | null = null;
    let newWidth = cropArea.width;
    let newHeight = cropArea.height;
    
    switch (ratio) {
      case 'free':
        newRatio = null;
        setAspectLocked(false);
        break;
      case '1:1':
        newRatio = 1;
        newHeight = newWidth;
        setAspectLocked(true);
        break;
      case '4:3':
        newRatio = 4 / 3;
        newHeight = newWidth / newRatio;
        setAspectLocked(true);
        break;
      case '16:9':
        newRatio = 16 / 9;
        newHeight = newWidth / newRatio;
        setAspectLocked(true);
        break;
      case '3:4':
        newRatio = 3 / 4;
        newHeight = newWidth / newRatio;
        setAspectLocked(true);
        break;
    }
    
    setAspectRatio(newRatio);
    
    // Adjust if it goes out of bounds
    const maxHeight = rect.height - cropArea.y;
    if (newHeight > maxHeight) {
      newHeight = maxHeight;
      if (newRatio) newWidth = newHeight * newRatio;
    }
    
    setCropArea(prev => ({ ...prev, width: newWidth, height: newHeight }));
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
    if (!imageContainerRef || (!isDragging && !isResizing)) return;
    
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
        let newArea = { ...prev };
        
        switch (resizeHandle) {
          case 'se':
            newArea.width = Math.max(50, currentX - prev.x);
            if (aspectLocked && aspectRatio) {
              newArea.height = newArea.width / aspectRatio;
            } else {
              newArea.height = Math.max(50, currentY - prev.y);
            }
            break;
          case 'sw':
            const newWidth = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = newWidth;
            if (aspectLocked && aspectRatio) {
              newArea.height = newArea.width / aspectRatio;
            } else {
              newArea.height = Math.max(50, currentY - prev.y);
            }
            break;
          case 'ne':
            newArea.width = Math.max(50, currentX - prev.x);
            if (aspectLocked && aspectRatio) {
              const newHeight = newArea.width / aspectRatio;
              newArea.y = prev.y + prev.height - newHeight;
              newArea.height = newHeight;
            } else {
              const newHeight = Math.max(50, prev.y + prev.height - currentY);
              newArea.y = Math.max(0, currentY);
              newArea.height = newHeight;
            }
            break;
          case 'nw':
            const newW = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = newW;
            if (aspectLocked && aspectRatio) {
              const newH = newArea.width / aspectRatio;
              newArea.y = prev.y + prev.height - newH;
              newArea.height = newH;
            } else {
              const newH = Math.max(50, prev.y + prev.height - currentY);
              newArea.y = Math.max(0, currentY);
              newArea.height = newH;
            }
            break;
          case 'e':
            newArea.width = Math.max(50, currentX - prev.x);
            if (aspectLocked && aspectRatio) {
              newArea.height = newArea.width / aspectRatio;
            }
            break;
          case 'w':
            const wWidth = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = wWidth;
            if (aspectLocked && aspectRatio) {
              newArea.height = newArea.width / aspectRatio;
            }
            break;
          case 'n':
            if (aspectLocked && aspectRatio) {
              const nHeight = Math.max(50, prev.y + prev.height - currentY);
              newArea.y = Math.max(0, currentY);
              newArea.height = nHeight;
              newArea.width = newArea.height * aspectRatio;
            } else {
              newArea.height = Math.max(50, prev.y + prev.height - currentY);
              newArea.y = Math.max(0, currentY);
            }
            break;
          case 's':
            newArea.height = Math.max(50, currentY - prev.y);
            if (aspectLocked && aspectRatio) {
              newArea.width = newArea.height * aspectRatio;
            }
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

        ctx.drawImage(
          img,
          actualCropX,
          actualCropY,
          actualCropWidth,
          actualCropHeight,
          0,
          0,
          actualCropWidth,
          actualCropHeight
        );

        canvas.toBlob((blob) => {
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-auto">
        <DialogHeader className="space-y-4 pb-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4 mr-1" />
              Close
            </Button>
            <DialogTitle className="text-center flex-1">Crop Image</DialogTitle>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1 rounded">
              <Lightbulb className="h-4 w-4" />
              <span className="hidden md:inline">Drag to move, handles to resize</span>
              <span className="md:hidden">Drag & resize</span>
            </div>
          </div>
          
          {/* Crop Controls */}
          <div className="flex flex-wrap items-center gap-3 justify-center">
            <Select onValueChange={setAspectRatioPreset} defaultValue="free">
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Aspect Ratio" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="1:1">1:1 Square</SelectItem>
                <SelectItem value="4:3">4:3</SelectItem>
                <SelectItem value="16:9">16:9</SelectItem>
                <SelectItem value="3:4">3:4 Portrait</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setAspectLocked(!aspectLocked);
                if (!aspectLocked && cropArea.width && cropArea.height) {
                  setAspectRatio(cropArea.width / cropArea.height);
                }
              }}
              disabled={!aspectRatio && !aspectLocked}
            >
              {aspectLocked ? <Lock className="h-4 w-4 mr-1" /> : <Unlock className="h-4 w-4 mr-1" />}
              <span className="hidden sm:inline">{aspectLocked ? 'Locked' : 'Unlocked'}</span>
            </Button>
            
            <div className="flex items-center space-x-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm px-2 min-w-[3rem] text-center">{Math.round(zoom * 100)}%</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoom(Math.min(3, zoom + 0.1))}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRotation((rotation + 90) % 360)}
            >
              <RotateCw className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Rotate</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={resetCropArea}
            >
              <Maximize2 className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          </div>
        </DialogHeader>
        <DialogDescription className="sr-only">
          Crop the selected image by dragging the selection area and resizing using corner handles
        </DialogDescription>
        
        <div className="space-y-4">
          {image && (
            <div className="flex justify-center overflow-auto">
              <div 
                ref={setImageContainerRef}
                className="relative border-2 border-dashed border-primary/30 rounded-lg overflow-hidden inline-block select-none touch-none"
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
              >
                <img 
                  ref={imageRef}
                  src={image.url} 
                  alt="Crop preview"
                  className="max-w-full max-h-[60vh] object-contain block select-none transition-transform duration-200"
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transformOrigin: 'center'
                  }}
                  draggable={false}
                />
                
                <div 
                  className="absolute border-2 border-primary bg-primary/20 cursor-move select-none touch-none backdrop-blur-[1px]"
                  style={{
                    left: cropArea.x,
                    top: cropArea.y,
                    width: cropArea.width,
                    height: cropArea.height,
                  }}
                  onPointerDown={(e) => handlePointerDown(e)}
                >
                  {/* Grid lines */}
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {[...Array(9)].map((_, i) => (
                      <div key={i} className="border border-white/30"></div>
                    ))}
                  </div>
                  
                  {/* Corner handles */}
                  <div 
                    className="absolute -top-3 -left-3 w-6 h-6 bg-primary border-2 border-white cursor-nw-resize hover:bg-primary/80 touch-none rounded-full shadow-lg"
                    onPointerDown={(e) => handlePointerDown(e, 'nw')}
                  ></div>
                  <div 
                    className="absolute -top-3 -right-3 w-6 h-6 bg-primary border-2 border-white cursor-ne-resize hover:bg-primary/80 touch-none rounded-full shadow-lg"
                    onPointerDown={(e) => handlePointerDown(e, 'ne')}
                  ></div>
                  <div 
                    className="absolute -bottom-3 -left-3 w-6 h-6 bg-primary border-2 border-white cursor-sw-resize hover:bg-primary/80 touch-none rounded-full shadow-lg"
                    onPointerDown={(e) => handlePointerDown(e, 'sw')}
                  ></div>
                  <div 
                    className="absolute -bottom-3 -right-3 w-6 h-6 bg-primary border-2 border-white cursor-se-resize hover:bg-primary/80 touch-none rounded-full shadow-lg"
                    onPointerDown={(e) => handlePointerDown(e, 'se')}
                  ></div>
                  
                  {/* Edge handles */}
                  <div 
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-4 bg-primary border border-white cursor-n-resize hover:bg-primary/80 touch-none rounded-full"
                    onPointerDown={(e) => handlePointerDown(e, 'n')}
                  ></div>
                  <div 
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-4 bg-primary border border-white cursor-s-resize hover:bg-primary/80 touch-none rounded-full"
                    onPointerDown={(e) => handlePointerDown(e, 's')}
                  ></div>
                  <div 
                    className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-8 bg-primary border border-white cursor-w-resize hover:bg-primary/80 touch-none rounded-full"
                    onPointerDown={(e) => handlePointerDown(e, 'w')}
                  ></div>
                  <div 
                    className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-8 bg-primary border border-white cursor-e-resize hover:bg-primary/80 touch-none rounded-full"
                    onPointerDown={(e) => handlePointerDown(e, 'e')}
                  ></div>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex justify-center space-x-4">
            <Button
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              onClick={applyCrop}
              className="px-8 bg-black hover:bg-gray-800 text-white"
            >
              Crop Image
            </Button>
          </div>
        </div>
        
        <canvas ref={canvasRef} className="hidden" />
      </DialogContent>
    </Dialog>
  );
};

export default CropModal;
