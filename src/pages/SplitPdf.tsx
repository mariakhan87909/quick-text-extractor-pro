import { Scissors, ShieldCheck, FileCheck2 } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import SplitPdfTool from '@/components/tools/SplitPdfTool';

export default function SplitPdf() {
  return <ToolShell compactHero path="/split-pdf" title="Split PDF"
    metaTitle="Split PDF — Extract Pages & Split PDF Online Free"
    metaDescription="Split a PDF into separate files, choose custom page ranges or extract selected pages. Preview pages and download PDFs or a ZIP. Private, browser-based processing."
    keywords="split pdf, extract pdf pages, separate pdf pages, pdf splitter"
    badge="PDF tools" heroTitle="Split PDF" heroSubtitle="Separate your PDF into the pages you need."
    appName="Split PDF" appDescription="Split PDFs by page range, fixed intervals or selected pages without uploading your document."
    features={[
      { icon: Scissors, title: 'Flexible page selection', text: 'Separate every page, create custom ranges or extract selected pages into one PDF.' },
      { icon: FileCheck2, title: 'Original page quality', text: 'Pages are copied directly. Text remains selectable and images are not recompressed.' },
      { icon: ShieldCheck, title: 'Private by default', text: 'Your PDF is processed on your device, without uploading it to a server.' },
    ]}
    howTo={['Choose a PDF file.', 'Select page ranges, pages per PDF or individual pages.', 'Split the PDF and download individual files or a ZIP.']}
    faqs={[
      { q: 'Can I extract specific pages into one PDF?', a: 'Yes. Choose Extract selected pages and select the pages you want. They will be saved in their original order in one PDF.' },
      { q: 'Does splitting reduce PDF quality?', a: 'No. Pages are copied rather than converted to images, preserving their original content, dimensions and rotation.' },
      { q: 'Can I split a password-protected PDF?', a: 'Please unlock password-protected PDFs before uploading them. Encrypted files are not supported.' },
    ]}>
    <SplitPdfTool />
  </ToolShell>;
}