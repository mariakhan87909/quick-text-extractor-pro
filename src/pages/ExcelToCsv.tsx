import React from 'react';
import { FileSpreadsheet, Layers, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { ExcelToCsvTool } from '@/components/tools/ExcelTools';

const ExcelToCsv: React.FC = () => (
  <ToolShell
    path="/excel-to-csv"
    title="Excel to CSV Converter"
    metaTitle="Excel to CSV — Convert XLSX Sheets to CSV Files, Free"
    metaDescription="Convert Excel workbooks to CSV online for free. Every sheet becomes its own clean CSV file, ready for databases, imports and scripts. No signup."
    keywords="excel to csv, xlsx to csv, convert excel to csv online, export sheet as csv"
    badge="Free Excel to CSV converter"
    heroTitle="Export Every Sheet as Clean CSV"
    heroSubtitle="Need spreadsheet data in the universal format? Upload a workbook and get one properly-escaped CSV per sheet — imports cleanly into databases, CRMs and code."
    appName="Excel to CSV Converter"
    appDescription="Free online tool that exports each sheet of an Excel workbook as a separate CSV file."
    ratingValue="4.7"
    ratingCount="1098"
    features={[
      { icon: Layers, title: 'All sheets, not just the first', text: 'Multi-sheet workbooks are fully exported — each sheet is written to its own labelled CSV file in one pass.' },
      { icon: FileSpreadsheet, title: 'Correct quoting, guaranteed', text: 'Values containing commas, quotes or line breaks are quoted and escaped to spec, so imports never break mid-row.' },
      { icon: Zap, title: 'Instant, on-device', text: 'The workbook is parsed in your browser — conversion finishes in seconds without uploads or queues.' },
      { icon: ShieldCheck, title: 'Business data stays local', text: 'Customer lists and financial sheets never pass through a third-party server during conversion.' },
    ]}
    howTo={[
      'Upload your .xlsx workbook.',
      'Press "Convert to CSV".',
      'Download the CSV for each sheet.',
    ]}
    faqs={[
      { q: 'Do formulas export as values or formulas?', a: 'CSV carries the calculated values shown in the sheet, which is what importing tools expect. Formulas themselves are an Excel feature and stay behind in the workbook.' },
      { q: 'What delimiter and encoding are used?', a: 'Standard commas with UTF-8 text, the combination every major import tool understands.' },
      { q: 'Can I convert a single sheet only?', a: 'Every sheet is exported; simply keep the CSV files you need and delete the rest.' },
      { q: 'Is it free for big workbooks?', a: 'Yes — free, with no sheet-count charge.' },
    ]}
  >
    <ExcelToCsvTool />
  </ToolShell>
);

export default ExcelToCsv;
