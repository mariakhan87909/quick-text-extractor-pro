/**
 * Minimal XLSX read/write without SheetJS (not a project dependency).
 * XLSX is a ZIP of XML parts, so JSZip + careful XML is enough for the
 * converter tools: build workbooks with inline strings/numbers, and read
 * back shared-strings / inline-string / plain-value sheets.
 */
import JSZip from 'jszip';

export type XlsxCell = string | number | boolean | null | undefined;
export interface XlsxSheet {
  name: string;
  data: XlsxCell[][];
}

const escapeXml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const colName = (idx: number): string => {
  let name = '';
  let n = idx + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    name = String.fromCharCode(65 + rem) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
};

const colIndex = (letters: string): number => {
  let idx = 0;
  for (const ch of letters) idx = idx * 26 + (ch.charCodeAt(0) - 64);
  return idx - 1;
};

const sheetXml = (data: XlsxCell[][]): string => {
  const rows = data
    .map((row, r) => {
      const cells = row
        .map((cell, c) => {
          if (cell === null || cell === undefined || cell === '') return '';
          const ref = `${colName(c)}${r + 1}`;
          if (typeof cell === 'number' && Number.isFinite(cell)) {
            return `<c r="${ref}"><v>${cell}</v></c>`;
          }
          if (typeof cell === 'boolean') {
            return `<c r="${ref}" t="b"><v>${cell ? 1 : 0}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(String(cell))}</t></is></c>`;
        })
        .join('');
      return `<row r="${r + 1}">${cells}</row>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData></worksheet>`;
};

export const buildXlsxBlob = async (sheets: XlsxSheet[]): Promise<Blob> => {
  const zip = new JSZip();
  const safeSheets = sheets.length ? sheets : [{ name: 'Sheet1', data: [] }];

  const overrides = safeSheets
    .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)
    .join('');
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${overrides}</Types>`
  );
  zip.folder('_rels')!.file(
    '.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`
  );
  const xl = zip.folder('xl')!;
  const sheetEls = safeSheets
    .map((s, i) => `<sheet name="${escapeXml((s.name || `Sheet${i + 1}`).slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
    .join('');
  xl.file(
    'workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheetEls}</sheets></workbook>`
  );
  const rels = safeSheets
    .map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
    .join('');
  xl.folder('_rels')!.file(
    'workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>`
  );
  const wsFolder = xl.folder('worksheets')!;
  safeSheets.forEach((s, i) => wsFolder.file(`sheet${i + 1}.xml`, sheetXml(s.data)));

  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
};

// ── reading ─────────────────────────────────────────────────────────────────

const parseXml = (xml: string): Document => new DOMParser().parseFromString(xml, 'text/xml');

const nodeText = (el: Element | null): string => el?.textContent ?? '';

export const readXlsxSheets = async (data: ArrayBuffer | Blob): Promise<XlsxSheet[]> => {
  const zip = await JSZip.loadAsync(data as any);

  // shared strings
  let shared: string[] = [];
  const ssFile = zip.file('xl/sharedStrings.xml');
  if (ssFile) {
    const doc = parseXml(await ssFile.async('string'));
    shared = Array.from(doc.getElementsByTagName('si')).map((si) =>
      Array.from(si.getElementsByTagName('t')).map((t) => t.textContent || '').join('')
    );
  }

  // workbook sheet names + rels mapping
  const wbFile = zip.file('xl/workbook.xml');
  const relsFile = zip.file('xl/_rels/workbook.xml.rels');
  const relTargets = new Map<string, string>();
  if (relsFile) {
    const relsDoc = parseXml(await relsFile.async('string'));
    Array.from(relsDoc.getElementsByTagName('Relationship')).forEach((rel) => {
      const id = rel.getAttribute('Id');
      const target = rel.getAttribute('Target') || '';
      if (id) relTargets.set(id, target.replace(/^\/?xl\//, '').replace(/^\//, ''));
    });
  }

  const sheets: XlsxSheet[] = [];
  const sheetFiles = Object.keys(zip.files)
    .filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  let names: string[] = [];
  if (wbFile) {
    const wbDoc = parseXml(await wbFile.async('string'));
    names = Array.from(wbDoc.getElementsByTagName('sheet')).map((s) => s.getAttribute('name') || '');
  }

  for (let s = 0; s < sheetFiles.length; s++) {
    const doc = parseXml(await zip.file(sheetFiles[s])!.async('string'));
    const rows: string[][] = [];
    Array.from(doc.getElementsByTagName('row')).forEach((rowEl) => {
      const row: string[] = [];
      Array.from(rowEl.getElementsByTagName('c')).forEach((c) => {
        const ref = c.getAttribute('r') || '';
        const letters = ref.replace(/[^A-Z]/gi, '').toUpperCase();
        const ci = letters ? colIndex(letters) : row.length;
        const t = c.getAttribute('t');
        let value = '';
        if (t === 's') {
          const idx = parseInt(nodeText(c.getElementsByTagName('v')[0] || null), 10);
          value = Number.isFinite(idx) ? shared[idx] ?? '' : '';
        } else if (t === 'inlineStr') {
          value = Array.from(c.getElementsByTagName('t')).map((x) => x.textContent || '').join('');
        } else if (t === 'b') {
          value = nodeText(c.getElementsByTagName('v')[0] || null) === '1' ? 'TRUE' : 'FALSE';
        } else {
          value = nodeText(c.getElementsByTagName('v')[0] || null);
        }
        while (row.length < ci) row.push('');
        row[ci] = value;
      });
      rows.push(row);
    });
    sheets.push({ name: names[s] || `Sheet${s + 1}`, data: rows });
  }
  return sheets;
};

// ── CSV helpers ─────────────────────────────────────────────────────────────

export const parseCsv = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  const src = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
};

export const toCsv = (data: XlsxCell[][]): string =>
  data
    .map((row) =>
      row
        .map((cell) => {
          const s = cell === null || cell === undefined ? '' : String(cell);
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(',')
    )
    .join('\n');
