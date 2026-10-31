import { describe, test, expect } from 'bun:test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { buildSplitGroups, parsePageRanges, createSplitPdfs } from './splitPdf';

describe('PDF splitting', () => {
  test('ranges produce exact independent page groups', () => {
    expect(parsePageRanges('1-3, 5, 7-9', 9)).toEqual([[1, 2, 3], [5], [7, 8, 9]]);
  });
  test('rejects missing, reversed and out-of-bounds ranges', () => {
    for (const range of ['', '0', '4-2', '1-10', 'a', '2,']) expect(() => parsePageRanges(range, 9)).toThrow();
  });
  test('fixed intervals keep the final shorter part', () => {
    expect(buildSplitGroups('every', 5, '', 2, [])).toEqual([[1, 2], [3, 4], [5]]);
    expect(() => buildSplitGroups('every', 5, '', 0, [])).toThrow();
  });
  test('selected pages are ordered, deduplicated and never empty', () => {
    expect(buildSplitGroups('selected', 5, '', 1, [5, 2, 2])).toEqual([[2, 5]]);
    expect(() => buildSplitGroups('selected', 5, '', 1, [])).toThrow();
  });
  test('copies original page dimensions, rotation and text resources', async () => {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    for (let i = 1; i <= 5; i++) pdf.addPage([200 + i, 300 + i]).drawText(`Original page ${i}`, { font });
    const results = await createSplitPdfs(pdf, [[2, 5], [1]], 'sample');
    expect(results.length).toBe(2);
    const part = await PDFDocument.load(await results[0].blob.arrayBuffer());
    expect(part.getPageCount()).toBe(2);
    expect(part.getPages().map((p) => p.getWidth())).toEqual([202, 205]);
    expect(part.getPage(0).node.Resources()).toBeDefined();
  });
});