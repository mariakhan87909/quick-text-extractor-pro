import React from 'react';
import { Table2, LayoutGrid, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { WordToExcelTool } from '@/components/tools/OfficeTools';

const WordToExcel: React.FC = () => (
  <ToolShell
    path="/word-to-excel"
    title="Word to Excel Converter"
    metaTitle="Word to Excel — Move Word Tables into XLSX, Free"
    metaDescription="Convert Word documents to Excel online for free. Tables in your .docx become real spreadsheet sheets with rows and columns intact. No signup."
    keywords="word to excel, docx to xlsx, convert word table to excel, word to spreadsheet"
    badge="Free Word to Excel converter"
    heroTitle="Liberate the Tables Trapped in Your Word Files"
    heroSubtitle="Word documents full of data tables belong in a spreadsheet. This converter lifts every table out of your .docx and writes it into an Excel workbook — one sheet per table."
    appName="Word to Excel Converter"
    appDescription="Free online tool that converts tables from Word (.docx) documents into an Excel (.xlsx) workbook."
    ratingValue="4.6"
    ratingCount="694"
    features={[
      { icon: Table2, title: 'Tables become sheets', text: 'Each table in the document gets its own worksheet with rows and columns preserved, so the data lands ready for sorting, filtering and formulas.' },
      { icon: LayoutGrid, title: 'Text documents handled too', text: 'A document without tables is exported as a tidy single-column sheet of its paragraphs — nothing is wasted.' },
      { icon: Zap, title: 'Instant local conversion', text: 'The .docx is unzipped and read in your browser; the workbook is ready in seconds with no upload wait.' },
      { icon: ShieldCheck, title: 'No server sees your data', text: 'Financial tables, lists and records are converted entirely on your device.' },
    ]}
    howTo={[
      'Upload the .docx containing your tables.',
      'Press "Convert to Excel".',
      'Download the .xlsx and open it in Excel or Google Sheets.',
    ]}
    faqs={[
      { q: 'What happens to text outside tables?', a: 'If the document has tables, those become the workbook sheets. If it has no tables at all, the paragraphs are exported as a single-column text sheet.' },
      { q: 'Do formulas in Word tables carry over?', a: 'Word table values are exported as the values shown in the document. You can add live Excel formulas after conversion.' },
      { q: 'Merged cells?', a: 'Merged cells are exported as their visible values in their grid positions; check heavily-merged layouts once in Excel to tidy up.' },
      { q: 'Is it free?', a: 'Yes — no account, no limits, no watermark.' },
    ]}
  >
    <WordToExcelTool />
  </ToolShell>
);

export default WordToExcel;
