import React from 'react';

// File-format icons in the "overlapping tiles" style used across converter
// sites: each format is a rounded-square tile in a flat brand color with a
// white letter/glyph; a converter pill shows the FROM tile behind and the
// TO tile overlapping it at the lower right, with a small gray swoosh
// under the back tile. Utility tools use a single tile or glyph.

interface IconProps {
  className?: string;
}

type Fmt =
  | 'word'
  | 'pdf'
  | 'excel'
  | 'ppt'
  | 'csv'
  | 'html'
  | 'text'
  | 'image'
  | 'batch';

const FMT_COLORS: Record<Fmt, string> = {
  word: '#4A90D9',
  pdf: '#EF5350',
  excel: '#2FA84F',
  ppt: '#F0653A',
  csv: '#43A047',
  html: '#0F9D58',
  text: '#F6A83B',
  image: '#8B5CF6',
  batch: '#F59E0B',
};

// Glyph for one tile whose top-left corner is (x, y) and size is s (15 in a
// pair, 17 in a single). Letters are centered; image/batch are picture
// glyphs.
const TileGlyph: React.FC<{ fmt: Fmt; x: number; y: number; s: number }> = ({ fmt, x, y, s }) => {
  const cx = x + s / 2;
  const letter = (label: string, size: number) => (
    <text
      x={cx}
      y={y + s / 2 + size * 0.36}
      textAnchor="middle"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="700"
      fontSize={size}
      fill="#ffffff"
    >
      {label}
    </text>
  );
  switch (fmt) {
    case 'word':
      return letter('W', s * 0.58);
    case 'excel':
      return letter('X', s * 0.58);
    case 'ppt':
      return letter('P', s * 0.58);
    case 'text':
      return letter('T', s * 0.58);
    case 'pdf':
      return letter('PDF', s * 0.30);
    case 'csv':
      return letter('CSV', s * 0.27);
    case 'html':
      return letter('</>', s * 0.34);
    case 'image':
      return (
        <g fill="#ffffff">
          <circle cx={x + s * 0.36} cy={y + s * 0.36} r={s * 0.075} />
          <path
            d={`M${x + s * 0.18} ${y + s * 0.78} L${x + s * 0.42} ${y + s * 0.5} L${x + s * 0.58} ${y + s * 0.66} L${x + s * 0.68} ${y + s * 0.54} L${x + s * 0.84} ${y + s * 0.78} Z`}
          />
        </g>
      );
    case 'batch':
      return (
        <g>
          <rect x={x + s * 0.22} y={y + s * 0.16} width={s * 0.6} height={s * 0.6} rx={s * 0.1} fill="none" stroke="#ffffff" strokeWidth={s * 0.07} />
          <rect x={x + s * 0.16} y={y + s * 0.28} width={s * 0.6} height={s * 0.6} rx={s * 0.1} fill="#ffffff" opacity="0.92" />
          <circle cx={x + s * 0.36} cy={y + s * 0.48} r={s * 0.06} fill={FMT_COLORS.batch} />
          <path
            d={`M${x + s * 0.24} ${y + s * 0.82} L${x + s * 0.42} ${y + s * 0.62} L${x + s * 0.55} ${y + s * 0.74} L${x + s * 0.63} ${y + s * 0.64} L${x + s * 0.72} ${y + s * 0.82} Z`}
            fill={FMT_COLORS.batch}
          />
        </g>
      );
  }
};

const Tile: React.FC<{ fmt: Fmt; x: number; y: number; s: number; ring?: boolean }> = ({ fmt, x, y, s, ring }) => (
  <g>
    <rect
      x={x}
      y={y}
      width={s}
      height={s}
      rx={s * 0.24}
      fill={FMT_COLORS[fmt]}
      stroke={ring ? '#ffffff' : 'none'}
      strokeWidth={ring ? 1.1 : 0}
    />
    <TileGlyph fmt={fmt} x={x} y={y} s={s} />
  </g>
);

// Factory for a FROM -> TO pair icon (viewBox 32x24).
export const pairIcon =
  (from: Fmt, to: Fmt): React.FC<IconProps> =>
  ({ className }) => (
    <svg viewBox="0 0 32 24" className={className} aria-hidden="true">
      <path d="M2.5 20.6c1.8 1.7 4.2 2.5 6.8 2.3" stroke="#C3CAD4" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      <Tile fmt={from} x={1} y={1} s={15} />
      <Tile fmt={to} x={16} y={8} s={15} ring />
    </svg>
  );

// Factory for a single centered tile icon (viewBox 24x24).
export const singleTileIcon =
  (fmt: Fmt): React.FC<IconProps> =>
  ({ className }) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <Tile fmt={fmt} x={3.5} y={3.5} s={17} />
    </svg>
  );

export const WordFileIcon = singleTileIcon('word');
export const PdfFileIcon = singleTileIcon('pdf');
export const ExcelFileIcon = singleTileIcon('excel');
export const PptFileIcon = singleTileIcon('ppt');
export const CsvFileIcon = singleTileIcon('csv');
export const HtmlFileIcon = singleTileIcon('html');
export const TextFileIcon = singleTileIcon('text');
export const ImageFileIcon = singleTileIcon('image');
export const BatchFileIcon = singleTileIcon('batch');

// Half-black / half-white diamond for Invert Image.
export const InvertFileIcon: React.FC<IconProps> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="2" transform="rotate(45 12 12)" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
    <path d="M12 2.9 L21.1 12 L12 21.1 z" fill="#1F2937" />
  </svg>
);

// Pink sparkle tile for Image Translator.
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
