import React, { useRef, useState, useEffect, memo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Upload, Paperclip, Plus, Link as LinkIcon, Image, Camera, Loader2, ArrowRight, Lock, Info, AlertTriangle, FileText, ClipboardList } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import uploadIcon from '@/assets/upload-tool-home-icon.svg';
import { 
  processUploadedFile, 
  isPdfContentType, 
  FILE_ACCEPT, 
  SUPPORTED_FORMATS,
  convertPdfToImages
} from '@/utils/fileConversion';

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
  onMultipleImagesSelect?: (files: File[]) => void;
  isMinimal?: boolean;
  ocrMode?: 'simple' | 'formatted';
  onOcrModeChange?: (mode: 'simple' | 'formatted') => void;
  preserveFormatting?: boolean;
  onPreserveFormattingChange?: (value: boolean) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageSelect,
  onMultipleImagesSelect,
  isMinimal = false,
  ocrMode = 'simple',
  onOcrModeChange,
  preserveFormatting = true,
  onPreserveFormattingChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const cameraClickedRef = useRef<boolean>(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isLoadingUrl, setIsLoadingUrl] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [conversionMessage, setConversionMessage] = useState('');
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorTitle, setErrorTitle] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showFormatTooltip, setShowFormatTooltip] = useState(false);
  const [isPastingFromClipboard, setIsPastingFromClipboard] = useState(false);
  const { toast } = useToast();

  // Handle paste from clipboard
  const handlePasteFromClipboard = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    
    if (isPastingFromClipboard) return;
    setIsPastingFromClipboard(true);

    try {
      // Check if clipboard API is available
      if (!navigator.clipboard || !navigator.clipboard.read) {
        toast({
          title: "Clipboard not supported",
          description: "Your browser doesn't support clipboard access. Try Ctrl+V instead.",
          variant: "destructive"
        });
        setIsPastingFromClipboard(false);
        return;
      }

      const clipboardItems = await navigator.clipboard.read();
      let foundImage = false;

      for (const item of clipboardItems) {
        // Check for image types
        const imageType = item.types.find(type => type.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          const extension = imageType.split('/')[1] || 'png';
          const file = new File([blob], `pasted-image-${Date.now()}.${extension}`, { type: imageType });
          
          onImageSelect(file);
          foundImage = true;
          
          toast({
            title: "Image pasted",
            description: "Image from clipboard ready for extraction",
            variant: "default"
          });
          break;
        }
      }

      if (!foundImage) {
        toast({
          title: "No image found",
          description: "No image found in clipboard. Copy an image first.",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      console.error('Clipboard paste error:', error);
      
      // Handle permission denied
      if (error.name === 'NotAllowedError') {
        toast({
          title: "Permission denied",
          description: "Please allow clipboard access or use Ctrl+V to paste.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Paste failed",
          description: "Could not read from clipboard. Try Ctrl+V instead.",
          variant: "destructive"
        });
      }
    } finally {
      setIsPastingFromClipboard(false);
    }
  };

  // Global paste event listener
  useEffect(() => {
    const handleGlobalPaste = async (e: ClipboardEvent) => {
      // Only handle if there are image items
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const blob = item.getAsFile();
          if (blob) {
            const file = new File([blob], `pasted-image-${Date.now()}.${item.type.split('/')[1] || 'png'}`, { type: item.type });
            onImageSelect(file);
            toast({
              title: "Image pasted",
              description: "Image from clipboard ready for extraction",
              variant: "default"
            });
          }
          break;
        }
      }
    };

    document.addEventListener('paste', handleGlobalPaste);
    return () => document.removeEventListener('paste', handleGlobalPaste);
  }, [onImageSelect, toast]);

  // Auto-hide tooltip after 5 seconds
  useEffect(() => {
    if (showFormatTooltip) {
      const timer = setTimeout(() => {
        setShowFormatTooltip(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showFormatTooltip]);
  
  const handleCameraCapture = (e: React.MouseEvent) => {
    e.stopPropagation();

    // Prevent multiple rapid clicks
    if (cameraClickedRef.current) return;
    cameraClickedRef.current = true;

    // Create a fresh input element dynamically - helps bypass some browser picker behavior
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    input.style.display = 'none';

    const cleanup = () => {
      cameraClickedRef.current = false;
      if (input.parentNode) {
        input.parentNode.removeChild(input);
      }
    };

    input.onchange = (event) => {
      const files = (event.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        onImageSelect(files[0]);
      }
      cleanup();
    };

    // Handle cancel - when user returns without selecting
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // Small delay to allow onchange to fire first if a file was selected
        setTimeout(() => {
          cleanup();
          document.removeEventListener('visibilitychange', handleVisibilityChange);
          window.removeEventListener('focus', handleFocus);
        }, 300);
      }
    };

    const handleFocus = () => {
      setTimeout(() => {
        cleanup();
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('focus', handleFocus);
      }, 300);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    // Fallback cleanup
    setTimeout(cleanup, 60000);

    document.body.appendChild(input);
    input.click();
  };

  // Clipboard paste support
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const file = new File([blob], `pasted-image-${Date.now()}.png`, {
              type: blob.type
            });
            onImageSelect(file);
            toast({
              title: "Image pasted",
              description: "Image successfully pasted from clipboard",
            });
            event.preventDefault();
            break;
          }
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [onImageSelect, toast]);

  const handleFileWithConversion = async (file: File) => {
    setIsConverting(true);
    try {
      const result = await processUploadedFile(file, (msg) => {
        setConversionMessage(msg);
      });
      
      if (result.wasConverted) {
        if (result.conversionType === 'pdf') {
          toast({
            title: "PDF converted",
            description: `Converted ${result.files.length} page(s) to images`,
          });
        } else if (result.conversionType === 'heic') {
          toast({
            title: "HEIC converted",
            description: "Image converted to JPEG format",
          });
        }
      }
      
      if (result.files.length > 1 && onMultipleImagesSelect) {
        onMultipleImagesSelect(result.files);
      } else if (result.files.length === 1) {
        onImageSelect(result.files[0]);
      }
    } catch (error) {
      console.error('File conversion error:', error);
      showError('Conversion Failed', error instanceof Error ? error.message : 'Failed to process the file. Please try a different format.');
    } finally {
      setIsConverting(false);
      setConversionMessage('');
    }
  };

  const handleMultipleFilesWithConversion = async (files: File[]) => {
    setIsConverting(true);
    const allConvertedFiles: File[] = [];
    
    try {
      for (const file of files) {
        setConversionMessage(`Processing ${file.name}...`);
        const result = await processUploadedFile(file, (msg) => {
          setConversionMessage(msg);
        });
        allConvertedFiles.push(...result.files);
      }
      
      if (allConvertedFiles.length > 0) {
        if (onMultipleImagesSelect && allConvertedFiles.length > 1) {
          onMultipleImagesSelect(allConvertedFiles);
        } else if (allConvertedFiles.length === 1) {
          onImageSelect(allConvertedFiles[0]);
        }
        
        toast({
          title: "Files processed",
          description: `${allConvertedFiles.length} image(s) ready for extraction`,
        });
      }
    } catch (error) {
      console.error('Files conversion error:', error);
      showError('Conversion Failed', error instanceof Error ? error.message : 'Failed to process some files.');
    } finally {
      setIsConverting(false);
      setConversionMessage('');
    }
  };

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      if (files.length > 1) {
        await handleMultipleFilesWithConversion(Array.from(files));
      } else {
        await handleFileWithConversion(files[0]);
      }
    }
    // Reset input value to allow re-upload of same file
    if (event.target) {
      event.target.value = '';
    }
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      if (files.length > 1) {
        await handleMultipleFilesWithConversion(Array.from(files));
      } else {
        await handleFileWithConversion(files[0]);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleUploadAreaClick = () => {
    fileInputRef.current?.click();
  };

  const showError = (title: string, message: string) => {
    setErrorTitle(title);
    setErrorMessage(message);
    setShowErrorDialog(true);
  };

  const handleTryAnotherUrl = () => {
    setShowErrorDialog(false);
    setImageUrl('');
  };

  const validateAndFetchImage = async (url: string): Promise<boolean> => {
    // Validate URL format
    try {
      new URL(url);
    } catch {
      showError('Invalid URL', 'Please enter a valid URL starting with http:// or https://');
      return false;
    }

    try {
      const response = await fetch(url, { mode: 'cors' });
      
      if (!response.ok) {
        showError('Image Not Accessible', 'Unable to fetch the image. The URL may be blocked, expired, or the file doesn\'t exist.');
        return false;
      }

      const contentType = response.headers.get('content-type');
      const blob = await response.blob();
      
      // Check if it's a PDF
      if (isPdfContentType(contentType) || url.toLowerCase().endsWith('.pdf')) {
        setIsConverting(true);
        setConversionMessage('Converting PDF to images...');
        try {
          const pdfFile = new File([blob], 'document-from-url.pdf', { type: 'application/pdf' });
          const imageFiles = await convertPdfToImages(pdfFile, (current, total) => {
            setConversionMessage(`Converting PDF page ${current}/${total}...`);
          });
          
          if (imageFiles.length > 1 && onMultipleImagesSelect) {
            onMultipleImagesSelect(imageFiles);
          } else if (imageFiles.length === 1) {
            onImageSelect(imageFiles[0]);
          }
          
          toast({
            title: "PDF converted",
            description: `Converted ${imageFiles.length} page(s) to images`,
          });
          return true;
        } catch (error) {
          showError('PDF Conversion Failed', 'Failed to convert the PDF. Please try a different file.');
          return false;
        } finally {
          setIsConverting(false);
          setConversionMessage('');
        }
      }
      
      // Check if it's an image
      if (!contentType || (!contentType.startsWith('image/') && !isPdfContentType(contentType))) {
        showError('Unsupported File', 'Only image and PDF URLs are supported. Please try a direct link (JPG, PNG, WEBP, GIF, PDF).');
        return false;
      }

      if (!blob.type.startsWith('image/')) {
        showError('Unsupported File', 'The URL does not point to a valid image file.');
        return false;
      }

      const file = new File([blob], 'image-from-url.jpg', { type: blob.type });
      await handleFileWithConversion(file);
      return true;
    } catch (error) {
      console.error('Error loading file from URL:', error);
      showError('File Not Accessible', 'Unable to fetch the file. The URL may be blocked by CORS policy, expired, or the file doesn\'t exist.');
      return false;
    }
  };

  const handleUrlSubmit = async () => {
    if (!imageUrl.trim()) return;
    setIsLoadingUrl(true);
    
    const success = await validateAndFetchImage(imageUrl.trim());
    
    if (success) {
      setShowUrlInput(false);
      setImageUrl('');
      toast({
        title: "Image loaded",
        description: "Image successfully loaded from URL",
      });
    }
    
    setIsLoadingUrl(false);
  };

  const handleMobileUrlPrompt = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = window.prompt('Enter Image URL');
    if (url && url.trim()) {
      handleUrlSubmitFromPrompt(url.trim());
    }
  };

  const handleUrlSubmitFromPrompt = async (url: string) => {
    toast({
      title: "Loading image...",
      description: "Please wait while we fetch the image",
    });
    
    const success = await validateAndFetchImage(url);
    
    if (success) {
      toast({
        title: "Image loaded",
        description: "Image successfully loaded from URL",
      });
    }
  };


  if (isMinimal) {
    return <div className="w-full max-w-4xl mx-auto mb-4 px-4 sm:px-6">
        <div className="bg-background border-2 border-dashed border-blue-500 hover:border-blue-600 dark:border-blue-400 dark:hover:border-blue-500 rounded-lg p-4 md:p-6 text-center hover:bg-accent/30 dark:hover:bg-accent/20 transition-all duration-200 group" onDrop={handleDrop} onDragOver={handleDragOver}>
          
          {/* Mobile/Tablet buttons - inside box */}
          <div className="grid grid-cols-3 gap-2 mb-4 lg:hidden">
            <Button 
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }} 
              className="bg-blue-600 hover:bg-blue-700 text-white w-full h-10"
            >
              <Image className="h-4 w-4 mr-1" />
              <span className="text-xs">Choose</span>
            </Button>
            <Button 
              onClick={handleCameraCapture} 
              className="bg-blue-600 hover:bg-blue-700 text-white w-full h-10"
            >
              <Camera className="h-4 w-4 mr-1" />
              <span className="text-xs">Camera</span>
            </Button>
            <Button 
              onClick={handleMobileUrlPrompt} 
              variant="outline" 
              className="w-full h-10"
            >
              <LinkIcon className="h-4 w-4 mr-1" />
              <span className="text-xs">URL</span>
            </Button>
          </div>

          {/* Desktop view - clickable drag-drop */}
          <div className="hidden lg:flex items-center justify-center space-x-3 cursor-pointer" onClick={handleUploadAreaClick}>
            <Upload className="h-5 w-5 text-blue-500 dark:text-blue-400 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
            <p className="text-sm font-medium text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
              Add more images or <span className="text-blue-500 dark:text-blue-400 font-semibold">Browse</span>
            </p>
          </div>
          
          <input ref={fileInputRef} type="file" accept={FILE_ACCEPT} multiple onChange={handleImageSelect} className="hidden" />
          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />
        </div>
      </div>;
  }

  return <div className="w-full max-w-7xl mx-auto px-4 sm:px-6">
      <div className="bg-background border-2 border-dashed border-[#7D1AE8] hover:border-[#6B15C7] dark:border-[#7D1AE8] dark:hover:border-[#9B4DED] rounded-lg p-4 text-center hover:bg-accent/30 dark:hover:bg-accent/20 transition-all duration-200 cursor-pointer group shadow-sm" onDrop={handleDrop} onDragOver={handleDragOver} onClick={handleUploadAreaClick}>
        <div className="space-y-4">
          <div className="group-hover:scale-105 transition-transform duration-200">
            <img src={uploadIcon} alt="Upload" className="mx-auto h-24 w-24 opacity-70 group-hover:opacity-100 transition-opacity duration-200" />
          </div>
          <div>
            <p className="text-lg font-medium text-foreground group-hover:text-[#7D1AE8] dark:group-hover:text-[#9B4DED] transition-colors duration-200">
              Drag and drop files, <span className="text-[#7D1AE8] dark:text-[#9B4DED] font-semibold">Browse</span>, or <Paperclip className="inline h-4 w-4" />
            </p>
            <p className="text-muted-foreground text-sm mt-2">
              Upload images or PDFs to convert them to text
            </p>
          </div>
        </div>
        
        <input ref={fileInputRef} type="file" accept={FILE_ACCEPT} multiple onChange={handleImageSelect} className="hidden" />
        
        <div className="flex flex-col items-center gap-3 mt-6">
          <div className="flex justify-center items-center gap-3">
            <Button onClick={e => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }} className="px-8 py-2 bg-[#7D1AE8] hover:bg-[#6B15C7] dark:bg-[#7D1AE8] dark:hover:bg-[#6B15C7] text-white font-medium rounded-lg shadow-sm transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95">
              <Upload className="h-4 w-4 mr-2" />
              Browse
            </Button>
            
            {/* URL button - Desktop toggles input below */}
            <TooltipProvider delayDuration={0}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    onClick={e => {
                      e.stopPropagation();
                      setShowUrlInput(!showUrlInput);
                      if (showUrlInput) setImageUrl('');
                    }} 
                    variant="outline" 
                    size="icon" 
                    className={`h-10 w-10 border-2 border-[#7D1AE8] hover:border-[#6B15C7] hidden lg:flex rounded-lg transition-all duration-200 hover:scale-110 hover:bg-[#7D1AE8]/10 active:scale-95 ${showUrlInput ? 'bg-[#7D1AE8]/10 dark:bg-[#7D1AE8]/20' : ''}`}
                  >
                    <LinkIcon className="h-4 w-4 text-[#7D1AE8]" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-black text-white border-black">
                  <span className="text-sm">Load from URL</span>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            {/* Mobile/Tablet URL button - uses native prompt */}
            <Button 
              onClick={handleMobileUrlPrompt}
              variant="outline" 
              size="icon" 
              className="h-10 w-10 border-2 border-[#7D1AE8] hover:border-[#6B15C7] lg:hidden rounded-lg transition-all duration-200 hover:scale-110 hover:bg-[#7D1AE8]/10 active:scale-95"
            >
              <LinkIcon className="h-4 w-4 text-[#7D1AE8]" />
            </Button>
            
            {/* Camera button - only on mobile/tablet */}
            <Button 
              onClick={handleCameraCapture} 
              variant="outline" 
              size="icon" 
              className="h-10 w-10 border-2 border-[#7D1AE8] hover:border-[#6B15C7] lg:hidden rounded-lg transition-all duration-200 hover:scale-110 hover:bg-[#7D1AE8]/10 active:scale-95"
            >
              <Camera className="h-4 w-4 text-[#7D1AE8]" />
            </Button>
            
            {/* Paste from Clipboard button - Desktop */}
            <TooltipProvider delayDuration={0}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    onClick={handlePasteFromClipboard}
                    disabled={isPastingFromClipboard}
                    variant="outline" 
                    size="icon" 
                    className="hidden lg:flex h-10 w-10 border-2 border-[#7D1AE8] hover:border-[#6B15C7] rounded-lg transition-all duration-200 hover:scale-110 hover:bg-[#7D1AE8]/10 active:scale-95"
                  >
                    {isPastingFromClipboard ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#7D1AE8]" />
                    ) : (
                      <ClipboardList className="h-4 w-4 text-[#7D1AE8]" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-black text-white border-black">
                  <span className="text-sm">Paste from Clipboard (or Ctrl+V)</span>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            {/* Paste from Clipboard button - Mobile/Tablet */}
            <Button 
              onClick={handlePasteFromClipboard}
              disabled={isPastingFromClipboard}
              variant="outline" 
              size="icon" 
              className="h-10 w-10 border-2 border-[#7D1AE8] hover:border-[#6B15C7] lg:hidden rounded-lg transition-all duration-200 hover:scale-110 hover:bg-[#7D1AE8]/10 active:scale-95"
            >
              {isPastingFromClipboard ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#7D1AE8]" />
              ) : (
                <ClipboardList className="h-4 w-4 text-[#7D1AE8]" />
              )}
            </Button>
          </div>
          
          {/* URL input below buttons - Desktop only */}
          <div 
            className={`hidden lg:flex items-center gap-2 overflow-hidden transition-all duration-300 ease-in-out ${
              showUrlInput ? 'max-h-12 opacity-100 mt-2' : 'max-h-0 opacity-0'
            }`}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-1 bg-background border border-muted-foreground/30 rounded-md px-3 py-1">
              <LinkIcon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <Input 
                type="url" 
                placeholder="Enter your URL" 
                value={imageUrl} 
                onChange={e => setImageUrl(e.target.value)} 
                onClick={e => e.stopPropagation()}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    handleUrlSubmit();
                  }
                  if (e.key === 'Escape') {
                    setShowUrlInput(false);
                    setImageUrl('');
                  }
                }}
                className="w-56 h-8 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 px-2"
                autoFocus={showUrlInput}
              />
              <Button
                onClick={e => {
                  e.stopPropagation();
                  handleUrlSubmit();
                }}
                disabled={isLoadingUrl || !imageUrl.trim()}
                size="icon"
                className="h-7 w-7 bg-blue-600 hover:bg-blue-700 text-white flex-shrink-0 rounded-full"
              >
                {isLoadingUrl ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
              </Button>
            </div>
          </div>
        </div>
        
        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />


        {/* Footer row with privacy and supported files */}
        <div className="mt-8 flex items-center justify-between">
          {/* Left - Privacy text */}
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <div className="flex items-center justify-center h-5 w-5 rounded-full bg-black flex-shrink-0">
              <Lock className="h-3 w-3 text-white" />
            </div>
            <span className="text-[10px] lg:text-xs">Your privacy is protected. No data is transmitted or stored.</span>
          </div>
          
          {/* Right - Supported files with tooltip - desktop only */}
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="hidden lg:flex items-center gap-1 text-muted-foreground cursor-help">
                  <span className="text-xs">Supported Files</span>
                  <Info className="h-3.5 w-3.5" />
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-black text-white border-black">
                <span className="text-sm">JPG, PNG, WEBP, GIF, JFIF, HEIC, PDF</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Conversion Loading Overlay */}
      {isConverting && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 flex flex-col items-center gap-4 max-w-sm mx-4 shadow-xl">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            <div className="text-center">
              <p className="font-medium text-foreground">Processing File</p>
              <p className="text-sm text-muted-foreground mt-1">{conversionMessage || 'Please wait...'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Dialog */}
      <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <DialogContent className="sm:max-w-md max-w-[90vw] mx-4 rounded-lg">
          {/* Warning Image Graphic */}
          <div className="flex justify-center pt-2">
            <div className="relative bg-blue-50 dark:bg-blue-950/30 rounded-lg p-6">
              {/* Broken Image Icon */}
              <svg width="80" height="70" viewBox="0 0 80 70" className="text-blue-400 dark:text-blue-500">
                {/* Image frame */}
                <rect x="8" y="8" width="54" height="44" rx="4" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2"/>
                {/* Mountain shapes */}
                <path d="M12 44 L24 30 L32 38 L44 24 L58 44 Z" fill="currentColor" fillOpacity="0.4"/>
                {/* Sun circle */}
                <circle cx="22" cy="20" r="6" fill="currentColor" fillOpacity="0.5"/>
                {/* Crack/break lines */}
                <path d="M35 8 L38 20 L32 28 L40 36 L36 52" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                {/* Decorative lines outside */}
                <path d="M66 16 L72 12 M68 22 L76 20 M66 28 L72 30" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              {/* Warning Triangle Overlay */}
              <div className="absolute -bottom-2 -left-2 bg-white dark:bg-gray-800 rounded-full p-1 shadow-md">
                <div className="bg-red-500 rounded-sm p-1.5">
                  <AlertTriangle className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
          </div>
          
          {/* Title & Message */}
          <div className="text-center space-y-2 pt-2">
            <h3 className="text-lg font-semibold text-red-600 dark:text-red-500">
              {errorTitle}
            </h3>
            <p className="text-sm text-muted-foreground">
              {errorMessage}
            </p>
          </div>
          
          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 pt-4">
            <Button 
              variant="outline" 
              onClick={() => setShowErrorDialog(false)}
              className="w-full sm:w-1/2"
            >
              Close
            </Button>
            <Button 
              onClick={handleTryAnotherUrl}
              className="w-full sm:w-1/2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Try Another URL
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>;
};

export default memo(ImageUpload);