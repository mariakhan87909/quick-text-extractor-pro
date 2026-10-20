import React from 'react';
import { FileSpreadsheet, Braces, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { CsvToExcelTool } from '@/components/tools/ExcelTools';

const CsvToExcel: React.FC = () => (
  <ToolShell
    path="/csv-to-excel"
    title="CSV to Excel Converter"
    metaTitle="CSV to Excel — Convert CSV Files to XLSX Online, Free"
    metaDescription="Turn CSV files into proper Excel workbooks online for free. Quoted fields, commas inside values and long files are parsed correctly. No signup."
    keywords="csv to excel, csv to xlsx, convert csv to excel online, import csv into excel file"
    badge="Free CSV to Excel converter"
    heroTitle="Give Your CSV a Proper Workbook"
    heroSubtitle="Raw CSV opens messy and unformatted. This converter parses it properly — quotes, commas inside values and all — and writes a clean Excel file you can format, filter and share."
    appName="CSV to Excel Converter"
    appDescription="Free online tool that converts CSV files into Microsoft Excel (.xlsx) workbooks."
    ratingValue="4.7"
    ratingCount="1017"
    features={[
      { icon: Braces, title: 'Real CSV parsing', text: 'A spec-aware parser handles quoted fields, embedded commas, doubled quotes and multi-line values — the cases that break naive split-by-comma tools.' },
      { icon: FileSpreadsheet, title: 'Native .xlsx output', text: 'The result is a genuine Excel workbook that opens in Microsoft Excel, Google Sheets and LibreOffice without import wizards.' },
      { icon: Zap, title: 'Converted in the browser', text: 'No uploads or waiting — the workbook is assembled locally and downloads immediately.' },
      { icon: ShieldCheck, title: 'Data never leaves your device', text: 'Export files from banks, shops and CRMs stay private because the conversion is entirely local.' },
    ]}
    howTo={[
      'Upload your .csv file.',
      'Press "Convert to Excel".',
      'Download the .xlsx workbook.',
    ]}
    faqs={[
      { q: 'My CSV uses semicolons instead of commas. Will it work?', a: 'This converter expects comma-separated files — the international CSV standard. If your export uses semicolons (common in some European Excel locales), re-export with commas or replace the delimiter in a text editor first.' },
      { q: 'Are numbers kept as text or numbers?', a: 'Values are written as they appear; numeric-looking values become cell values you can format and calculate with in Excel.' },
      { q: 'How large a CSV can I convert?', a: 'Files up to 25MB convert comfortably — that is hundreds of thousands of rows for typical data.' },
      { q: 'Is it free?', a: 'Yes — free, unlimited, no account.' },
    ]}
  >
    <CsvToExcelTool />
  </ToolShell>
);

export default CsvToExcel;
