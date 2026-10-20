import React from 'react';
import { Table2, Grid3x3, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { JpgToExcelTool } from '@/components/tools/ImageTools';

const JpgToExcel: React.FC = () => (
  <ToolShell
    path="/jpg-to-excel"
    title="JPG to Excel Converter"
    metaTitle="JPG to Excel — Convert Image Tables to XLSX Online, Free"
    metaDescription="Turn a photo or screenshot of a table into an Excel spreadsheet online for free. OCR detects rows and columns and writes real cells. No signup."
    keywords="jpg to excel, image to excel, photo to spreadsheet, screenshot table to excel, convert image table to xlsx"
    badge="Free JPG to Excel converter"
    heroTitle="Photograph a Table, Get a Spreadsheet"
    heroSubtitle="Snap a picture of a printed table, a whiteboard grid or a screenshot — OCR reads every word, detects the rows and columns, and hands you a genuine Excel file."
    appName="JPG to Excel Converter"
    appDescription="Free online tool that converts images of tables into editable Excel (.xlsx) spreadsheets using OCR."
    ratingValue="4.7"
    ratingCount="1289"
    features={[
      { icon: Grid3x3, title: 'Row and column detection', text: 'Words are positioned with coordinates, clustered into rows, and aligned into columns — figures stay in their own cells rather than merging into one string.' },
      { icon: Table2, title: 'A real .xlsx, not a photo', text: 'The output opens in Excel, Google Sheets and LibreOffice with values in cells, ready to sort, sum and verify.' },
      { icon: Zap, title: 'Fast browser processing', text: 'Reading and building the sheet happen locally, so even a dense table converts in well under a minute.' },
      { icon: ShieldCheck, title: 'Private by design', text: 'Receipts, marksheets and ledgers are read on your own device — the image is never uploaded anywhere.' },
    ]}
    howTo={[
      'Upload a clear photo or screenshot of your table.',
      'Press "Convert to Excel" and let the OCR map the grid.',
      'Download the .xlsx and check the cells in your spreadsheet app.',
    ]}
    faqs={[
      { q: 'How accurate is it on photos of printed tables?', a: 'Straight-on, well-lit photos of printed tables convert very accurately. Skewed angles, shadows and handwriting lower accuracy — a flat scan or screenshot works best.' },
      { q: 'What if the table has merged cells?', a: 'Merged headings are placed in their dominant column. A quick tidy-up after conversion handles unusual layouts.' },
      { q: 'Are numbers recognised as numbers?', a: 'Recognised values are written into cells as text; clean numeric columns can be reformatted to numbers in Excel with one click if you want to calculate with them.' },
      { q: 'Does it cost anything?', a: 'No — free, without signup or watermarks.' },
    ]}
  >
    <JpgToExcelTool />
  </ToolShell>
);

export default JpgToExcel;
