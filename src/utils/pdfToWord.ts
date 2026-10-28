/**
 * PDF → Word (.docx) — high-fidelity, fully client-side converter.
 *
 * Why: the old flow POSTed the PDF to a Supabase edge function that used the
 * iLovePDF "extract" tool (plain text only, paid API credits) and then wrapped
 * that text in a minimal docx — every bold run, hyperlink, image, table,
 * heading and font size was destroyed.
 *
 * This engine runs 100% in the browser (pdf.js + docx, both already project
 * dependencies — no API keys, no credits, files never leave the device) and
 * rebuilds a real Word document:
 *  - text runs with real font family, size, bold and italic (from PDF font info)
 *  - clickable hyperlinks (from PDF link annotations, matched to the text runs)
 *  - headings for oversized lines, bullet/numbered lists for list lines
 *  - bordered tables detected from aligned multi-column rows
 *  - embedded images extracted at their real size and position in reading order
 *  - paragraph breaks, alignment (left/center/right) and page breaks preserved
 *  - scanned pages (no text layer): OCR in "advanced" mode, page image in standard
 */
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ExternalHyperlink,
  ImageRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  PageBreak,
  BorderStyle,
  LevelFormat,
} from 'docx';
import { extractTextFromImage } from '@/utils/ocrExtraction';

export interface PdfToWordOptions {
  /** 'advanced' OCRs scanned pages; 'standard' embeds text-less pages as images. */
  advanced?: boolean;
  onProgress?: (fraction: number) => void;
}

interface PdfItem {
  str: string;
  x: number; // left, viewport units (pt)
  y: number; // baseline, viewport units (pt)
  width: number;
  fontSize: number;
  fontName: string;
  bold: boolean;
  italic: boolean;
  fontFamily: string;
}

interface PdfLine {
  items: PdfItem[];
  text: string;
  baseline: number;
  fontSize: number; // max item size
  x0: number;
  x1: number;
}

interface PdfImageBlock {
  data: Uint8Array;
  width: number; // pt
  height: number; // pt
  y: number; // top, viewport units
}

type PageBlock =
  | { kind: 'paragraph'; y: number; lines: PdfLine[] }
  | { kind: 'table'; y: number; rows: PdfLine[] }
  | { kind: 'image'; y: number; image: PdfImageBlock }
  | { kind: 'pageImage'; y: number; data: Uint8Array; width: number; height: number }
  | { kind: 'text'; y: number; text: string };

const TWIPS_PER_PT = 20;
const PX_PER_PT = 96 / 72; // docx image sizes are CSS px (96dpi)

// ── font helpers ────────────────────────────────────────────────────────────

const FONT_FAMILY_MAP: Array<[RegExp, string]> = [
  [/times|serif(?!.*sans)/i, 'Times New Roman'],
  [/courier|mono/i, 'Courier New'],
  [/helvetica|arial|sans/i, 'Arial'],
  [/calibri/i, 'Calibri'],
  [/cambria|georgia|garamond|book/i, 'Cambria'],
  [/verdana/i, 'Verdana'],
  [/tahoma/i, 'Tahoma'],
];

const parseFont = (fontName: string): { family: string; bold: boolean; italic: boolean } => {
  const base = (fontName || '').split('+').pop() || '';
  const bold = /bold|black|heavy|semibold|demibold/i.test(base);
  const italic = /italic|oblique/i.test(base);
  let family = 'Calibri';
  for (const [re, name] of FONT_FAMILY_MAP) {
    if (re.test(base)) {
      family = name;
      break;
    }
  }
  if (family === 'Calibri') {
    const guess = base
      .replace(/[-_,]?(bold|italic|oblique|roman|regular|medium|light|mt|ps|std)+$/gi, '')
      .replace(/[-_,]+/g, ' ')
      .trim();
    if (guess && guess.length > 2 && guess.length < 30 && !/^[A-Z]{6}$/.test(guess)) family = guess;
  }
  return { family, bold, italic };
};

