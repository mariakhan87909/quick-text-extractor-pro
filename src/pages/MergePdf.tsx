import React from 'react';
import { FileStack, ListOrdered, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { MergePdfTool } from '@/components/tools/PdfTools';

const MergePdf: React.FC = () => (
  <ToolShell
    path="/merge-pdf"
    title="Merge PDF"
    metaTitle="Merge PDF — Combine Multiple PDFs into One File, Free"
    metaDescription="Merge two or more PDF files into a single document online for free. Arrange the order, click merge, download one combined PDF. No signup, files stay private."
    keywords="merge pdf, combine pdf, join pdf files, pdf merger online, merge pdf files free"
    badge="Free PDF merger"
    heroTitle="Combine Several PDFs into One Tidy Document"
    heroSubtitle="Contracts with annexes, chapters of a report, certificates for an application — add your PDFs, put them in the order you want, and download a single merged file."
    appName="Merge PDF"
    appDescription="Free online tool that combines multiple PDF files into one document, in the order you choose."
    ratingValue="4.8"
    ratingCount="2210"
    features={[
      { icon: ListOrdered, title: 'You control the order', text: 'Files are merged exactly in the sequence shown in the list. Remove and re-add files until the document flows the way you want.' },
      { icon: FileStack, title: 'Any number of pages', text: 'Merge small two-page letters or long multi-chapter reports — every page of every file is carried into the combined document.' },
      { icon: Zap, title: 'Fast local merging', text: 'The merge runs in your browser, which skips upload and download queues entirely and makes big batches noticeably quicker.' },
      { icon: ShieldCheck, title: 'Documents stay on your device', text: 'Merging confidential paperwork — contracts, IDs, statements — happens locally. Nothing is uploaded or kept anywhere.' },
    ]}
    howTo={[
      'Add two or more PDF files with the upload box.',
      'Check the order in the list; remove any file added by mistake.',
      'Press "Merge PDFs".',
      'Download the single combined merged.pdf.',
    ]}
    faqs={[
      { q: 'How many PDFs can I merge at once?', a: 'There is no fixed count limit — you can merge as many files as your browser memory comfortably handles. For very large batches, merging in two steps works well.' },
      { q: 'Will the merged PDF keep its quality?', a: 'Pages are rendered at double resolution during the merge, so text and images stay crisp. Note that text in the merged file is rendered as page content, which suits reading, printing and sharing.' },
      { q: 'Can I reorder files after adding them?', a: 'Yes — remove a file with the × button and add it again so it lands at the end, until the sequence is right.' },
      { q: 'Is merging really free?', a: 'Yes — no account, no page-count toll, no watermark on the output.' },
    ]}
  >
    <MergePdfTool />
  </ToolShell>
);

export default MergePdf;
