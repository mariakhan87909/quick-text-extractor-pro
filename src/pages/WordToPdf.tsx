import React from 'react';
import { FileText, Type, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { WordToPdfTool } from '@/components/tools/OfficeTools';

const WordToPdf: React.FC = () => (
  <ToolShell
    path="/word-to-pdf"
    title="Word to PDF Converter"
    metaTitle="Word to PDF — Convert DOCX to PDF Online, Free"
    metaDescription="Convert Microsoft Word (.docx) documents to PDF online for free. Formatting, tables and images are preserved in a clean print-ready PDF. No signup."
    keywords="word to pdf, docx to pdf, convert word to pdf online, word document to pdf"
    badge="Free Word to PDF converter"
    heroTitle="Convert Word Documents to PDF in One Click"
    heroSubtitle="Upload a .docx and download a faithful PDF: headings, bold text, tables and images stay where they belong, ready to share with anyone, anywhere."
    appName="Word to PDF Converter"
    appDescription="Free online tool that converts Word (.docx) documents into print-ready PDF files."
    ratingValue="4.8"
    ratingCount="1755"
    features={[
      { icon: Type, title: 'Formatting that survives', text: 'Bold, italics, heading sizes, alignment and tables are read from the document and reproduced in the PDF — not stripped down to plain text.' },
      { icon: FileText, title: 'Images kept in place', text: 'Pictures embedded in the Word file are carried into the rendered PDF at their positions in the flow of the document.' },
      { icon: Zap, title: 'No Office licence needed', text: 'The conversion runs without Microsoft Word installed — handy on Chromebooks, shared computers and phones.' },
      { icon: ShieldCheck, title: 'Private, local conversion', text: 'Your document is parsed and rendered in your browser. Resumes, contracts and letters never touch a server.' },
    ]}
    howTo={[
      'Upload your .docx file.',
      'Press "Convert to PDF".',
      'Download the PDF when the render finishes.',
    ]}
    faqs={[
      { q: 'Does it support older .doc files?', a: 'The converter works with the modern .docx format. Old binary .doc files should first be saved as .docx from Word or Google Docs.' },
      { q: 'Will my fonts look identical?', a: 'Text styling and sizes carry over; if your document relies on an exotic font that is not available in the browser, a close standard font is substituted for rendering.' },
      { q: 'Can I convert long documents?', a: 'Yes — long documents flow across as many A4 pages as they need.' },
      { q: 'Is it free?', a: 'Yes — no signup, no watermark, no page limit tolls.' },
    ]}
  >
    <WordToPdfTool />
  </ToolShell>
);

export default WordToPdf;