// ── main entry ──────────────────────────────────────────────────────────────

export const convertPdfToWord = async (
  file: File,
  options: PdfToWordOptions = {}
): Promise<Blob> => {
  const { advanced = false, onProgress = () => {} } = options;
  onProgress(0.02);

  const pdfjsLib: any = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;

  const children: any[] = [];
  const numberingRefs: string[] = ['pdf2word-bullets'];
  let firstPageSize = { width: 612, height: 792 };

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    if (pageNum === 1) firstPageSize = { width: viewport.width, height: viewport.height };

    if (pageNum > 1) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    // A single pathological page must never freeze or kill the whole file:
    // cap each page at 60s and continue with the next page on any failure.
    try {
      const pageChildren = await Promise.race([
        convertPage(pdfjsLib, page, viewport, {
          advanced,
          pageNum,
          numberingRefs,
        }),
        new Promise<never>((_resolve, reject) =>
          setTimeout(() => reject(new Error(`Page ${pageNum} timed out`)), 60000)
        ),
      ]);
      children.push(...pageChildren);
    } catch (err) {
      console.warn(`PDF page ${pageNum} skipped:`, err);
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `[Page ${pageNum} could not be converted]`, italics: true })],
        })
      );
    }

    onProgress(0.05 + (pageNum / pdf.numPages) * 0.9);
  }

  const numberingConfig = [
    {
      reference: 'pdf2word-bullets',
      levels: [
        {
          level: 0,
          format: LevelFormat.BULLET,
          text: '\u2022',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 360, hanging: 180 } } },
        },
      ],
    },
    ...numberingRefs
      .filter((r) => r.startsWith('pdf2word-decimal'))
      .map((reference) => ({
        reference,
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: '%1.',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 360, hanging: 180 } } },
          },
        ],
      })),
  ];

  const doc = new Document({
    numbering: { config: numberingConfig as any },
    styles: {
      default: {
        document: { run: { font: 'Calibri', size: 22 } }, // 11pt
        heading1: { run: { font: 'Calibri', size: 36, bold: true }, paragraph: { spacing: { before: 240, after: 120 } } },
        heading2: { run: { font: 'Calibri', size: 30, bold: true }, paragraph: { spacing: { before: 200, after: 100 } } },
        heading3: { run: { font: 'Calibri', size: 26, bold: true }, paragraph: { spacing: { before: 160, after: 80 } } },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: Math.round(firstPageSize.width * TWIPS_PER_PT),
              height: Math.round(firstPageSize.height * TWIPS_PER_PT),
            },
            margin: { top: 576, bottom: 576, left: 576, right: 576 },
          },
        },
        children,
      },
    ],
  });

  onProgress(0.98);
  const blob = await Packer.toBlob(doc);
  onProgress(1);
  return blob;
};

// ── page conversion ─────────────────────────────────────────────────────────

interface PageContext {
  advanced: boolean;
  pageNum: number;
  numberingRefs: string[];
}

const getLinkRects = async (page: any, viewport: any): Promise<Array<{ url: string; x0: number; y0: number; x1: number; y1: number }>> => {
  try {
    const annotations = await page.getAnnotations({ intent: 'display' });
    const rects: Array<{ url: string; x0: number; y0: number; x1: number; y1: number }> = [];
    for (const a of annotations || []) {
      if (a?.subtype === 'Link' && a?.url && Array.isArray(a.rect)) {
        const [vx0, vy0, vx1, vy1] = viewport.convertToViewportRectangle(a.rect);
        rects.push({
          url: String(a.url),
          x0: Math.min(vx0, vx1),
          y0: Math.min(vy0, vy1),
          x1: Math.max(vx0, vx1),
          y1: Math.max(vy0, vy1),
        });
      }
    }
    return rects;
  } catch {
    return [];
  }
};

