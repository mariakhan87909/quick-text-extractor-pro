import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface RelatedLink {
  to: string;
  label: string;
  description: string;
}

interface RelatedLinksProps {
  title?: string;
  currentPath?: string;
  links?: RelatedLink[];
}

const DEFAULT_LINKS: RelatedLink[] = [
  { to: '/', label: 'Image to Text Converter', description: 'Extract text from JPG, PNG & photos with AI OCR.' },
  { to: '/bulk-image-to-text', label: 'Bulk Image to Text', description: 'Batch OCR up to 50 images and download a ZIP.' },
  { to: '/pdf-to-text', label: 'PDF to Text', description: 'Convert PDF documents into editable plain text.' },
  { to: '/pdf-to-word', label: 'PDF to Word', description: 'Turn PDFs into fully editable DOCX files.' },
  { to: '/image-to-pdf', label: 'Image to PDF', description: 'Combine images into a single PDF document.' },
  { to: '/pdf-to-image', label: 'Extract Images from PDF', description: 'Pull every embedded image out of a PDF.' },
  { to: '/features', label: 'All Features', description: 'See everything Advance ImageToText can do.' },
  { to: '/blog', label: 'OCR Blog & Guides', description: 'Tips, tutorials and OCR best practices.' },
  { to: '/about', label: 'About Us', description: 'Learn more about our AI-powered OCR platform.' },
];

const RelatedLinks: React.FC<RelatedLinksProps> = ({
  title = 'Related tools & resources',
  currentPath,
  links,
}) => {
  const items = (links ?? DEFAULT_LINKS).filter((l) => l.to !== currentPath).slice(0, 6);

  return (
    <section className="py-8 sm:py-12">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6 text-center">
            {title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {items.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
                className="group bg-accent/30 hover:bg-accent/50 rounded-xl border border-border/50 hover:border-border hover:shadow-md transition-all duration-200 p-4 sm:p-5 flex items-start justify-between gap-3"
              >
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                    {link.label}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    {link.description}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-1" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RelatedLinks;
