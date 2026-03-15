import React, { useState, memo, useCallback, useMemo, useRef } from 'react';
import { FileImage, Download, Copy, Trash2, Loader2, Crop, Expand, Shrink, RotateCcw, X, Share2, GitCompare, FileText, FileType, ChevronDown, Info } from 'lucide-react';
import RichTextDisplay from './RichTextDisplay';
import CompareModal from './CompareModal';
import TranslateButton from './TranslateButton';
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
import { normalizeTextForClipboard } from '@/utils/clipboardText';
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
  const cardRef = useRef<HTMLDivElement>(null);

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

  // Get the actually displayed text
  const displayedText = useMemo(() => {
    if (!image.text) return '';
    return !preserveFormatting ? normalizeTextForClipboard(image.text, { preserveFormatting: false }) : image.text;
  }, [image.text, preserveFormatting]);

  // Calculate dynamic height based on displayed text content - memoized
  const heightStyle = useMemo(() => {
    if (!displayedText) return { height: '8rem' }; // h-32 equivalent
    const lineCount = displayedText.split('\n').length;
    const charCount = displayedText.length;

    // Mobile has ~40 chars per line, desktop ~80
    const charsPerLine = isMobile ? 40 : 80;
    const estimatedLines = Math.max(lineCount, Math.ceil(charCount / charsPerLine));

    if (isExpanded) {
      const lineHeight = isMobile ? 22 : 24;
      const padding = 24;
      const calculatedHeight = estimatedLines * lineHeight + padding;
      return { height: `${Math.max(calculatedHeight, 120)}px` };
    } else {
      if (charCount < 100) return { height: '5rem' };
      if (charCount < 300) return { height: '8rem' };
      return { height: '10rem' };
    }
  }, [displayedText, isExpanded, isMobile]);
  const toggleExpand = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);
  return <Card ref={cardRef} className="p-6">
      <div className="space-y-4">
        {/* Show card-style interface when text hasn't been extracted yet */}
        {!image.text && <div className="rounded-lg bg-[#FBFBFB] p-4">
            <div className="space-y-4">
              {/* Uploaded Files Header */}
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-sm font-medium text-primary">Uploaded Files</span>
                <span className="text-sm text-muted-foreground">1 file</span>
              </div>
              {/* File preview card */}
              <div className="flex items-center justify-between py-3 px-3 bg-white dark:bg-card rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="relative border rounded overflow-hidden flex-shrink-0">
                    <img src={image.url} alt="Uploaded" className="w-12 h-12 object-cover" />
                  </div>
                  <span className="text-sm text-foreground">
                    {truncateFilename(image.file.name, 20)}
                  </span>
                </div>
                
                {/* Show Processing status OR Delete button */}
                {image.isProcessing ? <div className="flex items-center space-x-2 text-muted-foreground animate-pulse">
                    <span className="text-sm font-medium">Processing</span>
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div> : <div className="flex items-center space-x-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="text-muted-foreground hover:text-foreground transition-colors">
                          <Info className="h-4 w-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="bg-gray-900 text-white border-gray-900 max-w-[260px] px-4 py-3 rounded-lg">
                        <div className="flex flex-col gap-1">
                          <span className="flex items-center gap-1.5 font-semibold text-sm">💡 Quick Tip:</span>
                          <span className="text-xs text-gray-200 leading-relaxed">For best results, crop the image and ensure the text is clearly visible.</span>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                    <Button variant="outline" size="sm" onClick={onOpenCrop} className="h-8 px-2 sm:px-3 gap-1.5 text-foreground border-border">
                      <Crop className="h-4 w-4" />
                      <span className="text-sm hidden sm:inline">Crop</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={onRemove} className="h-8 px-2 sm:px-3 gap-1.5 text-foreground border-border">
                      <Trash2 className="h-4 w-4" />
                      <span className="text-sm hidden sm:inline">Delete</span>
                    </Button>
                  </div>}
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end pt-2">
                <Button onClick={() => {
                    onExtractText();
                  }} disabled={image.isProcessing} className={`bg-black hover:bg-gray-800 text-white disabled:opacity-50 disabled:cursor-not-allowed ${isMobile ? 'px-4 text-sm h-10' : 'px-6 h-10'}`} size="sm">
                  Convert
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
                    <Button variant="ghost" size="sm" onClick={() => onPreserveFormattingChange(!preserveFormatting)} className={`h-7 text-xs font-medium transition-all rounded-md gap-0 border ${!preserveFormatting ? 'bg-green-500 dark:bg-green-600 text-white hover:bg-green-600 dark:hover:bg-green-700 border-green-500 px-2' : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30 px-2'}`}>
                      <span>✎</span>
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
                    <Button variant="ghost" size="sm" onClick={() => onPreserveFormattingChange(!preserveFormatting)} className={`h-8 text-sm font-medium transition-all rounded-md gap-1 border ${!preserveFormatting ? 'bg-green-500 dark:bg-green-600 text-white hover:bg-green-600 dark:hover:bg-green-700 border-green-500 px-3' : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30 px-3'}`}>
                      <span>✎</span>
                      Smart Formatting
                    </Button>
                  </div>}
                
                {/* Row 3: Image + Icon buttons only */}
                <div className="flex items-center justify-between py-3 md:py-4 px-3 md:px-4 bg-muted/30 border border-border min-h-[56px] md:min-h-[60px] rounded-none">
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
              <RichTextDisplay
                textareaRef={textareaRef as React.RefObject<HTMLTextAreaElement>}
                text={displayedText}
                onChange={onTextChange}
                style={heightStyle}
                className={`transition-all duration-500 ease-out ${isMobile && isSingleImage ? 'pt-4' : ''}`}
                isHighlighted={isHighlighted}
                placeholder="Extracted text will appear here..."
              />
            </div>
            
            {/* Translate section below extracted text */}
            <div className="mt-3 pt-3 flex justify-center md:justify-start">
              <TranslateButton text={image.text} onTranslated={onTextChange} inline isMobile={isMobile} />
            </div>
            
          </div>}

        {/* Compare Modal */}
        <CompareModal
          isOpen={showCompareModal}
          onClose={() => setShowCompareModal(false)}
          imageUrl={image.url}
          imageName={image.file.name}
          extractedText={image.text || ''}
          rawText={image.rawText}
          verifiedText={image.ultraVerifiedText || image.text || ''}
          hadUltraVerify={image.hadUltraVerify}
          correctionsApplied={image.correctionsApplied}
          onCopyText={onCopyText}
          onDownloadText={onDownloadText}
          showCopyTooltip={showCopyTooltip}
        />
      </div>
    </Card>;
};
export default memo(ImageDisplay);