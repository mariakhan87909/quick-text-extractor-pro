/**
 * Tesseract.js output-shape helpers. v6 returns a Page whose `blocks` tree is
 * null unless the caller passes { blocks: true } as the output argument, and
 * flat words/lines are not reliably present across builds. These helpers
 * flatten whichever shape exists (blocks tree → words/lines), with a TSV
 * fallback for words.
 */

export interface TessWord {
  text: string;
  confidence: number;
  bbox: { x0: number; y0: number; x1: number; y1: number };
}
export interface TessLine {
  text: string;
  confidence: number;
  bbox: { x0: number; y0: number; x1: number; y1: number };
  words: TessWord[];
}

const mapWord = (w: any): TessWord => ({
  text: typeof w?.text === 'string' ? w.text : '',
  confidence: typeof w?.confidence === 'number' ? w.confidence : 0,
  bbox: {
    x0: w?.bbox?.x0 || 0,
    y0: w?.bbox?.y0 || 0,
    x1: w?.bbox?.x1 || 0,
    y1: w?.bbox?.y1 || 0,
  },
});

export const collectTessLines = (data: any): TessLine[] => {
  const lines: TessLine[] = [];
  const walk = (blocks: any[]) => {
    for (const block of blocks || []) {
      for (const para of block?.paragraphs || []) {
        for (const line of para?.lines || []) {
          const words = (line?.words || []).map(mapWord).filter((w: TessWord) => w.text.trim());
          const text = typeof line?.text === 'string' ? line.text : words.map((w) => w.text).join(' ');
          if (!text.trim()) continue;
          lines.push({
            text,
            confidence:
              typeof line?.confidence === 'number'
                ? line.confidence
                : words.length
                  ? words.reduce((s, w) => s + w.confidence, 0) / words.length
                  : 0,
            bbox: {
              x0: line?.bbox?.x0 || 0,
              y0: line?.bbox?.y0 || 0,
              x1: line?.bbox?.x1 || 0,
              y1: line?.bbox?.y1 || 0,
            },
            words,
          });
        }
      }
    }
  };
  walk(data?.blocks);
  if (lines.length === 0) walk(data?.layoutBlocks);
  if (lines.length === 0 && Array.isArray(data?.lines)) {
    for (const line of data.lines) {
      const words = (line?.words || []).map(mapWord);
      lines.push({
        text: typeof line?.text === 'string' ? line.text : '',
        confidence: typeof line?.confidence === 'number' ? line.confidence : 0,
        bbox: {
          x0: line?.bbox?.x0 || 0,
          y0: line?.bbox?.y0 || 0,
          x1: line?.bbox?.x1 || 0,
          y1: line?.bbox?.y1 || 0,
        },
        words,
      });
    }
  }
  return lines;
};

export const collectTessWords = (data: any): TessWord[] => {
  if (Array.isArray(data?.words) && data.words.length) return data.words.map(mapWord);
  const fromLines = collectTessLines(data).flatMap((l) => l.words);
  if (fromLines.length) return fromLines;
  if (typeof data?.tsv === 'string') {
    const out: TessWord[] = [];
    for (const row of data.tsv.split('\n')) {
      const cols = row.split('\t');
      if (cols.length >= 12 && cols[0] === '5' && cols[11]?.trim()) {
        const left = parseFloat(cols[6]) || 0;
        const top = parseFloat(cols[7]) || 0;
        const width = parseFloat(cols[8]) || 0;
        const height = parseFloat(cols[9]) || 0;
        out.push({
          text: cols[11],
          confidence: parseFloat(cols[10]) || 0,
          bbox: { x0: left, y0: top, x1: left + width, y1: top + height },
        });
      }
    }
    return out;
  }
  return [];
};
