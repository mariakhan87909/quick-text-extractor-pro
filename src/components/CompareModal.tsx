import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { X, Download, Copy, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Slider } from '@/components/ui/slider';
import { useIsMobile } from '@/hooks/use-mobile';
import { diffLineChars, DiffChunk } from '@/utils/lineDiff';

type HoverPayload = {
  lineIndex: number;
  totalLines: number;
  charOffset: number;
  lineLength: number;
  clientX: number;
  clientY: number;
};

type ChunkRenderOpts = {
  lineIndex: number;
  totalLines: number;
  lineLength: number;
  onHover: (p: HoverPayload | null) => void;
};

const renderChunks = (chunks: DiffChunk[], side: 'left' | 'right', opts: ChunkRenderOpts) => {
  if (chunks.length === 0) return <span className="text-muted-foreground/60">·</span>;
  let offset = 0;
  return chunks.map((c, i) => {
    const chunkStart = offset;
    offset += c.ch.length;
    if (c.kind === 'equal') return <span key={i}>{c.ch}</span>;
    const isPunct = c.kind === 'diff-punct';
    const base = side === 'left'
      ? (isPunct
          ? 'bg-red-500/25 text-red-700 dark:text-red-300 rounded-sm ring-1 ring-red-500/40 px-0.5'
          : 'bg-red-500/10 text-red-700/90 dark:text-red-300/90 rounded-sm')
      : (isPunct
          ? 'bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 rounded-sm ring-1 ring-emerald-500/40 px-0.5'
          : 'bg-emerald-500/10 text-emerald-700/90 dark:text-emerald-300/90 rounded-sm');
    const fire = (e: React.MouseEvent | React.TouchEvent) => {
      const point = 'touches' in e
        ? { x: e.touches[0]?.clientX ?? 0, y: e.touches[0]?.clientY ?? 0 }
        : { x: (e as React.MouseEvent).clientX, y: (e as React.MouseEvent).clientY };
      opts.onHover({
        lineIndex: opts.lineIndex,
        totalLines: opts.totalLines,
        charOffset: chunkStart + Math.floor(c.ch.length / 2),
        lineLength: opts.lineLength,
        clientX: point.x,
        clientY: point.y,
      });
    };
    return (
      <span
        key={i}
        className={`${base} cursor-help`}
        onMouseEnter={fire}
        onMouseMove={fire}
        onMouseLeave={() => opts.onHover(null)}
        onTouchStart={fire}
        onTouchEnd={() => opts.onHover(null)}
      >
        {c.ch || '␠'}
      </span>
    );
  });
};

