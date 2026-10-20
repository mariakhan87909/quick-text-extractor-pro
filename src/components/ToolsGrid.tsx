import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  FileType,
  FileType2,
  Image,
  ImageDown,
  Images,
  Languages,
  QrCode,
  ScanBarcode,
  Table2,
  Code,
  FileStack,
  Presentation,
  Contrast,
  type LucideIcon
} from 'lucide-react';

interface ToolItem {
  name: string;
  href: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

const tools: ToolItem[] = [
  { name: 'JPG to Word', href: '/jpg-to-word', icon: FileType2, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'PDF to Text', href: '/pdf-to-text', icon: FileText, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  { name: 'PDF to Word', href: '/pdf-to-word', icon: FileType, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'Text to PDF', href: '/text-to-pdf', icon: FileText, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'Text to Word', href: '/text-to-word', icon: FileType2, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'Invert Image', href: '/invert-image', icon: Contrast, iconBg: 'bg-slate-100', iconColor: 'text-slate-600' },
  { name: 'Text to Image', href: '/text-to-image', icon: Image, iconBg: 'bg-purple-100', iconColor: 'text-purple-600' },
  { name: 'Image to PDF', href: '/image-to-pdf', icon: ImageDown, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'Image Translator', href: '/image-translator', icon: Languages, iconBg: 'bg-pink-100', iconColor: 'text-pink-600' },
  { name: 'QR Code Scanner', href: '/qr-code-scanner', icon: QrCode, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'Word to PDF', href: '/word-to-pdf', icon: FileText, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'PDF to JPG', href: '/pdf-to-jpg', icon: Image, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'Merge PDF', href: '/merge-pdf', icon: FileStack, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'JPG to Excel', href: '/jpg-to-excel', icon: Table2, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { name: 'QR Code Generator', href: '/qr-code-generator', icon: QrCode, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'Word to JPG', href: '/word-to-jpg', icon: Image, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'PDF to Excel', href: '/pdf-to-excel', icon: Table2, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { name: 'Barcode Scanner', href: '/barcode-scanner', icon: ScanBarcode, iconBg: 'bg-purple-100', iconColor: 'text-purple-600' },
  { name: 'Excel to JPG', href: '/excel-to-jpg', icon: Images, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { name: 'PDF to CSV', href: '/pdf-to-csv', icon: Table2, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { name: 'HTML to PDF', href: '/html-to-pdf', icon: Code, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  { name: 'PDF to HTML', href: '/pdf-to-html', icon: Code, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'Bulk Image to Text', href: '/bulk-image-to-text', icon: Images, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  { name: 'Word to Excel', href: '/word-to-excel', icon: Table2, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'PPT to PDF', href: '/ppt-to-pdf', icon: Presentation, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'CSV to Excel', href: '/csv-to-excel', icon: Table2, iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600' },
  { name: 'Excel to CSV', href: '/excel-to-csv', icon: Table2, iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600' },
  { name: 'Excel to PDF', href: '/excel-to-pdf', icon: FileText, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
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
                  <span className={`flex items-center justify-center w-7 h-7 rounded-lg ${tool.iconBg} ${tool.iconColor} shrink-0`}>
                    <Icon className="w-4 h-4" strokeWidth={2} />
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