const extractItems = (pdfjsLib: any, page: any, viewport: any, textContent: any): PdfItem[] => {
  const items: PdfItem[] = [];
  for (const item of textContent.items || []) {
    if (!item?.str || !item.str.trim()) continue;
    const t = pdfjsLib.Util.transform(viewport.transform, item.transform);
    const fontSize = Math.hypot(t[2], t[3]) || 11;
    const { family, bold, italic } = parseFont(item.fontName || '');
    items.push({
      str: item.str,
      x: t[4],
      y: t[5], // baseline
      width: item.width || 0,
      fontSize,
      fontName: item.fontName || '',
      bold,
      italic,
      fontFamily: family,
    });
  }
  return items;
};

const buildLines = (items: PdfItem[]): PdfLine[] => {
  if (items.length === 0) return [];
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const medSize = medianOf(sorted.map((i) => i.fontSize)) || 11;
  const tol = Math.max(1.5, medSize * 0.35);

  const groups: PdfItem[][] = [];
  for (const it of sorted) {
    let placed = false;
    for (const g of groups) {
      if (Math.abs(g[0].y - it.y) <= tol) {
        g.push(it);
        placed = true;
        break;
      }
    }
    if (!placed) groups.push([it]);
  }

  return groups
    .map((g) => {
      const lineItems = [...g].sort((a, b) => a.x - b.x);
      let text = '';
      let prevEnd = -Infinity;
      for (const it of lineItems) {
        const gap = it.x - prevEnd;
        if (prevEnd > -Infinity && gap > Math.max(1, it.fontSize * 0.25)) text += ' ';
        text += it.str;
        prevEnd = it.x + (it.width || it.fontSize * 0.6 * it.str.length);
      }
      const baseline = medianOf(lineItems.map((i) => i.y));
      return {
        items: lineItems,
        text: text.replace(/\s{2,}/g, ' ').trim(),
        baseline,
        fontSize: Math.max(...lineItems.map((i) => i.fontSize)),
        x0: Math.min(...lineItems.map((i) => i.x)),
        x1: Math.max(...lineItems.map((i) => i.x + (i.width || 0))),
      };
    })
    .sort((a, b) => a.baseline - b.baseline);
};

