import React from 'react';

export type OcrFormatMode = 'simple' | 'formatted';

interface OcrFormatToggleProps {
  value: OcrFormatMode;
  onChange: (mode: OcrFormatMode) => void;
  className?: string;
}

const OPTIONS: { value: OcrFormatMode; label: string; sub: string }[] = [
  { value: 'simple', label: 'Simple OCR', sub: 'Simple plain text' },
  { value: 'formatted', label: 'Formatted Text', sub: 'Table, list, headings etc.' },
];

const OcrFormatToggle: React.FC<OcrFormatToggleProps> = ({ value, onChange, className = '' }) => {
  return (
    <div
      className={`flex flex-wrap items-stretch justify-center gap-2 ${className}`}
      role="radiogroup"
      aria-label="Output format"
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
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
              active ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
            }`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                active ? 'border-primary' : 'border-muted-foreground/40'
              }`}
            >
              {active && <span className="h-2 w-2 rounded-full bg-primary" />}
            </span>
            <span className="leading-tight">
              <span className="block text-xs sm:text-sm font-medium text-foreground">{opt.label}</span>
              <span className="block text-[10px] sm:text-xs text-muted-foreground">{opt.sub}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default OcrFormatToggle;