interface RegionPreviewProps {
  imageUrl: string;
  imgW: number;
  imgH: number;
  hover: HoverPayload;
}
const RegionPreview: React.FC<RegionPreviewProps> = ({ imageUrl, imgW, imgH, hover }) => {
  const boxW = 260;
  const boxH = 110;
  if (!imgW || !imgH) return null;

  // Estimate character position within the image based on line index and char offset.
  const lineY = ((hover.lineIndex + 0.5) / Math.max(hover.totalLines, 1)) * imgH;
  const lineHeightPx = imgH / Math.max(hover.totalLines, 1);
  const charX = hover.lineLength > 0
    ? ((hover.charOffset + 0.5) / hover.lineLength) * imgW
    : imgW / 2;

  // Fit ~2 lines vertically into the preview box.
  const targetStripH = Math.max(lineHeightPx * 2, imgH * 0.06);
  const scale = boxH / targetStripH;
  const bgW = imgW * scale;
  const bgH = imgH * scale;
  const bgX = boxW / 2 - charX * scale;
  const bgY = boxH / 2 - lineY * scale;

  // Position popover near cursor but keep on screen.
  const padding = 14;
  let left = hover.clientX + padding;
  let top = hover.clientY + padding;
  if (typeof window !== 'undefined') {
    if (left + boxW + 8 > window.innerWidth) left = hover.clientX - boxW - padding;
    if (top + boxH + 34 > window.innerHeight) top = hover.clientY - boxH - padding - 24;
    left = Math.max(8, left);
    top = Math.max(8, top);
  }

  return (
    <div
      className="pointer-events-none fixed z-[60] rounded-md border border-border bg-background shadow-xl"
      style={{ left, top, width: boxW }}
    >
      <div className="px-2 py-1 text-[10px] text-muted-foreground border-b border-border">
        Image region · line {hover.lineIndex + 1}
      </div>
      <div
        className="relative overflow-hidden bg-muted/40"
        style={{
          width: boxW,
          height: boxH,
          backgroundImage: `url(${imageUrl})`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: `${bgW}px ${bgH}px`,
          backgroundPosition: `${bgX}px ${bgY}px`,
        }}
      >
        {/* crosshair marker */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full ring-2 ring-primary/80 shadow-[0_0_0_2px_rgba(255,255,255,0.6)]" />
      </div>
    </div>
  );
};

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageName: string;
  extractedText: string;
  rawText?: string;
  verifiedText?: string;
  hadUltraVerify?: boolean;
  correctionsApplied?: boolean;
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
  rawText,
  verifiedText,
  hadUltraVerify = false,
  correctionsApplied = false,
  onCopyText,
  onDownloadText,
  showCopyTooltip
}) => {
  const [zoom, setZoom] = useState(0);
  const [activeTab, setActiveTab] = useState<'image' | 'text'>('image');
  const [slideOffset, setSlideOffset] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<HoverPayload | null>(null);
  const [imgDims, setImgDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.onload = () => setImgDims({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = imageUrl;
  }, [imageUrl]);

  const finalVerifiedText = (verifiedText && verifiedText.trim().length > 0 ? verifiedText : extractedText) || '';
  const finalRawText = (rawText && rawText.trim().length > 0 ? rawText : finalVerifiedText) || '';

  const diffRows = useMemo(() => {
    const rawLines = finalRawText.split('\n');
    const verifiedLines = finalVerifiedText.split('\n');
    const maxLines = Math.max(rawLines.length, verifiedLines.length, 1);

    return Array.from({ length: maxLines }, (_, index) => {
      const rawLine = rawLines[index] ?? '';
      const verifiedLine = verifiedLines[index] ?? '';
      const changed = rawLine !== verifiedLine;
      const { left, right } = changed
        ? diffLineChars(rawLine, verifiedLine)
        : { left: [{ ch: rawLine, kind: 'equal' as const }], right: [{ ch: verifiedLine, kind: 'equal' as const }] };
      return {
        id: `${index}-${changed ? 'changed' : 'same'}`,
        lineNumber: index + 1,
        rawLine,
        verifiedLine,
        changed,
        left,
        right,
      };
    });
  }, [finalRawText, finalVerifiedText]);

  const hasDiffChanges = correctionsApplied || diffRows.some((row) => row.changed);
  
  // Desktop image pan state
  const [imagePan, setImagePan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  
  // Swipe gesture handling with smooth animation
  const touchStartX = useRef<number | null>(null);
  const touchCurrentX = useRef<number | null>(null);
  const isDragging = useRef(false);
  const minSwipeDistance = 80;

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (isAnimating) return;
    touchStartX.current = e.targetTouches[0].clientX;
    touchCurrentX.current = e.targetTouches[0].clientX;
    isDragging.current = true;
  }, [isAnimating]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current || !touchStartX.current) return;
    
    touchCurrentX.current = e.targetTouches[0].clientX;
    const diff = touchCurrentX.current - touchStartX.current;
    
    // Calculate resistance at edges
    const containerWidth = containerRef.current?.offsetWidth || 300;
    const maxOffset = containerWidth * 0.3; // Max 30% drag
    
    // Apply resistance when dragging beyond bounds
    let offset = diff;
    if (activeTab === 'image' && diff > 0) {
      // Dragging right on first tab - apply resistance
      offset = diff * 0.3;
    } else if (activeTab === 'text' && diff < 0) {
      // Dragging left on last tab - apply resistance
      offset = diff * 0.3;
    }
    
    // Clamp the offset
    offset = Math.max(-maxOffset, Math.min(maxOffset, offset));
    setSlideOffset(offset);
  }, [activeTab]);

  const handleTouchEnd = useCallback(() => {
    if (!isDragging.current || !touchStartX.current || !touchCurrentX.current) {
      isDragging.current = false;
      return;
    }
    
    const distance = touchCurrentX.current - touchStartX.current;
    const isLeftSwipe = distance < -minSwipeDistance;
    const isRightSwipe = distance > minSwipeDistance;
    
    setIsAnimating(true);
    
    if (isLeftSwipe && activeTab === 'image') {
      setActiveTab('text');
    } else if (isRightSwipe && activeTab === 'text') {
      setActiveTab('image');
    }
    
    // Animate back to center
    setSlideOffset(0);
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 300);
    
    touchStartX.current = null;
    touchCurrentX.current = null;
    isDragging.current = false;
  }, [activeTab]);

  // Reset slide offset when tab changes via button
  useEffect(() => {
    setSlideOffset(0);
  }, [activeTab]);

  // Reset pan when zoom changes
  useEffect(() => {
    if (zoom === 0) {
      setImagePan({ x: 0, y: 0 });
    }
  }, [zoom]);

  // Desktop pan handlers
  const handlePanStart = useCallback((e: React.MouseEvent) => {
    if (zoom === 0) return;
    e.preventDefault();
    setIsPanning(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: imagePan.x,
      panY: imagePan.y
    };
  }, [zoom, imagePan]);

  const handlePanMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    setImagePan({
      x: panStartRef.current.panX + dx,
      y: panStartRef.current.panY + dy
    });
  }, [isPanning]);

  const handlePanEnd = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Touch pan for desktop (tablet with touch)
  const handleTouchPanStart = useCallback((e: React.TouchEvent) => {
    if (zoom === 0) return;
    const touch = e.touches[0];
    setIsPanning(true);
    panStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      panX: imagePan.x,
      panY: imagePan.y
    };
  }, [zoom, imagePan]);

  const handleTouchPanMove = useCallback((e: React.TouchEvent) => {
    if (!isPanning) return;
    const touch = e.touches[0];
    const dx = touch.clientX - panStartRef.current.x;
    const dy = touch.clientY - panStartRef.current.y;
    setImagePan({
      x: panStartRef.current.panX + dx,
      y: panStartRef.current.panY + dy
    });
  }, [isPanning]);

  if (!isOpen) return null;

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 25, 100));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 25, 0));

  // Mobile/Tablet Tab View with equal height panels
  if (isMobile) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3" onClick={onClose}>
        <div className="bg-background rounded-lg shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
          {/* Header with Tabs */}
          <div className="flex items-center justify-center border-b border-border relative flex-shrink-0">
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

          {/* Tab Content with smooth swipe animation */}
          <div 
            ref={containerRef}
            className="flex-1 overflow-hidden relative min-h-0"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div 
              className="flex h-full"
              style={{ 
                transform: `translateX(${activeTab === 'image' ? slideOffset + 'px' : 'calc(-50% + ' + slideOffset + 'px)'})`,
                transition: isDragging.current ? 'none' : 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                width: '200%'
              }}
            >
              {/* Image Panel */}
              <div className="w-1/2 h-full flex flex-col min-h-0">
                <div 
                  className="flex-1 bg-muted/20 min-h-[300px] overflow-hidden relative"
                  style={{ 
                    cursor: zoom > 0 ? 'grab' : 'default',
                    touchAction: zoom > 0 ? 'none' : 'auto'
                  }}
                  onTouchStart={(e) => {
                    if (zoom > 0) {
                      e.stopPropagation();
                      const touch = e.touches[0];
                      setIsPanning(true);
                      panStartRef.current = {
                        x: touch.clientX,
                        y: touch.clientY,
                        panX: imagePan.x,
                        panY: imagePan.y
                      };
                    }
                  }}
                  onTouchMove={(e) => {
                    if (zoom > 0 && isPanning) {
                      e.stopPropagation();
                      const touch = e.touches[0];
                      const dx = touch.clientX - panStartRef.current.x;
                      const dy = touch.clientY - panStartRef.current.y;
                      setImagePan({
                        x: panStartRef.current.panX + dx,
                        y: panStartRef.current.panY + dy
                      });
                    }
                  }}
                  onTouchEnd={(e) => {
                    if (zoom > 0) {
                      e.stopPropagation();
                      setIsPanning(false);
                    }
                  }}
                >
                  <div 
                    className="absolute inset-0 p-3 flex items-center justify-center"
                    style={{ 
                      transform: `scale(${1 + zoom / 100}) translate(${imagePan.x / (1 + zoom / 100)}px, ${imagePan.y / (1 + zoom / 100)}px)`,
                      transformOrigin: 'center center',
                      transition: isPanning ? 'none' : 'transform 0.2s ease'
                    }}
                  >
                    <img 
                      src={imageUrl} 
                      alt={imageName}
                      className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg shadow-md"
                      style={{ userSelect: 'none' }}
                      draggable={false}
                    />
                  </div>
                </div>
              </div>

              {/* Text Panel */}
              <div className="w-1/2 h-full flex flex-col min-h-0">
                {/* Text actions */}
                <div className="p-3 border-b border-border flex items-center justify-between flex-shrink-0">
                  <div className="text-sm text-muted-foreground truncate flex-1 max-w-[120px]">{imageName.length > 15 ? imageName.slice(0, 12) + '...' : imageName}</div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