const medianOf = (values: number[]): number => {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Split lines into paragraphs; keep reading order.
const buildParagraphs = (lines: PdfLine[], bodySize: number): PdfLine[][] => {
  if (lines.length === 0) return [];
  const paragraphs: PdfLine[][] = [];
  let current: PdfLine[] = [lines[0]];

  const dys: number[] = [];
  for (let i = 1; i < lines.length; i++) dys.push(lines[i].baseline - lines[i - 1].baseline);
  const leading = medianOf(dys) || bodySize * 1.2;

  for (let i = 1; i < lines.length; i++) {
    const prev = lines[i - 1];
    const cur = lines[i];
    const dy = cur.baseline - prev.baseline;
    const indent = cur.x0 - prev.x0;
    const sizeJump = Math.abs(cur.fontSize - prev.fontSize) > Math.max(1.5, bodySize * 0.12);

    const breakLine =
      dy > leading * 1.55 || // real gap
      sizeJump || // style change
      (indent > bodySize * 0.6 && dy > leading * 1.15 && prev.x1 - prev.x0 < cur.x1 - cur.x0); // new indented block

    if (breakLine) {
      paragraphs.push(current);
      current = [cur];
    } else {
      current.push(cur);
    }
  }
  paragraphs.push(current);
  return paragraphs;
};

const convertPage = async (
  pdfjsLib: any,
  page: any,
  viewport: any,
  ctx: PageContext
): Promise<any[]> => {
  const children: any[] = [];
  const textContent = await page.getTextContent();
  const totalChars = (textContent.items || []).reduce((s: number, i: any) => s + (i?.str?.length || 0), 0);

  // ── scanned page (no text layer) ──
  if (totalChars < 10) {
    if (ctx.advanced) {
      const text = await ocrPageToText(page, viewport);
      children.push(
        ...text
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map(
            (line) =>
              new Paragraph({
                children: [new TextRun({ text: line, size: 22 })],
                spacing: { after: 120 },
              })
          )
      );
    } else {
      const shot = await renderPageImage(page, viewport, 2);
      children.push(
        new Paragraph({
          children: [
            new ImageRun({
              type: 'png',
              data: shot.data,
              transformation: { width: shot.widthPx, height: shot.heightPx },
            }),
          ],
          spacing: { after: 120 },
        })
      );
    }
    return children;
  }

  // ── digital page ──
  const items = extractItems(pdfjsLib, page, viewport, textContent);
  const linkRects = await getLinkRects(page, viewport);
  const lines = buildLines(items);
  if (lines.length === 0) return children;

  const bodySize = medianOf(lines.map((l) => l.fontSize)) || 11;
  const pageLeft = Math.min(...lines.map((l) => l.x0));
  const pageRight = Math.max(...lines.map((l) => l.x1));
  const pageCenter = (pageLeft + pageRight) / 2;

  const blocks = detectTableBlocks(lines);
  const images = await extractImages(pdfjsLib, page, viewport);
  const ordered = orderBlocks(blocks, images);

  for (const block of ordered) {
    if (block.kind === 'image') {
      const img = block.image;
      const maxW = pageRight - pageLeft;
      let wPx = img.width * PX_PER_PT;
      let hPx = img.height * PX_PER_PT;
      if (wPx > maxW * PX_PER_PT) {
        const k = (maxW * PX_PER_PT) / wPx;
        wPx *= k;
        hPx *= k;
      }
      children.push(
        new Paragraph({
          children: [
            new ImageRun({
              type: 'png',
              data: img.data,
              transformation: { width: Math.round(wPx), height: Math.round(hPx) },
            }),
          ],
          spacing: { before: 120, after: 120 },
        })
      );
      continue;
    }
    if (block.kind === 'table') {
      children.push(buildTable(block.rows, bodySize, linkRects));
      continue;
    }
    const paragraphs = buildParagraphs(block.lines, bodySize);
    for (const para of paragraphs) {
      children.push(buildParagraph(para, bodySize, pageCenter, pageRight, linkRects, ctx));
    }
  }

  return children;
};

// ── runs & paragraphs ───────────────────────────────────────────────────────

type LinkRects = Array<{ url: string; x0: number; y0: number; x1: number; y1: number }>;

const itemLinkUrl = (item: PdfItem, rects: LinkRects): string | null => {
  const cx = item.x + (item.width || 0) / 2;
  const cy = item.y - item.fontSize * 0.4;
  for (const r of rects) {
    if (cx >= r.x0 - 2 && cx <= r.x1 + 2 && cy >= r.y0 - 3 && cy <= r.y1 + 3) return r.url;
  }
  return null;
};

const URL_IN_TEXT_RE = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

// One line → docx runs (TextRun or ExternalHyperlink), merging identical styles.
const buildRuns = (line: PdfLine, rects: LinkRects): any[] => {
  const runs: any[] = [];
  let curUrl: string | null = null;
  let curParts: PdfItem[] = [];
  let curKey = '';

  const flush = () => {
    if (curParts.length === 0) return;
    const first = curParts[0];
    const text = curParts.map((p) => p.str).join('').replace(/\s{2,}/g, ' ');
    if (!text) {
      curParts = [];
      return;
    }
    const run = new TextRun({
      text,
      bold: first.bold,
      italics: first.italic,
      size: Math.round(first.fontSize * 2), // docx size = half-points
      font: first.fontFamily,
    });
    if (curUrl) {
      runs.push(new ExternalHyperlink({ link: curUrl, children: [run] }));
    } else {
      // Even without an annotation, bare URLs/emails in text become links.
      const m = text.match(/^(\s*)(.*?)(\s*)$/);
      const lead = m?.[1] || '';
      const core = m?.[2] || text;
      const trail = m?.[3] || '';
      const urls = [...core.matchAll(URL_IN_TEXT_RE)].map((x) => x[0]);
      if (urls.length === 1 && core.replace(URL_IN_TEXT_RE, '').trim() === '') {
        if (lead || trail) runs.push(new TextRun({ text: lead + trail, size: Math.round(first.fontSize * 2), font: first.fontFamily, bold: first.bold, italics: first.italic }));
        const href = core.includes('@') && !/^https?:/i.test(core) ? `mailto:${core}` : /^https?:/i.test(core) ? core : `https://${core}`;
        runs.push(
          new ExternalHyperlink({
            link: href,
            children: [new TextRun({ text: core, bold: first.bold, italics: first.italic, size: Math.round(first.fontSize * 2), font: first.fontFamily, style: 'Hyperlink' })],
          })
        );
      } else {
        runs.push(run);
      }
    }
    curParts = [];
  };

  for (let i = 0; i < line.items.length; i++) {
    const it = line.items[i];
    const url = itemLinkUrl(it, rects);
    // Insert a space between far-apart items, like the raw line text does.
    const prev = line.items[i - 1];
    const gap = prev ? it.x - (prev.x + (prev.width || 0)) : 0;
    const spaced = i > 0 && gap > Math.max(1, it.fontSize * 0.25);
    const key = `${url || ''}|${it.bold}|${it.italic}|${Math.round(it.fontSize)}|${it.fontFamily}`;
    if (key !== curKey && curParts.length > 0) flush();
    curKey = key;
    curUrl = url;
    curParts.push(spaced ? { ...it, str: ` ${it.str}` } : it);
  }
  flush();
  return runs;
};

const LIST_MARKER_RE = /^\s*(?:([•·▪◦‣*–-])|(\d{1,3})[.)]|([a-zA-Z])[.)])\s+/;

