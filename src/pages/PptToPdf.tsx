import React from 'react';
import { Presentation, FileText, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PptToPdfTool } from '@/components/tools/OfficeTools';

const PptToPdf: React.FC = () => (
  <ToolShell
    path="/ppt-to-pdf"
    title="PPT to PDF Converter"
    metaTitle="PPT to PDF — Convert PowerPoint Slides to PDF, Free"
    metaDescription="Convert PowerPoint (.pptx) presentations into a PDF handout online for free. Slide titles and bullet text are preserved, one slide per page. No signup."
    keywords="ppt to pdf, pptx to pdf, convert powerpoint to pdf, slides to pdf online"
    badge="Free PowerPoint to PDF converter"
    heroTitle="Turn Your Slides into a Handout-Ready PDF"
    heroSubtitle="Upload a .pptx and get a clean PDF with one slide per page — titles prominent, bullets readable — perfect for emailing after a talk or printing as notes."
    appName="PPT to PDF Converter"
    appDescription="Free online tool that converts PowerPoint (.pptx) presentations into a one-slide-per-page PDF."
    ratingValue="4.5"
    ratingCount="587"
    features={[
      { icon: Presentation, title: 'One slide per page', text: 'Every slide becomes its own landscape PDF page in the original order, so the handout follows your presentation beat for beat.' },
      { icon: FileText, title: 'Titles and bullets kept', text: 'Slide text is extracted from the presentation itself — the heading leads, the points follow, and nothing is re-typed by hand.' },
      { icon: Zap, title: 'No PowerPoint needed', text: 'The .pptx is read directly in the browser — convert decks on any machine, even without Office installed.' },
      { icon: ShieldCheck, title: 'Pitch decks stay private', text: 'Unreleased slides and internal decks are processed locally, never uploaded to a conversion server.' },
    ]}
    howTo={[
      'Upload your .pptx presentation.',
      'Press "Convert to PDF".',
      'Download the PDF handout.',
    ]}
    faqs={[
      { q: 'Will animations and transitions appear in the PDF?', a: 'PDF is a static format, so animations and transitions are not included — the PDF carries each slide\'s titles and text content.' },
      { q: 'What about image-heavy slides?', a: 'Slides are rebuilt from their text content in a clean handout style. For pixel-perfect visual copies of slides, present from PowerPoint and use its built-in PDF export.' },
      { q: 'Does it support the old .ppt format?', a: 'Only .pptx is supported. Save older .ppt files as .pptx in PowerPoint or Google Slides first.' },
      { q: 'Is it free?', a: 'Yes — unlimited, no signup, no watermark.' },
    ]}
  >
    <PptToPdfTool />
  </ToolShell>
);

export default PptToPdf;
