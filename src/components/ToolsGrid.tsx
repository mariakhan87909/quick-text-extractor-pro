import React from 'react';
import { Link } from 'react-router-dom';

interface ToolItem {
  name: string;
  href: string;
  icon: React.ReactNode;
}

const toolIconStyle = "h-12 w-12 sm:h-14 sm:w-14 text-blue-500";

const ImageTextIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="8" y="10" width="36" height="30" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="M14 32 l8-10 6 7 4-5 8 8" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
    <circle cx="20" cy="20" r="3" stroke="currentColor" strokeWidth="1.5" />
    <rect x="30" y="24" width="26" height="22" rx="3" stroke="currentColor" strokeWidth="2" fill="none" />
    <line x1="35" y1="31" x2="51" y2="31" stroke="currentColor" strokeWidth="1.5" />
    <line x1="35" y1="36" x2="51" y2="36" stroke="currentColor" strokeWidth="1.5" />
    <line x1="35" y1="41" x2="45" y2="41" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const JpgWordIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="28" height="24" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="M12 28 l6-8 5 6 3-4 6 6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
    <circle cx="16" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <rect x="30" y="22" width="28" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="37" y="43" fontSize="11" fontWeight="bold" fill="currentColor" fontFamily="Arial">DOCX</text>
  </svg>
);

const PdfWordIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="10" y="31" fontSize="10" fontWeight="bold" fill="currentColor" fontFamily="Arial">PDF</text>
    <path d="M36 30 l4-4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <rect x="32" y="22" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="36" y="43" fontSize="10" fontWeight="bold" fill="currentColor" fontFamily="Arial">DOCX</text>
  </svg>
);

const TextPdfIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <line x1="12" y1="19" x2="26" y2="19" stroke="currentColor" strokeWidth="1.5" />
    <line x1="12" y1="24" x2="26" y2="24" stroke="currentColor" strokeWidth="1.5" />
    <line x1="12" y1="29" x2="22" y2="29" stroke="currentColor" strokeWidth="1.5" />
    <rect x="32" y="22" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="36" y="43" fontSize="10" fontWeight="bold" fill="currentColor" fontFamily="Arial">PDF</text>
  </svg>
);

const TextWordIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <line x1="12" y1="19" x2="26" y2="19" stroke="currentColor" strokeWidth="1.5" />
    <line x1="12" y1="24" x2="26" y2="24" stroke="currentColor" strokeWidth="1.5" />
    <line x1="12" y1="29" x2="22" y2="29" stroke="currentColor" strokeWidth="1.5" />
    <rect x="32" y="22" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="35" y="43" fontSize="10" fontWeight="bold" fill="currentColor" fontFamily="Arial">DOCX</text>
  </svg>
);

const InvertImageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="10" y="10" width="44" height="34" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="M18 36 l8-12 7 8 5-6 10 10" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
    <circle cx="22" cy="20" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M32 48 l-4 6 8 0z" stroke="currentColor" strokeWidth="1.5" fill="none" />
  </svg>
);

const TextImageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <line x1="12" y1="19" x2="26" y2="19" stroke="currentColor" strokeWidth="1.5" />
    <line x1="12" y1="24" x2="26" y2="24" stroke="currentColor" strokeWidth="1.5" />
    <line x1="12" y1="29" x2="22" y2="29" stroke="currentColor" strokeWidth="1.5" />
    <rect x="32" y="22" width="26" height="24" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="M38 38 l6-8 5 6 3-4 6 6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
  </svg>
);

const ImagePdfIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="28" height="24" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="M12 28 l6-8 5 6 3-4 6 6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
    <circle cx="16" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <rect x="30" y="22" width="28" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="36" y="43" fontSize="11" fontWeight="bold" fill="currentColor" fontFamily="Arial">PDF</text>
  </svg>
);

const ImageTranslatorIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="28" height="24" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="M12 28 l6-8 5 6 3-4 6 6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
    <circle cx="44" cy="38" r="14" stroke="currentColor" strokeWidth="2" />
    <text x="38" y="42" fontSize="12" fontWeight="bold" fill="currentColor" fontFamily="Arial">A文</text>
  </svg>
);

const QrCodeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="10" y="10" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
    <rect x="14" y="14" width="10" height="10" fill="currentColor" rx="1" />
    <rect x="36" y="10" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
    <rect x="40" y="14" width="10" height="10" fill="currentColor" rx="1" />
    <rect x="10" y="36" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
    <rect x="14" y="40" width="10" height="10" fill="currentColor" rx="1" />
    <rect x="36" y="36" width="6" height="6" fill="currentColor" rx="1" />
    <rect x="46" y="36" width="6" height="6" fill="currentColor" rx="1" />
    <rect x="36" y="46" width="6" height="6" fill="currentColor" rx="1" />
    <rect x="46" y="46" width="6" height="6" fill="currentColor" rx="1" />
  </svg>
);

const WordPdfIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="9" y="31" fontSize="10" fontWeight="bold" fill="currentColor" fontFamily="Arial">DOCX</text>
    <rect x="32" y="22" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="36" y="43" fontSize="10" fontWeight="bold" fill="currentColor" fontFamily="Arial">PDF</text>
  </svg>
);

const PdfJpgIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="10" y="31" fontSize="10" fontWeight="bold" fill="currentColor" fontFamily="Arial">PDF</text>
    <rect x="32" y="22" width="26" height="24" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="M38 38 l6-8 5 6 3-4 6 6" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
    <circle cx="42" cy="30" r="2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const PdfExtractImagesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={toolIconStyle}>
    <rect x="6" y="10" width="26" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
    <text x="10" y="31" fontSize="10" fontWeight="bold" fill="currentColor" fontFamily="Arial">PDF</text>
    <rect x="34" y="20" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M37 28 l3-4 3 3 2-2 3 3" stroke="currentColor" strokeWidth="1" fill="none" strokeLinejoin="round" />
    <rect x="40" y="34" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="47" cy="39" r="2" stroke="currentColor" strokeWidth="1" />
    <path d="M43 43 l3-3 2 2 2-2 3 3" stroke="currentColor" strokeWidth="1" fill="none" strokeLinejoin="round" />
  </svg>
);

const tools: ToolItem[] = [
  { name: 'Image To Text', href: '/', icon: <ImageTextIcon /> },
  { name: 'Jpg To Word', href: '#', icon: <JpgWordIcon /> },
  { name: 'Pdf To Word', href: '/pdf-to-word', icon: <PdfWordIcon /> },
  { name: 'Pdf To Text', href: '/pdf-to-text', icon: <TextPdfIcon /> },
  { name: 'Text To Pdf', href: '#', icon: <TextPdfIcon /> },
  { name: 'Text To Word', href: '#', icon: <TextWordIcon /> },
  { name: 'Invert Image', href: '#', icon: <InvertImageIcon /> },
  { name: 'Text To Image', href: '#', icon: <TextImageIcon /> },
  { name: 'Image To Pdf', href: '/image-to-pdf', icon: <ImagePdfIcon /> },
  { name: 'Image Translator', href: '#', icon: <ImageTranslatorIcon /> },
  { name: 'Qr Code Scanner', href: '#', icon: <QrCodeIcon /> },
  { name: 'Word To Pdf', href: '#', icon: <WordPdfIcon /> },
  
  { name: 'Extract Images', href: '/pdf-to-image', icon: <PdfExtractImagesIcon /> },
];

const ToolsGrid: React.FC = () => {
  return (
    <section className="py-8 sm:py-12">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-6 sm:mb-8 text-center">Other Tools</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {tools.map((tool) => {
              const content = (
                <div className="flex flex-col items-center justify-center py-6 sm:py-8 px-3 text-center group-hover:scale-[1.02] transition-transform duration-200">
                  <div className="mb-3 sm:mb-4 opacity-80 group-hover:opacity-100 transition-opacity">
                    {tool.icon}
                  </div>
                  <span className="text-sm sm:text-base font-medium text-foreground">
                    {tool.name}
                  </span>
                </div>
              );

              if (tool.href === '#') {
                return (
                  <div
                    key={tool.name}
                    className="group bg-accent/30 hover:bg-accent/50 rounded-xl border border-border/50 hover:border-border hover:shadow-md transition-all duration-200 cursor-default"
                  >
                    {content}
                  </div>
                );
              }

              return (
                <Link
                  key={tool.name}
                  to={tool.href}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
                  className="group bg-accent/30 hover:bg-accent/50 rounded-xl border border-border/50 hover:border-border hover:shadow-md transition-all duration-200"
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