const buildParagraph = (
  lines: PdfLine[],
  bodySize: number,
  pageCenter: number,
  pageRight: number,
  rects: LinkRects,
  ctx: PageContext
): Paragraph => {
  const first = lines[0];
  const size = first.fontSize;
  const runs = lines.flatMap((line, idx, arr) => {
    const lineRuns = buildRuns(line, rects);
    if (idx < arr.length - 1) {
      const hyphen = line.text.endsWith('-');
      lineRuns.push(new TextRun({ text: hyphen ? '' : ' ', size: Math.round(size * 2) }));
    }
    return lineRuns;
  });

  // ── list item ──
  const marker = first.text.match(LIST_MARKER_RE);
  if (marker && lines.length <= 4) {
    const isDecimal = Boolean(marker[2]);
    let reference = 'pdf2word-bullets';
    if (isDecimal) {
      reference = `pdf2word-decimal-${ctx.pageNum}-${first.baseline.toFixed(0)}-${first.text.slice(0, 12).replace(/\W+/g, '')}`;
      // Same list (consecutive items share baseline-close refs) needs one ref per list;
      // using per-item refs restarts numbers — so derive a stable ref per page+indent instead.
      reference = `pdf2word-decimal-page${ctx.pageNum}`;
      if (!ctx.numberingRefs.includes(reference)) ctx.numberingRefs.push(reference);
    }
    const stripped = first.text.replace(LIST_MARKER_RE, '');
    const strippedRuns =
      runs.length > 0 && typeof (runs[0] as any)?.options !== 'undefined'
        ? runs
        : runs;
    void strippedRuns;
    return new Paragraph({
      children: rebuildRunsWithoutMarker(lines, stripped, rects),
      numbering: { reference, level: 0 },
      spacing: { after: 60 },
    });
  }

  // ── heading ──
  const ratio = size / Math.max(1, bodySize);
  const heading =
    ratio >= 1.75 ? HeadingLevel.HEADING_1 : ratio >= 1.45 ? HeadingLevel.HEADING_2 : ratio >= 1.25 ? HeadingLevel.HEADING_3 : undefined;
  if (heading && lines.length <= 3) {
    return new Paragraph({ children: runs, heading, spacing: { before: 160, after: 80 } });
  }

  // ── alignment ──
  const center = (first.x0 + first.x1) / 2;
  const alignment =
    Math.abs(center - pageCenter) < (pageRight - first.x0) * 0.04 && first.x0 > 40
      ? AlignmentType.CENTER
      : first.x1 >= pageRight - 2 && first.x0 > 60
        ? AlignmentType.RIGHT
        : AlignmentType.LEFT;

  return new Paragraph({ children: runs, alignment, spacing: { after: 120, line: 276 } });
};

