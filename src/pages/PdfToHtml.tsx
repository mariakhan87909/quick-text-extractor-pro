import React from 'react';
import { Code, LayoutTemplate, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PdfToHtmlTool } from '@/components/tools/PdfTools';

const PdfToHtml: React.FC = () => (
  <ToolShell
    path="/pdf-to-html"
    title="PDF to HTML Converter"
    metaTitle="PDF to HTML — Convert PDF Documents to Web Pages, Free"
    metaDescription="Convert a PDF into a standalone HTML page online for free. Text is placed at its original position so the web version looks like the PDF. No signup."
    keywords="pdf to html, convert pdf to html, pdf to web page, pdf html converter"
    badge="Free PDF to HTML converter"
    heroTitle="Publish Your PDF as a Real Web Page"
    heroSubtitle="This converter rebuilds each PDF page in HTML with the text sitting exactly where it sat in the document — open it in any browser, style it, or embed it in your site."
    appName="PDF to HTML Converter"
    appDescription="Free online tool that converts PDF pages into standalone HTML documents preserving text positions."
    ratingValue="4.6"
    ratingCount="743"
    features={[
      { icon: LayoutTemplate, title: 'Position-faithful layout', text: 'Lines are absolutely positioned at their original coordinates and sizes, so headings, columns and spacing look like the source PDF instead of one long text dump.' },
      { icon: Code, title: 'One self-contained file', text: 'You get a single .html file with inline styling — easy to host, email, or drop into an existing project and restyle.' },
      { icon: Zap, title: 'Selectable, searchable text', text: 'Unlike a screenshot of the page, the HTML keeps genuine text: visitors can select it, search it, and screen readers can read it.' },
      { icon: ShieldCheck, title: 'Processed locally', text: 'Your PDF is converted in your own browser; the document never passes through a server.' },
    ]}
    howTo={[
      'Upload the PDF you want to publish.',
      'Press "Convert to HTML".',
      'Download the .html file and open it in any browser.',
    ]}
    faqs={[
      { q: 'Does the HTML include the PDF images?', a: 'This converter focuses on the text layout of each page. Embedded images from the PDF are not carried into the HTML file.' },
      { q: 'Can I edit the result?', a: 'Yes — it is plain HTML with inline CSS. Open it in any editor to change colors, fonts or content.' },
      { q: 'Will it look identical to the PDF?', a: 'Text positions and sizes are preserved closely. Exact font rendering can vary slightly between browsers, as with any web page.' },
      { q: 'Is it free?', a: 'Yes, completely — no signup and no watermark.' },
    ]}
  >
    <PdfToHtmlTool />
  </ToolShell>
);

export default PdfToHtml;
