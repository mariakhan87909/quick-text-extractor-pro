import React from 'react';

// Classic file-type SVG icons (document with folded corner + letter badge),
// drawn to match the pill icons used across converter sites: blue Word "W",
// red PDF, green Excel "X", orange PowerPoint "P", plus image / QR /
// barcode / translate glyphs. Each accepts className for sizing.

interface IconProps {
  className?: string;
}

const Doc: React.FC<{ className?: string; color: string; label: string; labelSize?: number }> = ({
  className,
  color,
  label,
  labelSize = 9,
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M7 3h6l4 4v12.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 6 19.5V4.5A1.5 1.5 0 0 1 7 3z"
      fill={color}
    />
    <path d="M13 3l4 4h-4z" fill="#ffffff" opacity="0.45" />
    <text
      x="11.4"
      y={labelSize <= 6 ? 15.8 : 16.6}
      textAnchor="middle"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="700"
      fontSize={labelSize}
      fill="#ffffff"
    >
      {label}
    </text>
  </svg>
);

export const WordFileIcon: React.FC<IconProps> = ({ className }) => (
  <Doc className={className} color="#2B579A" label="W" />
);

export const PdfFileIcon: React.FC<IconProps> = ({ className }) => (
  <Doc className={className} color="#D93025" label="PDF" labelSize={5} />
);

export const ExcelFileIcon: React.FC<IconProps> = ({ className }) => (
  <Doc className={className} color="#217346" label="X" />
);

export const PptFileIcon: React.FC<IconProps> = ({ className }) => (
  <Doc className={className} color="#D24726" label="P" />
);

export const CsvFileIcon: React.FC<IconProps> = ({ className }) => (
  <Doc className={className} color="#43A047" label="CSV" labelSize={4.6} />
);

export const HtmlFileIcon: React.FC<IconProps> = ({ className }) => (
  <Doc className={className} color="#0F9D58" label="</>" labelSize={5.5} />
);

// Orange document with text lines for "Text" as a source/target format.
export const TextFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M7 3h6l4 4v12.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 6 19.5V4.5A1.5 1.5 0 0 1 7 3z"
      fill="#F97316"
    />
    <path d="M13 3l4 4h-4z" fill="#ffffff" opacity="0.45" />
    <g stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round">
      <line x1="8.8" y1="11" x2="15.2" y2="11" />
      <line x1="8.8" y1="14" x2="15.2" y2="14" />
      <line x1="8.8" y1="17" x2="13" y2="17" />
    </g>
  </svg>
);

// Orange image icon (frame + sun + mountains) for image-output tools.
export const ImageFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2.5" fill="#F59E0B" />
    <circle cx="9" cy="10" r="1.8" fill="#ffffff" />
    <path d="M4.5 18.5l4.2-4.6 3 3.4 3.1-3.8 4.7 5z" fill="#ffffff" />
  </svg>
);

// Red document with a white picture mark (PDF -> image style tools).
export const PdfImageFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M7 3h6l4 4v12.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 6 19.5V4.5A1.5 1.5 0 0 1 7 3z"
      fill="#D93025"
    />
    <path d="M13 3l4 4h-4z" fill="#ffffff" opacity="0.45" />
    <circle cx="10" cy="12.2" r="1.1" fill="#ffffff" />
    <path d="M7.6 17.6l2.7-3 1.9 2.2 1.9-2.4 2.3 3.2z" fill="#ffffff" />
  </svg>
);

// Half-black / half-white diamond for Invert Image.
export const InvertFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="2" transform="rotate(45 12 12)" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
    <path d="M12 2.9 L21.1 12 L12 21.1 z" fill="#1F2937" />
  </svg>
);

// Pink sparkle badge for Image Translator.
export const TranslateFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="4.5" fill="#EC4899" />
    <path d="M12 6.2l1.5 4.3 4.3 1.5-4.3 1.5L12 17.8l-1.5-4.3L6.2 12l4.3-1.5z" fill="#ffffff" />
    <circle cx="17.2" cy="6.9" r="1.15" fill="#ffffff" />
  </svg>
);

// QR code glyph (finder squares + data dots).
export const QrFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="3" fill="#ffffff" stroke="#CBD5E1" />
    <g fill="#1F2937">
      <rect x="5.6" y="5.6" width="5" height="5" rx="1" />
      <rect x="13.4" y="5.6" width="5" height="5" rx="1" />
      <rect x="5.6" y="13.4" width="5" height="5" rx="1" />
      <rect x="7.1" y="7.1" width="2" height="2" fill="#ffffff" />
      <rect x="14.9" y="7.1" width="2" height="2" fill="#ffffff" />
      <rect x="7.1" y="14.9" width="2" height="2" fill="#ffffff" />
      <rect x="13.4" y="13.4" width="2.1" height="2.1" />
      <rect x="16.6" y="13.4" width="1.8" height="1.8" />
      <rect x="13.4" y="16.6" width="1.8" height="1.8" />
      <rect x="16.9" y="16.9" width="1.5" height="1.5" />
    </g>
  </svg>
);

// Barcode glyph (bars of varying widths).
export const BarcodeFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="#ffffff" stroke="#CBD5E1" />
    <g fill="#1F2937">
      <rect x="5.6" y="7.5" width="1.7" height="9" />
      <rect x="8.1" y="7.5" width="0.9" height="9" />
      <rect x="9.8" y="7.5" width="2.2" height="9" />
      <rect x="12.8" y="7.5" width="0.9" height="9" />
      <rect x="14.5" y="7.5" width="1.7" height="9" />
      <rect x="17" y="7.5" width="1.1" height="9" />
    </g>
  </svg>
);

// Stacked images for bulk/batch tools.
export const BatchFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="6.5" y="3.5" width="14" height="12" rx="2" fill="#FDBA55" />
    <rect x="3.5" y="7" width="14" height="12.5" rx="2" fill="#F59E0B" />
    <circle cx="8.3" cy="11.4" r="1.4" fill="#ffffff" />
    <path d="M5 17.9l3.4-3.7 2.4 2.7 2.5-3 3.2 4z" fill="#ffffff" />
  </svg>
);