const rebuildRunsWithoutMarker = (lines: PdfLine[], _firstText: string, rects: LinkRects): any[] => {
  // Rebuild the first line's runs from its items, skipping characters of the marker.
  const firstLine = lines[0];
  const markerLen = (firstLine.text.match(LIST_MARKER_RE)?.[0] || '').length;
  let toSkip = markerLen;
  const clonedItems: PdfItem[] = [];
  for (const it of firstLine.items) {
    if (toSkip <= 0) {
      clonedItems.push(it);
      continue;
    }
    if (it.str.length <= toSkip) {
      toSkip -= it.str.length;
      continue;
    }
    clonedItems.push({ ...it, str: it.str.slice(toSkip) });
    toSkip = 0;
  }
  const newFirst: PdfLine = { ...firstLine, items: clonedItems };
  return [newFirst, ...lines.slice(1)].flatMap((line) => buildRuns(line, rects));
};

// ── tables ──────────────────────────────────────────────────────────────────

const isTableRow = (line: PdfLine): boolean => {
  if (line.items.length < 2) return false;
  let bigGaps = 0;
  for (let i = 1; i < line.items.length; i++) {
    const prev = line.items[i - 1];
    const gap = line.items[i].x - (prev.x + (prev.width || 0));
    if (gap >= 12) bigGaps++;
  }
  return bigGaps >= 1;
};

const detectTableBlocks = (lines: PdfLine[]): Array<{ kind: 'paragraph'; y: number; lines: PdfLine[] } | { kind: 'table'; y: number; rows: PdfLine[] }> => {
  const blocks: Array<any> = [];
  let textRun: PdfLine[] = [];
  let i = 0;

  const flushText = () => {
    if (textRun.length > 0) {
      blocks.push({ kind: 'paragraph', y: textRun[0].baseline, lines: textRun });
      textRun = [];
    }
  };

  while (i < lines.length) {
    if (isTableRow(lines[i])) {
      const group: PdfLine[] = [lines[i]];
      let j = i + 1;
      const maxDy = Math.max(24, lines[i].fontSize * 2.6);
      while (j < lines.length && isTableRow(lines[j]) && lines[j].baseline - group[group.length - 1].baseline <= maxDy) {
        group.push(lines[j]);
        j++;
      }
      if (group.length >= 2 && sharesColumns(group)) {
        flushText();
        blocks.push({ kind: 'table', y: group[0].baseline, rows: group });
        i = j;
        continue;
      }
    }
    textRun.push(lines[i]);
    i++;
  }
  flushText();
  return blocks;
};

const columnStartsOf = (rows: PdfLine[]): number[] => {
  const starts: number[] = [];
  for (const row of rows) {
    for (const it of row.items) {
      if (!starts.some((s) => Math.abs(s - it.x) <= 10)) starts.push(it.x);
    }
  }
  return starts.sort((a, b) => a - b);
};

const sharesColumns = (rows: PdfLine[]): boolean => {
  const cols = columnStartsOf(rows);
  if (cols.length < 2) return false;
  // Every row must occupy at least 2 columns; most rows at least span them consistently.
  return rows.every((row) => {
    const hit = new Set(row.items.map((it) => cols.findIndex((c) => Math.abs(c - it.x) <= 10)));
    return hit.size >= 2;
  });
};

