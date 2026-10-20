import React from 'react';
import { Image as ImageIcon, Table2, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { ExcelToJpgTool } from '@/components/tools/ExcelTools';

const ExcelToJpg: React.FC = () => (
  <ToolShell
    path="/excel-to-jpg"
    title="Excel to JPG Converter"
    metaTitle="Excel to JPG — Turn a Spreadsheet into an Image, Free"
    metaDescription="Convert an Excel spreadsheet into a JPG image online for free. Share a table in chats, posts and slides without sending the whole workbook. No signup."
    keywords="excel to jpg, xlsx to image, spreadsheet to jpg, convert excel sheet to picture"
    badge="Free Excel to JPG converter"
    heroTitle="Share Your Spreadsheet as a Picture"
    heroSubtitle="Sometimes a table just needs to be seen, not edited. This tool snapshots the first sheet of your workbook as a crisp JPG — perfect for chats, posts and slide decks."
    appName="Excel to JPG Converter"
    appDescription="Free online tool that renders the first sheet of an Excel workbook as a JPG image."
    ratingValue="4.6"
    ratingCount="763"
    features={[
      { icon: Table2, title: 'Clean table snapshot', text: 'Rows and columns are drawn as a tidy table image with the header row styled, so the picture is readable at a glance.' },
      { icon: ImageIcon, title: 'Sharable anywhere', text: 'A JPG displays everywhere — WhatsApp, email, social posts — for people who do not have Excel and should not edit the data.' },
      { icon: Zap, title: 'High-resolution output', text: 'The sheet is rendered at double scale, keeping figures and labels legible even when zoomed.' },
      { icon: ShieldCheck, title: 'Workbook never uploaded', text: 'Your spreadsheet is read and rendered in the browser; the data stays on your device.' },
    ]}
    howTo={[
      'Upload your .xlsx workbook.',
      'Press "Convert to JPG".',
      'Download the image of the first sheet.',
    ]}
    faqs={[
      { q: 'Which sheet is converted?', a: 'The first sheet of the workbook. If your data lives on another sheet, move it to the front and convert again.' },
      { q: 'How many rows are included?', a: 'Up to the first 200 rows of the sheet, which covers the vast majority of shared snapshots.' },
      { q: 'Can people edit the data from the JPG?', a: 'No — that is the point. The image is a fixed snapshot, so figures cannot be changed or formulas inspected.' },
      { q: 'Is it free?', a: 'Yes, no signup and no watermark.' },
    ]}
  >
    <ExcelToJpgTool />
  </ToolShell>
);

export default ExcelToJpg;
