/**
 * Spreadsheet tools: Excel→CSV, CSV→Excel, Excel→JPG, Excel→PDF.
 * Uses the local miniXlsx reader/writer (no SheetJS dependency).
 */
import React, { useCallback } from 'react';
import ToolCard, { type ToolOutput } from './ToolCard';
import { readXlsxSheets, parseCsv, buildXlsxBlob, toCsv, type XlsxCell } from '@/utils/miniXlsx';

const tableHtml = (data: XlsxCell[][]): string => {
  const rows = data
    .map(
      (row, ri) =>
        `<tr>${row
          .map((cell) => {
            const s = cell === null || cell === undefined ? '' : String(cell);
            const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
            return ri === 0
              ? `<th style="border:1px solid #999;padding:6px 10px;background:#eef2ff;font-family:Arial;font-size:13px;text-align:left;">${esc}</th>`
              : `<td style="border:1px solid #bbb;padding:6px 10px;font-family:Arial;font-size:13px;">${esc}</td>`;
          })
          .join('')}</tr>`
    )
    .join('');
  return `<table style="border-collapse:collapse;background:#fff;">${rows}</table>`;
};

const sheetCanvas = async (file: File): Promise<HTMLCanvasElement> => {
  const sheets = await readXlsxSheets(file);
  if (!sheets.length || !sheets[0].data.length) throw new Error('No data found in this workbook.');
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-10000px;top:0;background:#ffffff;padding:24px;';
  host.innerHTML = tableHtml(sheets[0].data.slice(0, 200));
  document.body.appendChild(host);
  try {
    const html2canvas = (await import('html2canvas')).default;
    return await html2canvas(host, { scale: 2, backgroundColor: '#ffffff' });
  } finally {
    document.body.removeChild(host);
  }
};

// ── Excel to CSV ────────────────────────────────────────────────────────────
export const ExcelToCsvTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const sheets = await readXlsxSheets(file);
    if (!sheets.length) throw new Error('No sheets found in this workbook.');
    return sheets.map((s) => ({
      name: `${file.name.replace(/\.xlsx$/i, '')}-${s.name}.csv`,
      blob: new Blob([toCsv(s.data)], { type: 'text/csv' }),
    }));
  }, []);
  return <ToolCard accept=".xlsx" acceptLabel="Excel .xlsx files" maxSizeMB={25} convertLabel="Convert to CSV" onConvert={onConvert} />;
};

// ── CSV to Excel ────────────────────────────────────────────────────────────
export const CsvToExcelTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const text = await file.text();
    const rows = parseCsv(text);
    if (!rows.length) throw new Error('That CSV file looks empty.');
    const blob = await buildXlsxBlob([{ name: 'Sheet1', data: rows }]);
    return [{ name: file.name.replace(/\.csv$/i, '') + '.xlsx', blob }];
  }, []);
  return <ToolCard accept=".csv,text/csv" acceptLabel="CSV files" maxSizeMB={25} convertLabel="Convert to Excel" onConvert={onConvert} />;
};

// ── Excel to JPG ────────────────────────────────────────────────────────────
export const ExcelToJpgTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const canvas = await sheetCanvas(file);
    const blob: Blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/jpeg', 0.92));
    return [{ name: file.name.replace(/\.xlsx$/i, '') + '.jpg', blob }];
  }, []);
  return <ToolCard accept=".xlsx" acceptLabel="Excel .xlsx files (first sheet, up to 200 rows)" maxSizeMB={25} convertLabel="Convert to JPG" onConvert={onConvert} />;
};

// ── Excel to PDF ────────────────────────────────────────────────────────────
export const ExcelToPdfTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const canvas = await sheetCanvas(file);
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: canvas.width > canvas.height ? 'landscape' : 'portrait' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const img = canvas.toDataURL('image/jpeg', 0.95);
    const imgH = (canvas.height * pageW) / canvas.width;
    let left = imgH;
    let pos = 0;
    pdf.addImage(img, 'JPEG', 0, pos, pageW, imgH);
    left -= pageH;
    while (left > 0) {
      pos -= pageH;
      pdf.addPage();
      pdf.addImage(img, 'JPEG', 0, pos, pageW, imgH);
      left -= pageH;
    }
    return [{ name: file.name.replace(/\.xlsx$/i, '') + '.pdf', blob: pdf.output('blob') }];
  }, []);
  return <ToolCard accept=".xlsx" acceptLabel="Excel .xlsx files (first sheet, up to 200 rows)" maxSizeMB={25} convertLabel="Convert to PDF" onConvert={onConvert} />;
};