onClick={() => onDownloadText(finalVerifiedText)}
                      className="h-8 w-8"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
onClick={() => onCopyText(finalVerifiedText)}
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
                {/* OCR Diff content */}
                <div className="flex-1 p-3 overflow-auto bg-muted/20 min-h-0">
                  <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{hadUltraVerify ? 'Ultra Verify enabled' : 'Ultra Verify not triggered'}</span>
                    <span>{hasDiffChanges ? 'Corrections applied' : 'No corrections detected'}</span>
                  </div>

                    <div className="rounded-md border border-border bg-background/70 overflow-hidden">
                      <div className="grid grid-cols-2 border-b border-border text-[10px] font-semibold text-foreground">
                        <div className="px-2 py-1.5 border-r border-border">Raw</div>
                        <div className="px-2 py-1.5">Verified</div>
                      </div>
                      <div className="max-h-[280px] overflow-auto">
                        {diffRows.map((row) => (
                          <div
                            key={`mobile-diff-${row.id}`}
                            className={`grid grid-cols-2 font-mono text-[11px] border-b border-border/50 ${row.changed ? 'bg-accent/30' : ''}`}
                          >
                            <div className="px-2 py-1 border-r border-border/50 whitespace-pre-wrap break-words text-foreground">
                              {renderChunks(row.left, 'left', { lineIndex: row.lineNumber - 1, totalLines: diffRows.length, lineLength: row.rawLine.length, onHover: setHover })}
                            </div>
                            <div className="px-2 py-1 whitespace-pre-wrap break-words text-foreground">
                              {renderChunks(row.right, 'right', { lineIndex: row.lineNumber - 1, totalLines: diffRows.length, lineLength: row.verifiedLine.length, onHover: setHover })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                </div>
              </div>
            </div>
          </div>

          {/* Zoom controls - Fixed footer at bottom (always visible for consistent height) */}
          <div className="p-3 border-t border-border flex items-center gap-2 flex-shrink-0 bg-background">
            {activeTab === 'image' ? (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleZoomOut}
                  disabled={zoom <= 0}
                  className="h-8 w-8"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <Slider
                  value={[zoom]}
                  onValueChange={(value) => setZoom(value[0])}
                  min={0}
                  max={100}
                  step={5}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleZoomIn}
                  disabled={zoom >= 100}
                  className="h-8 w-8"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <span className="text-xs text-muted-foreground w-10 text-right">{zoom}%</span>
              </>
            ) : (
              <div className="h-8" />
            )}
          </div>
        </div>
        {hover && <RegionPreview imageUrl={imageUrl} imgW={imgDims.w} imgH={imgDims.h} hover={hover} />}
      </div>
    );
  }

  // Desktop: Side-by-side view
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-background rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden relative" onClick={(e) => e.stopPropagation()}>
        {/* Close button - corner */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="h-8 w-8 absolute top-2 right-2 z-10"
        >
          <X className="h-5 w-5" />
        </Button>

        {/* Content - Side by side */}
        <div className="flex-1 grid grid-cols-2 gap-0 min-h-[400px] overflow-hidden">
          {/* Original Image Section */}
          <div className="border-r border-border flex flex-col min-h-0 overflow-hidden">
            <div className="p-4 border-b border-border flex-shrink-0">
              <h3 className="text-lg font-semibold text-foreground">Original Image</h3>
            </div>
            <div 
              className="flex-1 bg-muted/20 overflow-hidden relative"
              style={{ cursor: zoom > 0 ? (isPanning ? 'grabbing' : 'grab') : 'default' }}
              onMouseDown={handlePanStart}
              onMouseMove={handlePanMove}
              onMouseUp={handlePanEnd}
              onMouseLeave={handlePanEnd}
              onTouchStart={handleTouchPanStart}
              onTouchMove={handleTouchPanMove}
              onTouchEnd={handlePanEnd}
            >
              <div 
                className="absolute inset-0 p-4 flex items-center justify-center"
                style={{ 
                  transform: `scale(${1 + zoom / 100}) translate(${imagePan.x / (1 + zoom / 100)}px, ${imagePan.y / (1 + zoom / 100)}px)`,
                  transformOrigin: 'center center',
                  transition: isPanning ? 'none' : 'transform 0.2s ease'
                }}
              >
                <img 
                  src={imageUrl} 
                  alt={imageName}
                  className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg shadow-md"
                  draggable={false}
                  style={{ userSelect: 'none' }}
                />
              </div>
            </div>
            {/* Zoom controls */}
            <div className="p-4 border-t border-border flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomOut}
                disabled={zoom <= 0}
                className="h-8 w-8"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Slider
                value={[zoom]}
                onValueChange={(value) => setZoom(value[0])}
                min={0}
                max={100}
                step={5}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomIn}
                disabled={zoom >= 100}
                className="h-8 w-8"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground w-12 text-right">{zoom}%</span>
            </div>
          </div>

          {/* Extracted Text Section */}
          <div className="flex flex-col min-h-0 overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold text-foreground">Raw vs Verified — Punctuation Diff</h3>
                <Button
                  variant="outline"
                  size="icon"
