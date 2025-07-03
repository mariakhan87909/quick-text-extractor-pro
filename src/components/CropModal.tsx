
import React, { useState, useRef } from 'react';
import { X, Lightbulb } from 'lucide-react';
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

const CropModal: React.FC<CropModalProps> = ({ isOpen, onClose, image, onCropComplete }) => {
  const [cropArea, setCropArea] = useState<CropArea>({ x: 0, y: 0, width: 0, height: 0 });
  const [isCreatingSelection, setIsCreatingSelection] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string>('');
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectionStart, setSelectionStart] = useState({ x: 0, y: 0 });
  const [imageContainerRef, setImageContainerRef] = useState<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const { toast } = useToast();

  // Handle starting new selection or moving existing selection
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
      // Resizing existing selection
      setIsResizing(true);
      setResizeHandle(handle);
    } else if (cropArea.width > 0 && 
               startX >= cropArea.x && startX <= cropArea.x + cropArea.width &&
               startY >= cropArea.y && startY <= cropArea.y + cropArea.height) {
      // Moving existing selection
      setIsDragging(true);
      setDragStart({
        x: startX - cropArea.x,
        y: startY - cropArea.y
      });
    } else {
      // Creating new selection
      setIsCreatingSelection(true);
      setSelectionStart({ x: startX, y: startY });
      setCropArea({ x: startX, y: startY, width: 0, height: 0 });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!imageContainerRef || (!isCreatingSelection && !isDragging && !isResizing)) return;
    
    const rect = imageContainerRef.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    if (isCreatingSelection) {
      // Creating new selection area by dragging
      const width = Math.abs(currentX - selectionStart.x);
      const height = Math.abs(currentY - selectionStart.y);
      const x = Math.min(currentX, selectionStart.x);
      const y = Math.min(currentY, selectionStart.y);
      
      // Constrain to image boundaries
      const constrainedX = Math.max(0, Math.min(x, rect.width));
      const constrainedY = Math.max(0, Math.min(y, rect.height));
      const constrainedWidth = Math.min(width, rect.width - constrainedX);
      const constrainedHeight = Math.min(height, rect.height - constrainedY);
      
      setCropArea({
        x: constrainedX,
        y: constrainedY,
        width: constrainedWidth,
        height: constrainedHeight
      });
    } else if (isDragging) {
      // Moving existing selection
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
      // Resizing existing selection
      setCropArea(prev => {
        let newArea = { ...prev };
        
        switch (resizeHandle) {
          case 'se':
            newArea.width = Math.max(20, currentX - prev.x);
            newArea.height = Math.max(20, currentY - prev.y);
            break;
          case 'sw':
            const newWidth = Math.max(20, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = newWidth;
            newArea.height = Math.max(20, currentY - prev.y);
            break;
          case 'ne':
            const newHeight = Math.max(20, prev.y + prev.height - currentY);
            newArea.y = Math.max(0, currentY);
            newArea.width = Math.max(20, currentX - prev.x);
            newArea.height = newHeight;
            break;
          case 'nw':
            const newW = Math.max(20, prev.x + prev.width - currentX);
            const newH = Math.max(20, prev.y + prev.height - currentY);
            newArea.x = Math.max(0, currentX);
            newArea.y = Math.max(0, currentY);
            newArea.width = newW;
            newArea.height = newH;
            break;
        }
        
        // Constrain to image boundaries
        const maxX = rect.width - newArea.width;
        const maxY = rect.height - newArea.height;
        newArea.x = Math.max(0, Math.min(newArea.x, maxX));
        newArea.y = Math.max(0, Math.min(newArea.y, maxY));
        newArea.width = Math.min(newArea.width, rect.width - newArea.x);
        newArea.height = Math.min(newArea.height, rect.height - newArea.y);
        
        return newArea;
      });
    }
  };

  const handlePointerUp = () => {
    setIsCreatingSelection(false);
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle('');
  };

  const resetSelection = () => {
    setCropArea({ x: 0, y: 0, width: 0, height: 0 });
  };

  const applyCrop = () => {
    if (!imageRef.current || !canvasRef.current || !image || cropArea.width === 0 || cropArea.height === 0) {
      toast({
        title: "Error",
        description: "Please select an area to crop first.",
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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4 mr-1" />
              Back
            </Button>
          </div>
          <DialogTitle className="text-center flex-1">Crop Image</DialogTitle>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground bg-yellow-50 px-3 py-1 rounded">
            <Lightbulb className="h-4 w-4" />
            <span>Drag to select area, then crop</span>
          </div>
        </DialogHeader>
        <DialogDescription className="sr-only">
          Drag to create a selection area, then crop the selected portion of the image
        </DialogDescription>
        
        <div className="space-y-4">
          {image && (
            <div className="flex justify-center">
              <div 
                ref={setImageContainerRef}
                className="relative border-2 border-dashed border-blue-300 rounded-lg overflow-hidden inline-block select-none touch-none cursor-crosshair"
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                onPointerDown={handlePointerDown}
              >
                <img 
                  ref={imageRef}
                  src={image.url} 
                  alt="Crop preview"
                  className="max-w-full max-h-96 object-contain block select-none pointer-events-none"
                  draggable={false}
                />
                
                {/* Selection Area */}
                {cropArea.width > 0 && cropArea.height > 0 && (
                  <div 
                    className="absolute border-2 border-blue-500 bg-blue-500/20 select-none touch-none"
                    style={{
                      left: cropArea.x,
                      top: cropArea.y,
                      width: cropArea.width,
                      height: cropArea.height,
                      cursor: isDragging ? 'grabbing' : 'grab'
                    }}
                  >
                    {/* Inner border for better visibility */}
                    <div className="absolute inset-0 border border-white/50"></div>
                    
                    {/* Resize handles - only show when not creating selection */}
                    {!isCreatingSelection && (
                      <>
                        <div 
                          className="absolute -top-3 -left-3 w-6 h-6 bg-blue-500 border-2 border-white cursor-nw-resize hover:bg-blue-600 touch-none rounded-full"
                          onPointerDown={(e) => handlePointerDown(e, 'nw')}
                        ></div>
                        <div 
                          className="absolute -top-3 -right-3 w-6 h-6 bg-blue-500 border-2 border-white cursor-ne-resize hover:bg-blue-600 touch-none rounded-full"
                          onPointerDown={(e) => handlePointerDown(e, 'ne')}
                        ></div>
                        <div 
                          className="absolute -bottom-3 -left-3 w-6 h-6 bg-blue-500 border-2 border-white cursor-sw-resize hover:bg-blue-600 touch-none rounded-full"
                          onPointerDown={(e) => handlePointerDown(e, 'sw')}
                        ></div>
                        <div 
                          className="absolute -bottom-3 -right-3 w-6 h-6 bg-blue-500 border-2 border-white cursor-se-resize hover:bg-blue-600 touch-none rounded-full"
                          onPointerDown={(e) => handlePointerDown(e, 'se')}
                        ></div>
                      </>
                    )}
                  </div>
                )}

                {/* Overlay to darken non-selected areas */}
                {cropArea.width > 0 && cropArea.height > 0 && (
                  <>
                    {/* Top overlay */}
                    {cropArea.y > 0 && (
                      <div 
                        className="absolute top-0 left-0 right-0 bg-black/30 pointer-events-none"
                        style={{ height: cropArea.y }}
                      />
                    )}
                    {/* Left overlay */}
                    {cropArea.x > 0 && (
                      <div 
                        className="absolute left-0 bg-black/30 pointer-events-none"
                        style={{ 
                          top: cropArea.y,
                          width: cropArea.x,
                          height: cropArea.height
                        }}
                      />
                    )}
                    {/* Right overlay */}
                    <div 
                      className="absolute right-0 bg-black/30 pointer-events-none"
                      style={{ 
                        top: cropArea.y,
                        left: cropArea.x + cropArea.width,
                        right: 0,
                        height: cropArea.height
                      }}
                    />
                    {/* Bottom overlay */}
                    <div 
                      className="absolute bottom-0 left-0 right-0 bg-black/30 pointer-events-none"
                      style={{ 
                        top: cropArea.y + cropArea.height,
                        bottom: 0
                      }}
                    />
                  </>
                )}
              </div>
            </div>
          )}
          
          <div className="flex justify-center space-x-4">
            <Button
              variant="outline"
              onClick={resetSelection}
              disabled={cropArea.width === 0}
            >
              Reset Selection
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              onClick={applyCrop}
              disabled={cropArea.width === 0 || cropArea.height === 0}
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
