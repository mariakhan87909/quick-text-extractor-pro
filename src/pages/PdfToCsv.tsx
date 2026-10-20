import React from 'react';
import { FileSpreadsheet, ShieldCheck, Zap, Braces } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PdfToCsvTool } from '@/components/tools/PdfTools';

const PdfToCsv: React.FC = () => (
  <ToolShell
    path="/pdf-to-csv"
    title="PDF to CSV Converter"
    metaTitle="PDF to CSV — Extract PDF Data as Comma-Separated Values, Free"
    metaDescription="Convert PDF tables and text into a CSV file online for free. Columns are detected from the page layout. Import the CSV anywhere — databases, spreadsheets, code. No signup."
    keywords="pdf to csv, convert pdf to csv, extract pdf data to csv, pdf table to csv"
    badge="Free PDF to CSV converter"
    heroTitle="Get Your PDF Data Out as CSV"
    heroSubtitle="CSV is the universal handshake between apps. This tool reads a PDF's rows and columns and writes them as clean comma-separated values you can import into anything."
    appName="PDF to CSV Converter"
    appDescription="Free online tool that extracts a PDF's text layer into a CSV file with layout-detected columns."
    ratingValue="4.6"
    ratingCount="932"
    features={[
      { icon: Braces, title: 'Clean, standard CSV', text: 'Values containing commas, quotes or line breaks are properly escaped, so the file imports correctly into Excel, databases and scripts without broken rows.' },
      { icon: FileSpreadsheet, title: 'Layout-based columns', text: 'Column positions are taken from the PDF itself, keeping figures and labels in separate fields instead of one merged blob.' },
      { icon: Zap, title: 'Instant and local', text: 'The conversion runs in your browser in seconds — no queues, no emailed results.' },
      { icon: ShieldCheck, title: 'Safe for private data', text: 'Because nothing is uploaded, extracting data from invoices or statements here does not expose them to third parties.' },
    ]}
    howTo={[
      'Upload a text-based PDF.',
      'Press "Convert to CSV".',
      'Download the .csv and import it wherever you need the data.',
    ]}
    faqs={[
      { q: 'What if my PDF is a scan?', a: 'Scanned PDFs have no text layer to extract. Convert the pages to images and use JPG to Excel, or OCR the document first with our image to text tool.' },
      { q: 'Which delimiter does the CSV use?', a: 'Standard commas, with RFC-style quoting around any value that contains commas or quotes.' },
      { q: 'Can I open the CSV in Excel?', a: 'Yes — it opens directly. If you prefer formulas and formatting, our PDF to Excel tool produces a native workbook instead.' },
      { q: 'Is there a cost?', a: 'None — free, unlimited, and no account required.' },
    ]}
  >
    <PdfToCsvTool />
  </ToolShell>
);

export default PdfToCsv;
