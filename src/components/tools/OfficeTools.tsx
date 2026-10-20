/**
 * Office tools batch: Word→PDF, Word→JPG, Word→Excel, PPT→PDF.
 * .docx is parsed with the local docxRead util (no mammoth needed); .pptx is
 * read as the ZIP/XML it is. Rendering goes through an HTML snapshot +
 * html2canvas, so fonts/bold/tables survive visually.
 */
import React, { useCallback } from 'react';
import JSZip from 'jszip';
import ToolCard, { downloadBlob, type ToolOutput } from './ToolCard';
import { parseDocx, docxToHtml } from '@/utils/docxRead';
import { buildXlsxBlob } from '@/utils/miniXlsx';

const renderDocxCanvas = async (file: File): Promise<HTMLCanvasElement> => {
  const doc = await parseDocx(file);
  const html = docxToHtml(doc);
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-10000px;top:0;width:794px;background:#ffffff;padding:48px 56px;';
  host.innerHTML = html;
  document.body.appendChild(host);
  try {
    const html2canvas = (await import('html2canvas')).default;
    return await html2canvas(host, { scale: 2, backgroundColor: '#ffffff', width: 794 });
  } finally {
    document.body.removeChild(host);
  }
};

const canvasToPdf = async (canvas: HTMLCanvasElement): Promise<Blob> => {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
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
  return pdf.output('blob');
};

// ── Word to PDF ─────────────────────────────────────────────────────────────
export const WordToPdfTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const canvas = await renderDocxCanvas(file);
    const blob = await canvasToPdf(canvas);
    return [{ name: file.name.replace(/\.docx$/i, '') + '.pdf', blob }];
  }, []);
  return <ToolCard accept=".docx" acceptLabel="Word .docx files" maxSizeMB={25} convertLabel="Convert to PDF" onConvert={onConvert} />;
};

// ── Word to JPG ─────────────────────────────────────────────────────────────
export const WordToJpgTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const canvas = await renderDocxCanvas(file);
    const base = file.name.replace(/\.docx$/i, '');
    // Slice the tall render into A4-ratio pages.
    const ratio = 1.4142;
    const pageH = Math.floor(canvas.width * ratio);
    const outputs: ToolOutput[] = [];
    for (let y = 0, page = 1; y < canvas.height; y += pageH, page++) {
      const slice = document.createElement('canvas');
      slice.width = canvas.width;
      slice.height = Math.min(pageH, canvas.height - y);
      const ctx = slice.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, slice.width, slice.height);
      ctx.drawImage(canvas, 0, -y);
      const blob: Blob = await new Promise((res, rej) =>
        slice.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/jpeg', 0.92)
      );
      outputs.push({ name: `${base}-page-${page}.jpg`, blob });
    }
    return outputs;
  }, []);
  return <ToolCard accept=".docx" acceptLabel="Word .docx files" maxSizeMB={25} convertLabel="Convert to JPG" onConvert={onConvert} />;
};

// ── Word to Excel ───────────────────────────────────────────────────────────
export const WordToExcelTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const doc = await parseDocx(file);
    const tables = doc.blocks.filter((b) => b.kind === 'table') as Array<Extract<(typeof doc.blocks)[number], { kind: 'table' }>>;
    if (tables.length) {
      const sheets = tables.map((t, i) => ({
        name: `Table ${i + 1}`,
        data: t.table.rows.map((row) => row.map((cell) => cell.map((p) => p.text).join('\n'))),
      }));
      return [{ name: file.name.replace(/\.docx$/i, '') + '.xlsx', blob: await buildXlsxBlob(sheets) }];
    }
    const lines = doc.blocks
      .filter((b) => b.kind === 'p')
      .map((b) => [(b as any).para.text as string])
      .filter((r) => r[0].trim());
    if (!lines.length) throw new Error('No text or tables found in this document.');
    return [
      { name: file.name.replace(/\.docx$/i, '') + '.xlsx', blob: await buildXlsxBlob([{ name: 'Document Text', data: lines }]) },
    ];
  }, []);
  return <ToolCard accept=".docx" acceptLabel="Word .docx files" maxSizeMB={25} convertLabel="Convert to Excel" onConvert={onConvert} />;
};

// ── PPT to PDF ──────────────────────────────────────────────────────────────
export const PptToPdfTool: React.FC = () => {
  const onConvert = useCallback(async (file: File): Promise<ToolOutput[]> => {
    const zip = await JSZip.loadAsync(file);
    const slideNames = Object.keys(zip.files)
      .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (!slideNames.length) throw new Error('No slides found — is this a valid .pptx file?');

    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({ unit: 'pt', format: [960, 540], orientation: 'landscape' });
    let first = true;

    for (const name of slideNames) {
      const xml = await zip.file(name)!.async('string');
      const doc = new DOMParser().parseFromString(xml, 'text/xml');
      const paras = Array.from(doc.getElementsByTagName('a:p'))
        .map((p) => Array.from(p.getElementsByTagName('a:t')).map((t) => t.textContent || '').join(''))
        .map((s) => s.trim())
        .filter(Boolean);

      if (!first) pdf.addPage([960, 540], 'landscape');
      first = false;
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, 960, 540, 'F');

      let y = 70;
      paras.forEach((text, idx) => {
        if (idx === 0) {
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(30);
          pdf.setTextColor(17, 24, 39);
          const lines = pdf.splitTextToSize(text, 840);
          pdf.text(lines, 60, y);
          y += lines.length * 38 + 18;
        } else {
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(17);
          pdf.setTextColor(55, 65, 81);
          const lines = pdf.splitTextToSize(`•  ${text}`, 840);
          pdf.text(lines, 60, y);
          y += lines.length * 24 + 10;
        }
      });
      if (!paras.length) {
        pdf.setFontSize(14);
        pdf.setTextColor(120, 120, 120);
        pdf.text('(image-only slide)', 60, 90);
      }
    }
    return [{ name: file.name.replace(/\.pptx$/i, '') + '.pdf', blob: pdf.output('blob') }];
  }, []);
  return <ToolCard accept=".pptx" acceptLabel="PowerPoint .pptx files" maxSizeMB={50} convertLabel="Convert to PDF" onConvert={onConvert} />;
};
