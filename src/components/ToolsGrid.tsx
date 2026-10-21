import React from 'react';
import { Link } from 'react-router-dom';
import {
  WordFileIcon,
  PdfFileIcon,
  ExcelFileIcon,
  PptFileIcon,
  CsvFileIcon,
  HtmlFileIcon,
  TextFileIcon,
  ImageFileIcon,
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
  // Converter pills carry a FROM -> TO icon pair (source format icon first,
  // target format icon second); utility tools carry a single icon.
  icons: FileIcon[];
}

const tools: ToolItem[] = [
  { name: 'JPG to Word', href: '/jpg-to-word', icons: [ImageFileIcon, WordFileIcon] },
  { name: 'PDF to Text', href: '/pdf-to-text', icons: [PdfFileIcon, TextFileIcon] },
  { name: 'PDF to Word', href: '/pdf-to-word', icons: [PdfFileIcon, WordFileIcon] },
  { name: 'Text to PDF', href: '/text-to-pdf', icons: [TextFileIcon, PdfFileIcon] },
  { name: 'Text to Word', href: '/text-to-word', icons: [TextFileIcon, WordFileIcon] },
  { name: 'Invert Image', href: '/invert-image', icons: [InvertFileIcon] },
  { name: 'Text to Image', href: '/text-to-image', icons: [TextFileIcon, ImageFileIcon] },
  { name: 'Image to PDF', href: '/image-to-pdf', icons: [ImageFileIcon, PdfFileIcon] },
  { name: 'Image Translator', href: '/image-translator', icons: [TranslateFileIcon] },
  { name: 'QR Code Scanner', href: '/qr-code-scanner', icons: [QrFileIcon] },
  { name: 'Word to PDF', href: '/word-to-pdf', icons: [WordFileIcon, PdfFileIcon] },
  { name: 'PDF to JPG', href: '/pdf-to-jpg', icons: [PdfFileIcon, ImageFileIcon] },
  { name: 'Merge PDF', href: '/merge-pdf', icons: [PdfFileIcon] },
  { name: 'JPG to Excel', href: '/jpg-to-excel', icons: [ImageFileIcon, ExcelFileIcon] },
  { name: 'QR Code Generator', href: '/qr-code-generator', icons: [QrFileIcon] },
  { name: 'Word to JPG', href: '/word-to-jpg', icons: [WordFileIcon, ImageFileIcon] },
  { name: 'PDF to Excel', href: '/pdf-to-excel', icons: [PdfFileIcon, ExcelFileIcon] },
  { name: 'Barcode Scanner', href: '/barcode-scanner', icons: [BarcodeFileIcon] },
  { name: 'Excel to JPG', href: '/excel-to-jpg', icons: [ExcelFileIcon, ImageFileIcon] },
  { name: 'PDF to CSV', href: '/pdf-to-csv', icons: [PdfFileIcon, CsvFileIcon] },
  { name: 'HTML to PDF', href: '/html-to-pdf', icons: [HtmlFileIcon, PdfFileIcon] },
  { name: 'PDF to HTML', href: '/pdf-to-html', icons: [PdfFileIcon, HtmlFileIcon] },
  { name: 'Bulk Image to Text', href: '/bulk-image-to-text', icons: [BatchFileIcon, TextFileIcon] },
  { name: 'Word to Excel', href: '/word-to-excel', icons: [WordFileIcon, ExcelFileIcon] },
  { name: 'PPT to PDF', href: '/ppt-to-pdf', icons: [PptFileIcon, PdfFileIcon] },
  { name: 'CSV to Excel', href: '/csv-to-excel', icons: [CsvFileIcon, ExcelFileIcon] },
  { name: 'Excel to CSV', href: '/excel-to-csv', icons: [ExcelFileIcon, CsvFileIcon] },
  { name: 'Excel to PDF', href: '/excel-to-pdf', icons: [ExcelFileIcon, PdfFileIcon] },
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
              const content = (
                <>
                  <span className="flex items-center gap-1 shrink-0">
                    {tool.icons.map((Icon, i) => (
                      <Icon key={i} className="w-5 h-5" />
                    ))}
                  </span>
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
