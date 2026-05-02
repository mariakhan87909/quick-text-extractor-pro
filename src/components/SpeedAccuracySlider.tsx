import React from 'react';
import { Zap, Gauge, Sparkles, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export type SpeedMode = 'fast' | 'balanced' | 'precision';

interface SpeedAccuracySliderProps {
  value: SpeedMode;
  onChange: (mode: SpeedMode) => void;
  className?: string;
}

const OPTIONS: { value: SpeedMode; label: string; sub: string; icon: React.ReactNode; tip: string }[] = [
  {
    value: 'fast',
    label: 'Fast',
    sub: 'Quick',
    icon: <Zap className="h-3.5 w-3.5" />,
    tip: 'Fastest extraction. Auto-upgrades to Balanced if any text looks truncated.',
  },
  {
    value: 'balanced',
    label: 'Balanced',
    sub: 'Recommended',
    icon: <Gauge className="h-3.5 w-3.5" />,
    tip: 'Smooth speed with full extraction — no characters skipped.',
  },
  {
    value: 'precision',
    label: 'Precision',
    sub: 'Best accuracy',
    icon: <Sparkles className="h-3.5 w-3.5" />,
    tip: 'Slowest but highest accuracy. Best for handwriting and dense text.',
  },
];

const SpeedAccuracySlider: React.FC<SpeedAccuracySliderProps> = ({ value, onChange, className = '' }) => {
  return (
    <TooltipProvider delayDuration={150}>
      <div
        className={`w-full max-w-xs sm:max-w-sm md:max-w-md mx-auto ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-center gap-1.5 mb-2">
          <span className="text-xs font-medium text-muted-foreground">OCR Mode</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" className="text-muted-foreground hover:text-foreground">
                <Info className="h-3 w-3" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[260px] text-xs">
              Pick the trade-off between speed and accuracy. Fast and Balanced auto-upgrade if any character looks missing.
            </TooltipContent>
          </Tooltip>
        </div>
        <div
          role="radiogroup"
          aria-label="OCR speed and accuracy"
          className="grid grid-cols-3 gap-1 p-1 rounded-lg border border-border bg-muted/40"
        >
          {OPTIONS.map((opt) => {
            const active = value === opt.value;
            return (
              <Tooltip key={opt.value}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(opt.value);
                    }}
                    className={`flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 sm:px-2 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-medium transition-all ${
                      active
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-foreground hover:bg-background'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      {React.cloneElement(opt.icon as React.ReactElement, {
                        className: 'h-3 w-3 sm:h-3.5 sm:w-3.5',
                      })}
                      {opt.label}
                    </span>
                    <span
                      className={`text-[9px] sm:text-[10px] leading-none ${
                        active ? 'text-primary-foreground/80' : 'text-muted-foreground'
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-[220px] text-xs">
                  {opt.tip}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
};

export default SpeedAccuracySlider;
