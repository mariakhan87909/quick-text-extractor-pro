import React from 'react';
import { FileText, Zap, ShieldCheck, Type } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { TextToPdfTool } from '@/components/tools/TextTools';

const TextToPdf: React.FC = () => (
  <ToolShell
    path="/text-to-pdf"
    title="Text to PDF Converter"
    metaTitle="Text to PDF — Type or Paste Text, Download a PDF Free"
    metaDescription="Turn plain text into a clean PDF document online for free. Paste your text, click once, and download a print-ready A4 PDF. No signup, nothing uploaded."
    keywords="text to pdf, txt to pdf, convert text to pdf, paste text to pdf, plain text pdf maker"
    badge="Free text to PDF maker"
    heroTitle="Create a Clean PDF From Plain Text"
    heroSubtitle="Paste in notes, an essay, a list or a letter — this tool typesets it into a tidy A4 PDF with proper page breaks, ready to print, email or archive."
    appName="Text to PDF Converter"
    appDescription="Free online tool that converts plain text into a clean, print-ready PDF document."
    ratingValue="4.7"
    ratingCount="1211"
    features={[
      { icon: Type, title: 'Automatic typesetting', text: 'Long lines are wrapped to the page and new pages are added as your text grows — the PDF comes out clean without any formatting work from you.' },
      { icon: Zap, title: 'Instant download', text: 'Your PDF is generated in your browser the moment you click. No processing queues and no "we emailed your file" delays.' },
      { icon: ShieldCheck, title: 'Your words stay yours', text: 'The text never leaves your device — ideal for private notes, drafts and documents you do not want on someone else\'s server.' },
      { icon: FileText, title: 'Print-ready A4 output', text: 'Standard A4 pages with comfortable margins and readable type, so the PDF prints exactly the way it looks on screen.' },
    ]}
    howTo={[
      'Type or paste your text into the box.',
      'Check it over — blank lines become spacing in the PDF.',
      'Press "Download PDF".',
      'Find the finished text-document.pdf in your downloads.',
    ]}
    faqs={[
      { q: 'Can I convert a very long text?', a: 'Yes. The tool flows text across as many A4 pages as it needs, so essays, chapters and long notes are handled automatically.' },
      { q: 'Does formatting like bold survive?', a: 'This tool is for plain text — bold and italics are not carried over. For styled documents, write in a Word file and use our Word to PDF converter instead.' },
      { q: 'Is my text uploaded anywhere?', a: 'No. PDF generation is fully local in your browser; nothing is sent to a server.' },
      { q: 'Is it free?', a: 'Completely free, no signup and no watermark.' },
    ]}
  >
    <TextToPdfTool />
  </ToolShell>
);

export default TextToPdf;
