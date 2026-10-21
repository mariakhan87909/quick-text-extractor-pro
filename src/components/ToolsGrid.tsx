import React from 'react';
import { Link } from 'react-router-dom';
import {
  WordFileIcon,
  PdfFileIcon,
  ExcelFileIcon,
  PptFileIcon,
  ImageFileIcon,
  PdfImageFileIcon,
  InvertFileIcon,
  TranslateFileIcon,
  QrFileIcon,
  BarcodeFileIcon,
  BatchFileIcon,
} from '@/components/FileTypeIcons';

interface ToolItem {
  name: string;
  href: string;
  icon: React.FC<{ className?: string }>;
}

const tools: ToolItem[] = [
  { name: 'JPG to Word', href: '/jpg-to-word', icon: WordFileIcon },
  { name: 'PDF to Text', href: '/pdf-to-text', icon: PdfFileIcon },
  { name: 'PDF to Word', href: '/pdf-to-word', icon: WordFileIcon },
  { name: 'Text to PDF', href: '/text-to-pdf', icon: PdfFileIcon },
  { name: 'Text to Word', href: '/text-to-word', icon: WordFileIcon },
  { name: 'Invert Image', href: '/invert-image', icon: InvertFileIcon },
  { name: 'Text to Image', href: '/text-to-image', icon: ImageFileIcon },
  { name: 'Image to PDF', href: '/image-to-pdf', icon: PdfFileIcon },
  { name: 'Image Translator', href: '/image-translator', icon: TranslateFileIcon },
  { name: 'QR Code Scanner', href: '/qr-code-scanner', icon: QrFileIcon },
  { name: 'Word to PDF', href: '/word-to-pdf', icon: PdfFileIcon },
  { name: 'PDF to JPG', href: '/pdf-to-jpg', icon: PdfImageFileIcon },
  { name: 'Merge PDF', href: '/merge-pdf', icon: PdfFileIcon },
  { name: 'JPG to Excel', href: '/jpg-to-excel', icon: ExcelFileIcon },
  { name: 'QR Code Generator', href: '/qr-code-generator', icon: QrFileIcon },
  { name: 'Word to JPG', href: '/word-to-jpg', icon: WordFileIcon },
  { name: 'PDF to Excel', href: '/pdf-to-excel', icon: ExcelFileIcon },
  { name: 'Barcode Scanner', href: '/barcode-scanner', icon: BarcodeFileIcon },
  { name: 'Excel to JPG', href: '/excel-to-jpg', icon: ExcelFileIcon },
  { name: 'PDF to CSV', href: '/pdf-to-csv', icon: ExcelFileIcon },
  { name: 'HTML to PDF', href: '/html-to-pdf', icon: PdfFileIcon },
  { name: 'PDF to HTML', href: '/pdf-to-html', icon: PdfFileIcon },
  { name: 'Bulk Image to Text', href: '/bulk-image-to-text', icon: BatchFileIcon },
  { name: 'Word to Excel', href: '/word-to-excel', icon: ExcelFileIcon },
  { name: 'PPT to PDF', href: '/ppt-to-pdf', icon: PptFileIcon },
  { name: 'CSV to Excel', href: '/csv-to-excel', icon: ExcelFileIcon },
  { name: 'Excel to CSV', href: '/excel-to-csv', icon: ExcelFileIcon },
  { name: 'Excel to PDF', href: '/excel-to-pdf', icon: PdfFileIcon },
];

const ToolsGrid: React.FC = () => {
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
                  <Icon className="w-6 h-6 shrink-0" />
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
                  to={tool.href}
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
