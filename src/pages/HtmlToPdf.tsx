import React from 'react';
import { Eye, Code, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { HtmlToPdfTool } from '@/components/tools/PdfTools';

const HtmlToPdf: React.FC = () => (
  <ToolShell
    path="/html-to-pdf"
    title="HTML to PDF Converter"
    metaTitle="HTML to PDF — Convert HTML Code to a PDF File, Free"
    metaDescription="Paste HTML, preview it live, and download it as a PDF online for free. Great for invoices, receipts, letters and saved web snippets. No signup."
    keywords="html to pdf, convert html to pdf, html code to pdf, save html as pdf online"
    badge="Free HTML to PDF converter"
    heroTitle="See Your HTML, Then Save It as a PDF"
    heroSubtitle="Write or paste HTML on the left, watch it render live on the right, and download a clean A4 PDF of the result — perfect for invoices, certificates and reports."
    appName="HTML to PDF Converter"
    appDescription="Free online tool that renders pasted HTML and exports it as an A4 PDF document."
    ratingValue="4.6"
    ratingCount="689"
    features={[
      { icon: Eye, title: 'Live side-by-side preview', text: 'The preview updates as you type, so what you download is exactly what you see — no surprise layouts after conversion.' },
      { icon: Code, title: 'Inline styles welcome', text: 'Use style attributes for fonts, colors and tables — receipts, invoices and formatted letters come out looking the way you designed them.' },
      { icon: Zap, title: 'Multi-page handled', text: 'Long content is flowed across A4 pages automatically when the PDF is generated.' },
      { icon: ShieldCheck, title: 'Rendered on your machine', text: 'Your HTML and its content never leave the browser — a safe way to PDF draft contracts and internal documents.' },
    ]}
    howTo={[
      'Paste or type your HTML into the code box.',
      'Check the live preview on the right.',
      'Press "Download PDF".',
    ]}
    faqs={[
      { q: 'Can I convert a whole website by URL?', a: 'This tool converts HTML you paste in. To capture a live page, copy its HTML (right-click → View source) and paste it here — external images and scripts from the page may not load for security reasons.' },
      { q: 'Do CSS styles work?', a: 'Inline styles and simple embedded styles render well. Complex frameworks and JavaScript-driven layouts are outside what a static render can capture.' },
      { q: 'What page size is the PDF?', a: 'Standard A4. Content wider than the preview panel scales across pages.' },
      { q: 'Is it free?', a: 'Yes — unlimited use, no signup, no watermark.' },
    ]}
  >
    <HtmlToPdfTool />
  </ToolShell>
);

export default HtmlToPdf;
