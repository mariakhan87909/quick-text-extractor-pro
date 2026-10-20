import React from 'react';
import { Image as ImageIcon, FileStack, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { WordToJpgTool } from '@/components/tools/OfficeTools';

const WordToJpg: React.FC = () => (
  <ToolShell
    path="/word-to-jpg"
    title="Word to JPG Converter"
    metaTitle="Word to JPG — Convert DOCX Pages to Images Online, Free"
    metaDescription="Convert a Word document into JPG images, one per page, online for free. Great for previews, thumbnails and sharing a document page anywhere. No signup."
    keywords="word to jpg, docx to jpg, convert word document to image, word to jpeg"
    badge="Free Word to JPG converter"
    heroTitle="Turn Word Pages into Shareable Images"
    heroSubtitle="Need a document page as a picture — for a preview, a post, or a chat? This tool renders each page of your .docx as a clean JPG you can use anywhere."
    appName="Word to JPG Converter"
    appDescription="Free online tool that renders Word (.docx) pages as JPG images."
    ratingValue="4.6"
    ratingCount="812"
    features={[
      { icon: ImageIcon, title: 'One image per page', text: 'Pages are rendered at double scale and sliced at A4 proportions, so each JPG corresponds to the page you would see in print.' },
      { icon: FileStack, title: 'Batch download friendly', text: 'Multi-page documents produce numbered page images — take them one by one or all together as a ZIP.' },
      { icon: Zap, title: 'No Word required', text: 'The document is rendered in the browser; you do not need Microsoft Office installed to preview or convert it.' },
      { icon: ShieldCheck, title: 'Documents stay local', text: 'Rendering happens on your device — private documents are never uploaded for conversion.' },
    ]}
    howTo={[
      'Upload your .docx file.',
      'Press "Convert to JPG".',
      'Download the page images you need.',
    ]}
    faqs={[
      { q: 'Why convert Word to JPG at all?', a: 'Images are the most portable preview format: they display in chats, social feeds and slide decks without fonts shifting or layouts breaking, and they cannot be accidentally edited.' },
      { q: 'What resolution are the images?', a: 'Pages render at 2× scale, giving crisp results that stay readable at full-screen size.' },
      { q: 'Does it support .doc (old format)?', a: 'Only .docx is supported. Save old .doc files as .docx first using Word or Google Docs.' },
      { q: 'Is it free?', a: 'Completely — no signup and no watermark.' },
    ]}
  >
    <WordToJpgTool />
  </ToolShell>
);

export default WordToJpg;
