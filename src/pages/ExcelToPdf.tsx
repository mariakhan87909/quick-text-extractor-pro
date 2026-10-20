import React from 'react';
import { FileText, Table2, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { ExcelToPdfTool } from '@/components/tools/ExcelTools';

const ExcelToPdf: React.FC = () => (
  <ToolShell
    path="/excel-to-pdf"
    title="Excel to PDF Converter"
    metaTitle="Excel to PDF — Convert XLSX to a Print-Ready PDF, Free"
    metaDescription="Convert Excel spreadsheets to PDF online for free. The sheet is laid out as a clean table on A4 pages, ready to email, print or archive. No signup."
    keywords="excel to pdf, xlsx to pdf, convert spreadsheet to pdf online, excel sheet to pdf"
    badge="Free Excel to PDF converter"
    heroTitle="Send Spreadsheets as Polished PDFs"
    heroSubtitle="Invoices, quotes and reports read better as PDF. This tool lays your sheet out as a clean table on A4 pages — fixed, printable, and impossible to edit by accident."
    appName="Excel to PDF Converter"
    appDescription="Free online tool that converts the first sheet of an Excel workbook into a print-ready PDF."
    ratingValue="4.7"
    ratingCount="1246"
    features={[
      { icon: Table2, title: 'Proper table layout', text: 'The sheet is drawn as a bordered table with a highlighted header row, so the PDF looks deliberate rather than like a screenshot.' },
      { icon: FileText, title: 'Smart page orientation', text: 'Wide sheets automatically use landscape pages and long sheets flow across multiple pages, keeping figures readable.' },
      { icon: Zap, title: 'Generated locally, instantly', text: 'Parsing and typesetting happen in your browser, so the PDF downloads in seconds.' },
      { icon: ShieldCheck, title: 'Figures stay confidential', text: 'Payroll, pricing and accounts files are converted on your own device — never uploaded.' },
    ]}
    howTo={[
      'Upload your .xlsx workbook.',
      'Press "Convert to PDF".',
      'Download and share the PDF.',
    ]}
    faqs={[
      { q: 'Which sheet is converted?', a: 'The first sheet, up to its first 200 rows. Put the sheet you want to send at the front of the workbook before converting.' },
      { q: 'Do formulas show their results?', a: 'Yes — the PDF shows the values displayed in the sheet, which is what a recipient needs.' },
      { q: 'Can the recipient edit the PDF back into a sheet?', a: 'Not with this output — it is a fixed document meant for reading and printing, which is usually the point of sending a PDF.' },
      { q: 'Is it free?', a: 'Completely free, no signup, no watermark.' },
    ]}
  >
    <ExcelToPdfTool />
  </ToolShell>
);

export default ExcelToPdf;
