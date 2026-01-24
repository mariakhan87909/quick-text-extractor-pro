import React, { useState, memo, useCallback, useMemo, useRef } from 'react';
import { FileImage, Download, Copy, Trash2, Loader2, Crop, Expand, Shrink, RotateCcw, X, Share2, GitCompare, FileText, FileType, ChevronDown } from 'lucide-react';
import CompareModal from './CompareModal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useIsMobile } from '@/hooks/use-mobile';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { downloadAsTxt, downloadAsPdf, downloadAsWord } from '@/utils/downloadFormats';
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
  isSingleImage?: boolean;
  preserveFormatting?: boolean;
  onPreserveFormattingChange?: (value: boolean) => void;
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
  onStartOver,
  isSingleImage = false,
  preserveFormatting = false,
  onPreserveFormattingChange
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const isMobile = useIsMobile();
  const touchStartY = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle copy with highlight animation
  const handleCopyWithHighlight = useCallback((text: string) => {
    // Trigger highlight animation
    setIsHighlighted(true);
    
    // Select text in textarea if available
    if (textareaRef.current) {
      textareaRef.current.select();
    }
    
    // Call the original copy function
    onCopyText(text);
    
    // Remove highlight after 5 seconds
    setTimeout(() => {
      setIsHighlighted(false);
      // Deselect text
      if (textareaRef.current) {
        textareaRef.current.setSelectionRange(0, 0);
      }
    }, 5000);
  }, [onCopyText]);
  const truncateFilename = useCallback((filename: string, maxLength: number = 15) => {
    // On mobile/tablet, always use 10 characters max
    const limit = isMobile ? 10 : maxLength;
    if (filename.length <= limit) return filename;
    const ext = filename.lastIndexOf('.') > 0 ? filename.slice(filename.lastIndexOf('.')) : '';
    const nameWithoutExt = filename.slice(0, filename.lastIndexOf('.') > 0 ? filename.lastIndexOf('.') : filename.length);
    const availableChars = limit - ext.length - 3; // 3 for "..."
    if (availableChars <= 0) return filename.substring(0, limit - 3) + '...';
    return nameWithoutExt.substring(0, availableChars) + '...' + ext;
  }, [isMobile]);

  // Swipe gesture handlers for mobile - only on drag indicator
  const handleDragIndicatorTouchStart = useCallback((e: React.TouchEvent) => {
    if (isMobile && isSingleImage) {
      touchStartY.current = e.touches[0].clientY;
      e.stopPropagation(); // Prevent page scroll interference
    }
  }, [isMobile, isSingleImage]);
  const handleDragIndicatorTouchEnd = useCallback((e: React.TouchEvent) => {
    if (isMobile && isSingleImage && touchStartY.current !== null) {
      const touchEndY = e.changedTouches[0].clientY;
      const diff = touchStartY.current - touchEndY;

      // Swipe up to expand, swipe down to collapse (only on drag indicator)
      if (diff > 30 && !isExpanded) {
        setIsExpanded(true);
        // Haptic feedback on expand
        if (navigator.vibrate) navigator.vibrate(10);
      } else if (diff < -30 && isExpanded) {
        setIsExpanded(false);
        // Haptic feedback on collapse
        if (navigator.vibrate) navigator.vibrate(10);
      }
      touchStartY.current = null;
      e.stopPropagation();
    }
  }, [isMobile, isSingleImage, isExpanded]);

  // Calculate dynamic height based on text content - memoized
  const heightClass = useMemo(() => {
    if (!image.text) return 'h-32';
    const lineCount = image.text.split('\n').length;
    const charCount = image.text.length;

    // Estimate lines based on character count (roughly 80 chars per line)
    const estimatedLines = Math.max(lineCount, Math.ceil(charCount / 80));
    if (isExpanded) {
      // When expanded, calculate height to fit all content
      const lineHeight = 24; // approximate line height in pixels
      const padding = 24; // padding inside textarea
      const calculatedHeight = estimatedLines * lineHeight + padding;

      // Convert to Tailwind classes based on calculated height
      if (calculatedHeight <= 160) return 'h-40'; // 10rem
      if (calculatedHeight <= 240) return 'h-60'; // 15rem
      if (calculatedHeight <= 320) return 'h-80'; // 20rem
      if (calculatedHeight <= 384) return 'h-96'; // 24rem
      if (calculatedHeight <= 512) return 'h-[32rem]';
      if (calculatedHeight <= 640) return 'h-[40rem]';
      if (calculatedHeight <= 768) return 'h-[48rem]';
      return 'h-[56rem]'; // Maximum reasonable height
    } else {
      // Collapsed state - show reasonable preview
      if (charCount < 100) return 'h-20';
      if (charCount < 300) return 'h-32';
      return 'h-40';
    }
  }, [image.text, isExpanded]);
  const toggleExpand = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);
  return <Card className="p-6">
      <div className="space-y-4">
        {/* Show card-style interface when text hasn't been extracted yet */}
        {!image.text && <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <div className="space-y-4">
              {/* File preview card */}
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="relative border rounded overflow-hidden flex-shrink-0">
                    <img src={image.url} alt="Uploaded" className="w-12 h-12 object-cover" />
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
                
                {/* Show Processing status OR Crop + Delete buttons */}
                {image.isProcessing ?
            // Hide processing status on mobile/tablet for single image
            !(isSingleImage && isMobile) && <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                      <span className="text-sm font-medium">Processing</span>
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div> : <div className="flex items-center space-x-2">
                    <Button variant="outline" size="icon" onClick={onOpenCrop} className="text-gray-600 dark:text-gray-300 h-8 w-8">
                      <Crop className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={onRemove} className="text-red-400 hover:text-red-600 dark:hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>}
              </div>

              {/* Processing progress */}
              {image.isProcessing && <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {progress < 25 ? 'Analyzing image...' : progress < 80 ? 'Extracting text with precision...' : 'Validating results...'}
                    </span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{progress}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>}

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex space-x-2">
                  {onStartOver && <Button variant="outline" size="sm" onClick={onStartOver} className="bg-primary-foreground text-primary">
                      Start Over
                    </Button>}
                </div>
                <Button onClick={onExtractText} disabled={image.isProcessing} className={`bg-black hover:bg-gray-800 text-white ${isMobile ? 'px-4 text-xs h-8' : 'px-6'}`} size="sm">
                  {image.isProcessing ? <>
                      <Loader2 className={`${isMobile ? 'mr-1.5 h-3 w-3' : 'mr-2 h-4 w-4'} animate-spin`} />
                      {isMobile ? 'Processing' : 'Processing...'}
                    </> : 'Convert'}
                </Button>
              </div>
            </div>
          </div>}

        {image.text && <div className="mt-4">
            {/* Mobile/Tablet Layout: Row 1 = Title + Start Over, Row 2 = Image + Icons */}
            {isMobile && isSingleImage ? <>
                {/* Row 1: Converted Files + Share, Compare, Start Over */}
                <div className="flex items-center justify-between pb-4 border-b border-border -mt-2">
                  <span className="text-sm font-medium text-foreground">Converted Files (1)</span>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="icon" className="h-8 w-8 shadow-sm hover:shadow-md bg-background border-border" onClick={async () => {
                if (navigator.share) {
                  try {
                    await navigator.share({
                      title: 'Extracted Text',
                      text: image.text
                    });
                  } catch (err) {
                    console.log('Share cancelled');
                  }
                }
              }}>
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" className="h-8 w-8 shadow-sm hover:shadow-md bg-background border-border" onClick={() => setShowCompareModal(true)}>
                      <GitCompare className="h-4 w-4" />
                    </Button>
                    {onStartOver && <Button variant="outline" size="sm" onClick={onStartOver} className="bg-black hover:bg-gray-800 text-white hover:text-white border-black shadow-sm">
                        Start Over
                      </Button>}
                  </div>
                </div>
                
                {/* Smart Formatting Toggle Button - Mobile */}
                {onPreserveFormattingChange && <div className="py-3 mt-3">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onPreserveFormattingChange(!preserveFormatting)}
                      className={`h-8 px-3 text-xs font-medium transition-all ${!preserveFormatting ? 'bg-green-100 dark:bg-green-900/30 border-green-400 dark:border-green-600 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50' : 'bg-background border-border text-muted-foreground hover:bg-muted'}`}
                    >
                      <span className={`mr-1.5 ${!preserveFormatting ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>✎</span>
                      Smart Formatting
                    </Button>
                  </div>}
                
                {/* Row 2: Image + Icons with border and raised buttons */}
                <div className="flex items-center justify-between py-3 px-3 bg-muted/30 rounded-lg border border-border mt-2 mb-4 min-h-[52px]">
                  <div className="flex items-center space-x-2">
                    <div className="relative border rounded overflow-hidden flex-shrink-0">
                      <img src={image.url} alt="Preview" className="w-7 h-7 object-cover" />
                    </div>
                    <span className="text-xs text-muted-foreground truncate max-w-24">
                      {truncateFilename(image.file.name)}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <div className="flex items-center space-x-1.5">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="icon" className="h-8 w-8 shadow-sm hover:shadow-md bg-background border-border">
                            <Download className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-32">
                          <DropdownMenuItem onClick={() => downloadAsTxt(image.text, image.file.name.replace(/\.[^/.]+$/, ''))}>
                            <FileText className="h-4 w-4 mr-2" />
                            Text File
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => downloadAsWord(image.text, image.file.name.replace(/\.[^/.]+$/, ''))}>
                            <FileType className="h-4 w-4 mr-2" />
                            Word File
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => downloadAsPdf(image.text, image.file.name.replace(/\.[^/.]+$/, ''))}>
                            <FileImage className="h-4 w-4 mr-2" />
                            PDF File
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                        <TooltipTrigger asChild>
                          <Button variant="outline" size="icon" className="h-8 w-8 shadow-sm hover:shadow-md bg-background border-border" onClick={() => handleCopyWithHighlight(image.text)}>
                            <Copy className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="bg-green-600 text-white">
                          <p>Copied!</p>
                        </TooltipContent>
                      </Tooltip>
                      <Button variant="outline" size="icon" className="h-8 w-8 shadow-sm hover:shadow-md bg-background border-border" onClick={toggleExpand}>
                        {isExpanded ? <Shrink className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              </> : (/* Desktop Layout - Row 1: Result + Start Over, Row 2: Checkbox, Row 3: Image + buttons */
        <>
                {/* Row 1: Result (1) + Start Over */}
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <span className="text-base font-medium text-foreground">Result (1)</span>
                {onStartOver && <Button variant="outline" size="sm" onClick={onStartOver} className="bg-black hover:bg-gray-800 text-white hover:text-white border-black shadow-sm">
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Start Over
                    </Button>}
                </div>
                
                {/* Smart Formatting Toggle Button - Desktop */}
                {onPreserveFormattingChange && <div className="py-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onPreserveFormattingChange(!preserveFormatting)}
                      className={`h-9 px-4 text-sm font-medium transition-all ${!preserveFormatting ? 'bg-green-100 dark:bg-green-900/30 border-green-400 dark:border-green-600 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50' : 'bg-background border-border text-muted-foreground hover:bg-muted'}`}
                    >
                      <span className={`mr-2 ${!preserveFormatting ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>✎</span>
                      Smart Formatting
                    </Button>
                  </div>}
                
                {/* Row 3: Image + Icon buttons only */}
                <div className="flex items-center justify-between py-3 md:py-4 px-3 md:px-4 bg-muted/30 rounded-lg border border-border min-h-[56px] md:min-h-[60px]">
                  <div className="flex items-center space-x-2">
                    {/* Small image preview with filename */}
                    <div className="relative border rounded overflow-hidden flex-shrink-0">
                      <img src={image.url} alt="Preview" className="w-7 h-7 md:w-8 md:h-8 object-cover" />
                    </div>
                    <span className="text-xs md:text-sm text-muted-foreground truncate max-w-20 md:max-w-48">
                      {truncateFilename(image.file.name)}
                    </span>
                  </div>
                  <div className="flex space-x-1.5 md:space-x-2">
                    <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" className="h-8 md:h-9 w-8 md:w-9 shadow-sm hover:shadow-md bg-background border-border" onClick={() => handleCopyWithHighlight(image.text)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="bg-green-600 text-white">
                        <p>Copied!</p>
                      </TooltipContent>
                    </Tooltip>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" className="h-8 md:h-9 w-8 md:w-9 shadow-sm hover:shadow-md bg-background border-border">
                          <Download className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32">
                        <DropdownMenuItem onClick={() => downloadAsTxt(image.text, image.file.name.replace(/\.[^/.]+$/, ''))}>
                          <FileText className="h-4 w-4 mr-2" />
                          Text File
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadAsWord(image.text, image.file.name.replace(/\.[^/.]+$/, ''))}>
                          <FileType className="h-4 w-4 mr-2" />
                          Word File
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadAsPdf(image.text, image.file.name.replace(/\.[^/.]+$/, ''))}>
                          <FileImage className="h-4 w-4 mr-2" />
                          PDF File
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Button variant="outline" size="sm" className="h-8 md:h-9 px-2 md:px-3 shadow-sm hover:shadow-md bg-background border-border" onClick={toggleExpand}>
                      {isExpanded ? <>
                          <Shrink className="h-4 w-4 md:mr-2" />
                          <span className="hidden md:inline">Collapse</span>
                        </> : <>
                          <Expand className="h-4 w-4 md:mr-2" />
                          <span className="hidden md:inline">Expand</span>
                        </>}
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 md:h-9 px-2 md:px-3 shadow-sm hover:shadow-md bg-background border-border" onClick={() => setShowCompareModal(true)}>
                      <GitCompare className="h-4 w-4 md:mr-2" />
                      <span className="hidden md:inline">Compare</span>
                    </Button>
                  </div>
                </div>
              </>)}
            
            <div className={`relative transition-all duration-500 ease-out ${isExpanded ? 'animate-scale-in' : ''}`}>
              {isMobile && isSingleImage && <div className="absolute top-0 left-0 right-0 h-6 z-10 flex items-center justify-center cursor-grab active:cursor-grabbing" onTouchStart={handleDragIndicatorTouchStart} onTouchEnd={handleDragIndicatorTouchEnd}>
                  <div className={`w-8 h-1 rounded-full transition-colors duration-300 ${isExpanded ? 'bg-primary/50' : 'bg-muted-foreground/30'}`} />
                </div>}
              <Textarea 
                ref={textareaRef}
                value={image.text} 
                onChange={e => onTextChange(e.target.value)} 
                className={`font-mono text-sm resize-none focus-visible:ring-0 focus-visible:ring-offset-0 transition-all duration-500 ease-out ${isMobile && isSingleImage ? 'pt-4' : ''} ${heightClass} ${isExpanded ? 'shadow-lg border-primary/20' : 'shadow-sm'} ${isHighlighted ? 'selection:bg-blue-500 selection:text-white' : ''}`} 
                placeholder="Extracted text will appear here..." 
              />
            </div>
          </div>}

        {/* Compare Modal */}
        <CompareModal isOpen={showCompareModal} onClose={() => setShowCompareModal(false)} imageUrl={image.url} imageName={image.file.name} extractedText={image.text || ''} onCopyText={onCopyText} onDownloadText={onDownloadText} showCopyTooltip={showCopyTooltip} />
      </div>
    </Card>;
};
export default memo(ImageDisplay);