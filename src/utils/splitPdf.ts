import { PDFDocument } from 'pdf-lib';

export type SplitMode = 'ranges' | 'every' | 'selected';

/** Each comma-delimited range is one output, with one-based page numbers. */
export function parsePageRanges(value: string, pageCount: number): number[][] {
  if (!value.trim()) throw new Error('Enter at least one page or range.');
  return value.split(',').map((part) => {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error('Use page numbers or ranges, such as 1-3, 5, 7-9.');
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end > pageCount || start > end) {
      throw new Error(`Pages must be between 1 and ${pageCount}, in ascending order.`);
    }
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  });
}

export function buildSplitGroups(mode: SplitMode, pageCount: number, ranges: string, interval: number, selected: number[]): number[][] {
  if (!Number.isInteger(pageCount) || pageCount < 1) throw new Error('This PDF has no pages.');
  if (mode === 'ranges') return parsePageRanges(ranges, pageCount);
  if (mode === 'selected') {
    const pages = [...new Set(selected)].sort((a, b) => a - b);
    if (!pages.length) throw new Error('Select at least one page.');
    if (pages.some((p) => !Number.isInteger(p) || p < 1 || p > pageCount)) throw new Error('Invalid page selection.');
    return [pages];
  }
  if (!Number.isInteger(interval) || interval < 1 || interval > pageCount) throw new Error(`Choose a number from 1 to ${pageCount}.`);
  const groups: number[][] = [];
  for (let start = 1; start <= pageCount; start += interval) {
    groups.push(Array.from({ length: Math.min(interval, pageCount - start + 1) }, (_, i) => start + i));
  }
  return groups;
}

export async function createSplitPdfs(source: PDFDocument, groups: number[][], baseName: string, onProgress?: (progress: number) => void) {
  const results: { name: string; blob: Blob; pages: number[] }[] = [];
  for (let i = 0; i < groups.length; i++) {
    const pages = groups[i];
    const output = await PDFDocument.create();
    const copied = await output.copyPages(source, pages.map((p) => p - 1));
    copied.forEach((page) => output.addPage(page));
    const bytes = await output.save();
    const span = pages.length === 1 ? `${pages[0]}` : `${pages[0]}-${pages[pages.length - 1]}`;
    results.push({ name: `${baseName}-part-${i + 1}-pages-${span}.pdf`, blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), pages });
    onProgress?.(Math.round(((i + 1) / groups.length) * 100));
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return results;
}