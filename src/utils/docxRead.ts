/**
 * Minimal .docx reader (JSZip + DOMParser, no mammoth) used by the
 * Word → PDF / Word → JPG / Word → Excel converters.
 * Extracts paragraphs (runs with bold/italic/size), heading level,
 * alignment, tables and embedded images; renders a faithful HTML snapshot
 * for print/canvas conversion.
 */
import JSZip from 'jszip';

export interface DocxRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  sizePt?: number;
  imageId?: string; // word/_rels key → see doc.images
}
export interface DocxPara {
  style: string;
  heading?: 1 | 2 | 3;
  align?: 'left' | 'center' | 'right' | 'justify';
  runs: DocxRun[];
  text: string;
}
export interface DocxTable {
  rows: DocxPara[][][]; // rows → cells → paragraphs
}
export type DocxBlock = { kind: 'p'; para: DocxPara } | { kind: 'table'; table: DocxTable };
export interface DocxDocument {
  blocks: DocxBlock[];
  images: Map<string, { data: Uint8Array; ext: string; mime: string }>;
}

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WPIC = 'http://schemas.openxmlformats.org/drawingml/2006/picture';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const el = (parent: Element, local: string, ns = W): Element | null => {
  const list = parent.getElementsByTagNameNS(ns, local);
  return list.length ? (list[0] as Element) : null;
};

const els = (parent: Element, local: string, ns = W): Element[] =>
  Array.from(parent.getElementsByTagNameNS(ns, local));

const parseRuns = (p: Element, rels: Map<string, string>): DocxRun[] => {
  const runs: DocxRun[] = [];
  for (const r of els(p, 'r')) {
    const rPr = el(r, 'rPr');
    const bold = rPr ? Boolean(el(rPr, 'b')) : false;
    const italic = rPr ? Boolean(el(rPr, 'i')) : false;
    const szEl = rPr ? el(rPr, 'sz') : null;
    const sizePt = szEl ? parseInt(szEl.getAttribute('w:val') || '0', 10) / 2 : undefined;
    let text = '';
    for (const t of els(r, 't')) {
      text += t.textContent || '';
      if (text && text.length) {
        // preserve tabs/breaks
      }
    }
    for (const tab of els(r, 'tab')) text += '\t';
    for (const br of els(r, 'br')) text += '\n';
    const blip = el(r, 'blip', WPIC);
    const embed = blip?.getAttributeNS(R, 'embed') || blip?.getAttribute('r:embed');
    if (embed && rels.has(embed)) {
      runs.push({ text: '', imageId: embed });
    }
    if (text) runs.push({ text, bold, italic, sizePt });
  }
  return runs;
};

const parsePara = (p: Element, rels: Map<string, string>): DocxPara => {
  const pPr = el(p, 'pPr');
  const style = el(pPr || (null as any), 'pStyle')?.getAttribute('w:val') || '';
  const jc = el(pPr || (null as any), 'jc')?.getAttribute('w:val');
  const runs = parseRuns(p, rels);
  const text = runs.map((r) => r.text).join('');
  const heading =
    /^heading\s?1$/i.test(style) || /^title$/i.test(style)
      ? 1
      : /^heading\s?2$/i.test(style)
        ? 2
        : /^heading\s?3$/i.test(style)
          ? 3
          : undefined;
  const align =
    jc === 'center' ? 'center' : jc === 'right' ? 'right' : jc === 'both' ? 'justify' : 'left';
  return { style, heading, align, runs, text };
};

