import React from 'react';
import { Link } from 'react-router-dom';
import { bestPath, type LocaleCode } from '@/i18n/locales';
import {
  pairIcon,
  PdfFileIcon,
  InvertFileIcon,
  TranslateFileIcon,
  QrFileIcon,
  BarcodeFileIcon,
  BatchFileIcon,
} from '@/components/FileTypeIcons';

type FileIcon = React.FC<{ className?: string }>;

interface ToolItem {
  name: string;
  href: string;
  // Converter pills carry a FROM -> TO pair of overlapping format tiles;
  // utility tools carry a single tile/glyph.
  icon: FileIcon;
  wide?: boolean;
}

const tools: ToolItem[] = [
  { name: 'JPG to Word', href: '/jpg-to-word', icon: pairIcon('image', 'word'), wide: true },
  { name: 'PDF to Text', href: '/pdf-to-text', icon: pairIcon('pdf', 'text'), wide: true },
  { name: 'PDF to Word', href: '/pdf-to-word', icon: pairIcon('pdf', 'word'), wide: true },
  { name: 'Text to PDF', href: '/text-to-pdf', icon: pairIcon('text', 'pdf'), wide: true },
  { name: 'Text to Word', href: '/text-to-word', icon: pairIcon('text', 'word'), wide: true },
  { name: 'Invert Image', href: '/invert-image', icon: InvertFileIcon },
  { name: 'Text to Image', href: '/text-to-image', icon: pairIcon('text', 'image'), wide: true },
  { name: 'Image to PDF', href: '/image-to-pdf', icon: pairIcon('image', 'pdf'), wide: true },
  { name: 'Image Translator', href: '/image-translator', icon: TranslateFileIcon },
  { name: 'QR Code Scanner', href: '/qr-code-scanner', icon: QrFileIcon },
  { name: 'Word to PDF', href: '/word-to-pdf', icon: pairIcon('word', 'pdf'), wide: true },
  { name: 'PDF to JPG', href: '/pdf-to-jpg', icon: pairIcon('pdf', 'image'), wide: true },
  { name: 'Merge PDF', href: '/merge-pdf', icon: PdfFileIcon },
  { name: 'Split PDF', href: '/split-pdf', icon: PdfFileIcon },
  { name: 'JPG to Excel', href: '/jpg-to-excel', icon: pairIcon('image', 'excel'), wide: true },
  { name: 'QR Code Generator', href: '/qr-code-generator', icon: QrFileIcon },
  { name: 'Word to JPG', href: '/word-to-jpg', icon: pairIcon('word', 'image'), wide: true },
  { name: 'PDF to Excel', href: '/pdf-to-excel', icon: pairIcon('pdf', 'excel'), wide: true },
  { name: 'Barcode Scanner', href: '/barcode-scanner', icon: BarcodeFileIcon },
  { name: 'Excel to JPG', href: '/excel-to-jpg', icon: pairIcon('excel', 'image'), wide: true },
  { name: 'PDF to CSV', href: '/pdf-to-csv', icon: pairIcon('pdf', 'csv'), wide: true },
  { name: 'HTML to PDF', href: '/html-to-pdf', icon: pairIcon('html', 'pdf'), wide: true },
  { name: 'PDF to HTML', href: '/pdf-to-html', icon: pairIcon('pdf', 'html'), wide: true },
  { name: 'Bulk Image to Text', href: '/bulk-image-to-text', icon: BatchFileIcon },
  { name: 'Word to Excel', href: '/word-to-excel', icon: pairIcon('word', 'excel'), wide: true },
  { name: 'PPT to PDF', href: '/ppt-to-pdf', icon: pairIcon('ppt', 'pdf'), wide: true },
  { name: 'CSV to Excel', href: '/csv-to-excel', icon: pairIcon('csv', 'excel'), wide: true },
  { name: 'Excel to CSV', href: '/excel-to-csv', icon: pairIcon('excel', 'csv'), wide: true },
  { name: 'Excel to PDF', href: '/excel-to-pdf', icon: pairIcon('excel', 'pdf'), wide: true },
];

const ToolsGrid: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const baseClasses =
    "inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-full border border-border/60 bg-white hover:bg-accent/40 hover:border-border transition-colors shadow-sm text-sm font-medium text-foreground";

  return (
    <section className="py-8 sm:py-12">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-6 sm:mb-8 text-center">
            Other Tools
          </h2>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {tools.map((tool) => {
              const Icon = tool.icon;
              const content = (
                <>
                  <Icon className={tool.wide ? 'w-8 h-6 shrink-0' : 'w-6 h-6 shrink-0'} />
                  <span>{tool.name}</span>
                </>
              );

              if (tool.href === '#') {
                return (
                  <div key={tool.name} className={`${baseClasses} cursor-default opacity-80`}>
                    {content}
                  </div>
                );
              }

              return (
                <Link
                  key={tool.name}
                  to={bestPath(locale, tool.href)}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
                  className={baseClasses}
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ToolsGrid;
