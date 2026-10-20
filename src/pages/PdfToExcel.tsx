import React from 'react';
import { Table2, Columns3, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PdfToExcelTool } from '@/components/tools/PdfTools';

const PdfToExcel: React.FC = () => (
  <ToolShell
    path="/pdf-to-excel"
    title="PDF to Excel Converter"
    metaTitle="PDF to Excel — Extract PDF Tables into XLSX, Free"
    metaDescription="Convert PDF documents into Excel spreadsheets online for free. Text and table rows land in real spreadsheet cells you can sort, filter and calculate with. No signup."
    keywords="pdf to excel, pdf to xlsx, extract table from pdf to excel, convert pdf to spreadsheet"
    badge="Free PDF to Excel converter"
    heroTitle="Pull PDF Tables into a Real Spreadsheet"
    heroSubtitle="Invoices, price lists, statements and reports — the converter reads the PDF's text positions and rebuilds the rows and columns as a genuine Excel file, ready for sorting and formulas."
    appName="PDF to Excel Converter"
    appDescription="Free online tool that converts the text and tables of a PDF into an editable Excel (.xlsx) spreadsheet."
    ratingValue="4.7"
    ratingCount="1543"
    features={[
      { icon: Columns3, title: 'Columns detected from layout', text: 'Cell boundaries are inferred from where text actually sits on the page, so amounts stay in their own column instead of collapsing into one long string.' },
      { icon: Table2, title: 'A genuine .xlsx workbook', text: 'The result is a standard Excel file that opens in Microsoft Excel, Google Sheets and LibreOffice Calc — values in cells, ready for formulas.' },
      { icon: Zap, title: 'Every page included', text: 'Rows from all pages of the PDF are written into the sheet in reading order, so long statements convert in one go.' },
      { icon: ShieldCheck, title: 'Financial files stay local', text: 'Statements and invoices are parsed in your browser only — a safer route for documents you would never email to a stranger\'s server.' },
    ]}
    howTo={[
      'Upload a PDF that contains selectable text.',
      'Press "Convert to Excel".',
      'Download the .xlsx and open it in your spreadsheet app.',
    ]}
    faqs={[
      { q: 'Does it work on scanned PDFs?', a: 'This converter reads the PDF\'s built-in text layer. A scanned PDF (a photo of a document) has no text layer — run it through our image tools with OCR first, or use JPG to Excel on its pages.' },
      { q: 'How accurate is the column detection?', a: 'For neatly aligned tables it is very reliable. Irregular layouts with merged cells or heavy styling may need a few manual adjustments in Excel.' },
      { q: 'Are numbers stored as numbers?', a: 'Values are written as they appear in the PDF; clean numeric text is stored in cells ready for calculation, and you can reformat anything in Excel afterwards.' },
      { q: 'Is there a page limit?', a: 'No set limit — all pages are converted. Very long PDFs simply take a little longer.' },
    ]}
  >
    <PdfToExcelTool />
  </ToolShell>
);

export default PdfToExcel;
