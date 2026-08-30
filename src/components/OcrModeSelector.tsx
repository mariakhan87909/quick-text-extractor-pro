import React from 'react';

export type OcrMode = 'simple' | 'formatted';

interface OcrModeSelectorProps {
  value: OcrMode;
  onChange: (mode: OcrMode) => void;
  className?: string;
}

const OPTIONS: { value: OcrMode; label: string; sub: string }[] = [
  { value: 'simple', label: 'Simple OCR', sub: 'Simple plain text' },
  { value: 'formatted', label: 'Formatted Text', sub: 'Table, list, headings etc.' },
];

const OcrModeSelector: React.FC<OcrModeSelectorProps> = ({ value, onChange, className = '' }) => {
  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-2 sm:gap-3 ${className}`}
      role="radiogroup"
      aria-label="OCR output mode"
      onClick={(e) => e.stopPropagation()}
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={(e) => {
              e.stopPropagation();
              onChange(opt.value);
            }}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-all ${
              active
                ? 'border-primary bg-background'
                : 'border-border bg-background hover:border-primary/40'
            }`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                active ? 'border-primary' : 'border-muted-foreground/30'
              }`}
            >
              {active && <span className="h-2 w-2 rounded-full bg-primary" />}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-xs sm:text-sm font-semibold text-foreground">
                {opt.label}
              </span>
              <span className={`text-[10px] sm:text-xs ${active ? 'text-primary/70' : 'text-muted-foreground'}`}>
                {opt.sub}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default OcrModeSelector;
