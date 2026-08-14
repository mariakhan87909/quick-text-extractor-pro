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
  { name: 'JPG to Word', href: '#', icon: FileType2, iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
  { name: 'PDF to Text', href: '/pdf-to-text', icon: FileText, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  { name: 'PDF to Word', href: '/pdf-to-word', icon: FileType, iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
  { name: 'Text to PDF', href: '#', icon: FileText, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'Text to Word', href: '#', icon: FileType2, iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
  { name: 'Invert Image', href: '#', icon: Contrast, iconBg: 'bg-slate-100', iconColor: 'text-slate-600' },
  { name: 'Text to Image', href: '#', icon: Image, iconBg: 'bg-purple-100', iconColor: 'text-purple-600' },
  { name: 'Image to PDF', href: '/image-to-pdf', icon: ImageDown, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'Image Translator', href: '#', icon: Languages, iconBg: 'bg-pink-100', iconColor: 'text-pink-600' },
  { name: 'QR Code Scanner', href: '#', icon: QrCode, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'Word to PDF', href: '#', icon: FileText, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'PDF to JPG', href: '#', icon: Image, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'Merge PDF', href: '#', icon: FileStack, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'JPG to Excel', href: '#', icon: Table2, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { name: 'QR Code Generator', href: '#', icon: QrCode, iconBg: 'bg-violet-100', iconColor: 'text-violet-600' },
  { name: 'Word to JPG', href: '#', icon: Image, iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
  { name: 'PDF to Excel', href: '#', icon: Table2, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { name: 'Barcode Scanner', href: '#', icon: ScanBarcode, iconBg: 'bg-purple-100', iconColor: 'text-purple-600' },
  { name: 'Excel to JPG', href: '#', icon: Images, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { name: 'PDF to CSV', href: '#', icon: Table2, iconBg: 'bg-green-100', iconColor: 'text-green-600' },
  { name: 'HTML to PDF', href: '#', icon: Code, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  { name: 'PDF to HTML', href: '#', icon: Code, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
  { name: 'Bulk Image to Text', href: '/bulk-image-to-text', icon: Images, iconBg: 'bg-orange-100', iconColor: 'text-orange-600' },
  { name: 'Word to Excel', href: '#', icon: Table2, iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
  { name: 'PPT to PDF', href: '#', icon: Presentation, iconBg: 'bg-red-100', iconColor: 'text-red-600' },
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