export const parseDocx = async (file: File | Blob | ArrayBuffer): Promise<DocxDocument> => {
  const zip = await JSZip.loadAsync(file as any);
  const docXml = await zip.file('word/document.xml')!.async('string');
  const doc = new DOMParser().parseFromString(docXml, 'text/xml');
  const body = doc.getElementsByTagNameNS(W, 'body')[0];

  // relationships → media targets
  const rels = new Map<string, string>();
  try {
    const relsXml = await zip.file('word/_rels/document.xml.rels')!.async('string');
    const relsDoc = new DOMParser().parseFromString(relsXml, 'text/xml');
    Array.from(relsDoc.getElementsByTagName('Relationship')).forEach((r) => {
      const id = r.getAttribute('Id');
      const target = r.getAttribute('Target') || '';
      if (id) rels.set(id, target);
    });
  } catch {
    /* fine without rels */
  }

  const images = new Map<string, { data: Uint8Array; ext: string; mime: string }>();
  const mediaNames = Object.keys(zip.files).filter((n) => /^word\/media\//.test(n) && !zip.files[n].dir);
  for (const id of rels.keys()) {
    const target = rels.get(id) || '';
    const name = `word/${target}`;
    const entry = zip.file(name);
    if (!entry) continue;
    const ext = (target.split('.').pop() || 'png').toLowerCase();
    const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'gif' ? 'image/gif' : ext === 'bmp' ? 'image/bmp' : 'image/png';
    images.set(id, { data: await entry.async('uint8array'), ext, mime });
  }
  void mediaNames;

  const blocks: DocxBlock[] = [];
  for (const child of Array.from(body.childNodes) as Element[]) {
    if (child.nodeType !== 1) continue;
    if (child.localName === 'p') {
      blocks.push({ kind: 'p', para: parsePara(child, rels) });
    } else if (child.localName === 'tbl') {
      const rows: DocxPara[][][] = [];
      for (const tr of els(child, 'tr')) {
        const cells: DocxPara[][] = [];
        for (const tc of els(tr, 'tc')) {
          cells.push(els(tc, 'p').map((p) => parsePara(p, rels)));
        }
        rows.push(cells);
      }
      blocks.push({ kind: 'table', table: { rows } });
    }
  }
  return { blocks, images };
};

/** Render a reasonably faithful HTML snapshot of the document (for print/canvas). */
export const docxToHtml = (doc: DocxDocument): string => {
  const parts: string[] = ['<div class="docx-snapshot" style="font-family:Calibri,Arial,sans-serif;font-size:12pt;color:#000;">'];
  for (const block of doc.blocks) {
    if (block.kind === 'p') {
      const p = block.para;
      const tag = p.heading === 1 ? 'h1' : p.heading === 2 ? 'h2' : p.heading === 3 ? 'h3' : 'p';
      const align = p.align ? `text-align:${p.align};` : '';
      const body = p.runs
        .map((r) => {
          if (r.imageId) {
            const img = doc.images.get(r.imageId);
            if (!img) return '';
            const bytes = Array.from(img.data).reduce((s, b) => s + String.fromCharCode(b), '');
            return `<img src="data:${img.mime};base64,${btoa(bytes)}" style="max-width:100%;height:auto;" />`;
          }
          const styles: string[] = [];
          if (r.bold) styles.push('font-weight:bold');
          if (r.italic) styles.push('font-style:italic');
          if (r.sizePt) styles.push(`font-size:${r.sizePt}pt`);
          return `<span${styles.length ? ` style="${styles.join(';')}"` : ''}>${escapeHtml(r.text).replace(/\n/g, '<br/>')}</span>`;
        })
        .join('');
      parts.push(`<${tag} style="${align}margin:0 0 8px 0;">${body}</${tag}>`);
    } else {
      parts.push('<table style="border-collapse:collapse;width:100%;margin:8px 0;">');
      for (const row of block.table.rows) {
        parts.push('<tr>');
        for (const cell of row) {
          const cellHtml = cell
            .map((p) => {
              const body = p.runs
                .map((r) => {
                  const styles: string[] = [];
                  if (r.bold) styles.push('font-weight:bold');
                  if (r.italic) styles.push('font-style:italic');
                  if (r.sizePt) styles.push(`font-size:${r.sizePt}pt`);
                  return `<span${styles.length ? ` style="${styles.join(';')}"` : ''}>${escapeHtml(r.text)}</span>`;
                })
                .join('');
              return `<p style="margin:0 0 4px 0;">${body}</p>`;
            })
            .join('');
          parts.push(`<td style="border:1px solid #999;padding:4px;vertical-align:top;">${cellHtml}</td>`);
        }
        parts.push('</tr>');
      }
      parts.push('</table>');
    }
  }
  parts.push('</div>');
  return parts.join('');
};