onClick={() => onDownloadText(finalVerifiedText)}
                  className="h-8 w-8 shadow-sm hover:shadow-md"
                >
                  <Download className="h-4 w-4" />
                </Button>
                <Tooltip open={showCopyTooltip} onOpenChange={() => {}}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
onClick={() => onCopyText(finalVerifiedText)}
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
            <div className="flex-1 overflow-auto bg-muted/20 p-4">
              <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
                <span className="truncate">{imageName}</span>
                <span>{hadUltraVerify ? 'Ultra Verify enabled' : 'Ultra Verify not triggered'}</span>
              </div>

              <div className="mb-3 text-xs text-muted-foreground flex items-center gap-3">
                <span>{hasDiffChanges ? 'Punctuation & character differences highlighted inline.' : 'No differences detected.'}</span>
                <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-red-500/40 ring-1 ring-red-500/60" /> Raw</span>
                <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-emerald-500/40 ring-1 ring-emerald-500/60" /> Verified</span>
              </div>

              <div className="rounded-md border border-border bg-background/70 overflow-hidden">
                <div className="grid grid-cols-[2.5rem_1fr_1fr] border-b border-border text-xs font-semibold text-foreground">
                  <div className="px-2 py-2 border-r border-border text-muted-foreground">#</div>
                  <div className="px-3 py-2 border-r border-border">Raw</div>
                  <div className="px-3 py-2">Verified</div>
                </div>
                <div className="max-h-[60vh] overflow-auto">
                  {diffRows.map((row) => (
                    <div
                      key={`desktop-diff-${row.id}`}
                      className={`grid grid-cols-[2.5rem_1fr_1fr] font-mono text-xs border-b border-border/50 ${row.changed ? 'bg-accent/30' : ''}`}
                    >
                      <div className="px-2 py-1.5 border-r border-border/50 text-muted-foreground">{row.lineNumber}</div>
                      <div className="px-3 py-1.5 border-r border-border/50 whitespace-pre-wrap break-words text-foreground">
                        {renderChunks(row.left, 'left', { lineIndex: row.lineNumber - 1, totalLines: diffRows.length, lineLength: row.rawLine.length, onHover: setHover })}
                      </div>
                      <div className="px-3 py-1.5 whitespace-pre-wrap break-words text-foreground">
                        {renderChunks(row.right, 'right', { lineIndex: row.lineNumber - 1, totalLines: diffRows.length, lineLength: row.verifiedLine.length, onHover: setHover })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {hover && <RegionPreview imageUrl={imageUrl} imgW={imgDims.w} imgH={imgDims.h} hover={hover} />}
    </div>
  );
};

export default CompareModal;