const buildTable = (rows: PdfLine[], bodySize: number, rects: LinkRects): Table => {
  const cols = columnStartsOf(rows);
  const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF', space: 0 };
  const tableRows = rows.map((row) => {
    const cells: PdfItem[][] = cols.map(() => []);
    for (const it of row.items) {
      let idx = cols.findIndex((c) => Math.abs(c - it.x) <= 10);
      if (idx < 0) {
        // assign to nearest column to the left of the item
        idx = 0;
        for (let c = 0; c < cols.length; c++) if (it.x >= cols[c] - 10) idx = c;
      }
      cells[idx].push(it);
    }
    return new TableRow({
      children: cols.map((_c, ci) => {
        const cellLine: PdfLine = {
          items: cells[ci],
          text: cells[ci].map((i) => i.str).join(' '),
          baseline: row.baseline,
          fontSize: row.fontSize,
          x0: row.x0,
          x1: row.x1,
        };
        return new TableCell({
          margins: { top: 40, bottom: 40, left: 80, right: 80 },
          children: [new Paragraph({ children: cells[ci].length ? buildRuns(cellLine, rects) : [new TextRun('')], spacing: { after: 0 } })],
        });
      }),
    });
  });

  return new Table({
    rows: tableRows,
    borders: { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border },
  });
};

const orderBlocks = (
  blocks: Array<any>,
  images: PdfImageBlock[]
): Array<any> => {
  const all = [...blocks];
  for (const img of images) all.push({ kind: 'image', y: img.y, image: img });
  return all.sort((a, b) => a.y - b.y);
};

// ── images from the operator list ───────────────────────────────────────────

const canvasToPngBytes = async (canvas: HTMLCanvasElement): Promise<Uint8Array> => {
  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('canvas encode failed'))), 'image/png');
  });
  return new Uint8Array(await blob.arrayBuffer());
};

const imageObjectToPng = async (img: any): Promise<Uint8Array | null> => {
  try {
    const w = img?.width | 0;
    const h = img?.height | 0;
    if (!w || !h || w > 8000 || h > 8000) return null;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    if (img.bitmap) {
      ctx.drawImage(img.bitmap, 0, 0);
    } else if (img.data) {
      // RGB_24BPP → RGBA for ImageData; GRAYSCALE_1BPP packs bits (skip).
      const kind = img.kind;
      if (kind === 3 && img.data.length === w * h * 4) {
        ctx.putImageData(new ImageData(new Uint8ClampedArray(img.data), w, h), 0, 0);
      } else if (kind === 2 && img.data.length === w * h * 3) {
        const rgba = new Uint8ClampedArray(w * h * 4);
        const src: Uint8Array = img.data;
        for (let i = 0, j = 0; i < src.length; i += 3, j += 4) {
          rgba[j] = src[i];
          rgba[j + 1] = src[i + 1];
          rgba[j + 2] = src[i + 2];
          rgba[j + 3] = 255;
        }
        ctx.putImageData(new ImageData(rgba, w, h), 0, 0);
      } else {
        return null;
      }
    } else {
      return null;
    }
    return await canvasToPngBytes(canvas);
  } catch {
    return null;
  }
};

// pdf.js keeps resolved image objects in TWO stores: page.objs and
// page.commonObjs. Asking the wrong store means the callback NEVER fires and
// the await hangs forever (this froze conversion on real PDFs at ~23%).
// Always race a hard timeout and fall back to the other store.
const getImageObject = async (page: any, id: string): Promise<any> => {
  const tryStore = (store: any): Promise<any> =>
    new Promise((resolve) => {
      if (!store) return resolve(null);
      let settled = false;
      const done = (v: any) => {
        if (!settled) {
          settled = true;
          resolve(v ?? null);
        }
      };
      const timer = setTimeout(() => done(null), 1200);
      try {
        const maybe = store.get(id, (img: any) => {
          clearTimeout(timer);
          done(img);
        });
        if (maybe) {
          clearTimeout(timer);
          done(maybe);
        }
      } catch {
        clearTimeout(timer);
        done(null);
      }
    });
  return (await tryStore(page.objs)) ?? (await tryStore(page.commonObjs));
};

