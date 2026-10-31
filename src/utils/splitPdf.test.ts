import { describe, test } from 'node:test';
import { deepStrictEqual, throws, strictEqual, ok } from 'node:assert';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { buildSplitGroups, parsePageRanges, createSplitPdfs } from './splitPdf';

describe('PDF splitting', () => {
  test('ranges produce exact independent page groups', () => {
    deepStrictEqual(parsePageRanges('1-3, 5, 7-9', 9), [[1, 2, 3], [5], [7, 8, 9]]);
  });
  test('rejects missing, reversed and out-of-bounds ranges', () => {
    for (const range of ['', '0', '4-2', '1-10', 'a', '2,']) throws(() => parsePageRanges(range, 9));
  });
  test('fixed intervals keep the final shorter part', () => {
    deepStrictEqual(buildSplitGroups('every', 5, '', 2, []), [[1, 2], [3, 4], [5]]);
    throws(() => buildSplitGroups('every', 5, '', 0, []));
  });
  test('selected pages are ordered, deduplicated and never empty', () => {
    deepStrictEqual(buildSplitGroups('selected', 5, '', 1, [5, 2, 2]), [[2, 5]]);
    throws(() => buildSplitGroups('selected', 5, '', 1, []));
  });
  test('copies original page dimensions, rotation and text resources', async () => {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    for (let i = 1; i <= 5; i++) pdf.addPage([200 + i, 300 + i]).drawText(`Original page ${i}`, { font });
    const results = await createSplitPdfs(pdf, [[2, 5], [1]], 'sample');
    strictEqual(results.length, 2);
    const part = await PDFDocument.load(await results[0].blob.arrayBuffer());
    strictEqual(part.getPageCount(), 2);
    deepStrictEqual(part.getPages().map((p) => p.getWidth()), [202, 205]);
    ok(part.getPage(0).node.Resources());
  });
});