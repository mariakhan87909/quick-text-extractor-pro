import React from 'react';
import { Image as ImageIcon, Zap, ShieldCheck, FileStack } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PdfToJpgTool } from '@/components/tools/PdfTools';

const PdfToJpg: React.FC = () => (
  <ToolShell
    path="/pdf-to-jpg"
    title="PDF to JPG Converter"
    metaTitle="PDF to JPG — Convert PDF Pages to Images Online, Free"
    metaDescription="Convert every page of a PDF into high-quality JPG images online for free. Download pages individually or all at once as a ZIP. No signup, nothing uploaded."
    keywords="pdf to jpg, pdf to image, convert pdf pages to jpg, pdf to jpeg online"
    badge="Free PDF to JPG converter"
    heroTitle="Turn PDF Pages into Crisp JPG Images"
    heroSubtitle="Every page of your PDF is rendered at twice its normal resolution and saved as a JPG — ideal for sharing a page on social media, embedding in a presentation, or previewing anywhere."
    appName="PDF to JPG Converter"
    appDescription="Free online tool that renders each page of a PDF as a high-quality JPG image."
    ratingValue="4.8"
    ratingCount="1678"
    features={[
      { icon: ImageIcon, title: 'High-resolution rendering', text: 'Pages are rendered at 2× scale, so text stays sharp when the JPG is viewed full-screen or dropped into a slide or document.' },
      { icon: FileStack, title: 'Every page, one pass', text: 'Multi-page PDFs produce one JPG per page, neatly numbered — download the pages you need or grab them all as a ZIP.' },
      { icon: Zap, title: 'Runs entirely in your browser', text: 'The conversion happens on your device, which makes it fast and keeps confidential PDFs confidential.' },
      { icon: ShieldCheck, title: 'No watermarks, ever', text: 'The images come out clean — no logos stamped on your pages and no trial-version banners.' },
    ]}
    howTo={[
      'Upload your PDF file.',
      'Press "Convert to JPG" and wait a few seconds.',
      'Download each page image, or all of them together as a ZIP.',
    ]}
    faqs={[
      { q: 'What quality are the JPGs?', a: 'Pages render at double resolution with 92% JPEG quality — sharp enough for presentations, sharing and most print previews.' },
      { q: 'Can I convert just one page?', a: 'The tool converts all pages, but you can download only the ones you need — each page is offered as its own file.' },
      { q: 'Does it work with scanned PDFs?', a: 'Yes. Rendering does not depend on a text layer, so scanned and image-only PDFs convert just as well.' },
      { q: 'Is my PDF uploaded to a server?', a: 'No. Everything is rendered locally in your browser.' },
    ]}
  >
    <PdfToJpgTool />
  </ToolShell>
);

export default PdfToJpg;