const extractImages = async (pdfjsLib: any, page: any, viewport: any): Promise<PdfImageBlock[]> => {
  const blocks: PdfImageBlock[] = [];
  try {
    const opList = await page.getOperatorList();
    const OPS = pdfjsLib.OPS;
    const applyT = (pt: [number, number], m: number[]) => pdfjsLib.Util.applyTransform(pt, m);

    let ctm: number[] = [1, 0, 0, 1, 0, 0];
    const stack: number[][] = [];
    const seen = new Set<string>();

    for (let i = 0; i < opList.fnArray.length; i++) {
      const fn = opList.fnArray[i];
      const args = opList.argsArray[i];

      if (fn === OPS.save) {
        stack.push(ctm);
        continue;
      }
      if (fn === OPS.restore) {
        const prev = stack.pop();
        if (prev) ctm = prev;
        continue;
      }
      if (fn === OPS.transform) {
        ctm = pdfjsLib.Util.transform(args[0], ctm);
        continue;
      }
      if (
        fn === OPS.paintImageXObject ||
        fn === OPS.paintJpegXObject ||
        fn === OPS.paintImageMaskXObject ||
        fn === OPS.paintInlineImageXObject
      ) {
        const id = fn === OPS.paintInlineImageXObject ? null : String(args[0] || '');
        if (id && seen.has(id)) continue;
        if (id) seen.add(id);

        // Unit square [0,0,1,1] in image space → user space → viewport.
        const corners = [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ].map(([x, y]) => {
          const [ux, uy] = applyT([x, y], ctm);
          return applyT([ux, uy], viewport.transform);
        });
        const xs = corners.map((p) => p[0]);
        const ys = corners.map((p) => p[1]);
        const w = Math.max(...xs) - Math.min(...xs);
        const h = Math.max(...ys) - Math.min(...ys);
        if (w < 10 || h < 10 || w > 2000 || h > 2000) continue;

        let img: any = null;
        if (fn === OPS.paintInlineImageXObject) {
          img = args[0];
        } else if (id) {
          img = await getImageObject(page, id);
        }
        if (!img) continue;
        const data = await imageObjectToPng(img);
        if (!data) continue;
        blocks.push({ data, width: w, height: h, y: Math.min(...ys) });
      }
    }
  } catch (err) {
    console.warn('PDF image extraction skipped:', err);
  }
  return blocks;
};

// ── page render + OCR for scanned pages ─────────────────────────────────────

const renderPageImage = async (
  page: any,
  viewport: any,
  scale: number
): Promise<{ data: Uint8Array; widthPx: number; heightPx: number }> => {
  const vp = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(vp.width);
  canvas.height = Math.ceil(vp.height);
  const ctx = canvas.getContext('2d')!;
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  const data = await canvasToPngBytes(canvas);
  const wPt = vp.width / scale;
  const hPt = vp.height / scale;
  return {
    data,
    widthPx: Math.round(wPt * PX_PER_PT),
    heightPx: Math.round(hPt * PX_PER_PT),
  };
};

const ocrPageToText = async (page: any, viewport: any): Promise<string> => {
  const shot = await renderPageImage(page, viewport, 3);
  const blob = new Blob([new Uint8Array(shot.data)], { type: 'image/png' });
  const file = new File([blob], 'pdf-page.png', { type: 'image/png' });
  const result = await extractTextFromImage(file, () => {}, true, false, false, 'precision');
  return result?.text || '';
};
