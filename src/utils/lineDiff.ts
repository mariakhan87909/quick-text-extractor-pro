// Character-level LCS diff for a single line, tuned for punctuation highlighting.
// Returns two arrays of {ch, kind} for left (raw) and right (verified) sides.
// kind: 'equal' | 'diff-punct' | 'diff-other'

const PUNCT_RE = /[.,;:!?"'`()[\]{}<>|/\\@#$%^&*_+=~—–\-…·•]/;

export interface DiffChunk {
  ch: string;
  kind: 'equal' | 'diff-punct' | 'diff-other';
}

const classify = (ch: string): 'diff-punct' | 'diff-other' =>
  PUNCT_RE.test(ch) ? 'diff-punct' : 'diff-other';

export function diffLineChars(a: string, b: string): { left: DiffChunk[]; right: DiffChunk[] } {
  // Cap very long lines to keep O(n*m) safe
  const MAX = 600;
  if (a.length > MAX || b.length > MAX) {
    return {
      left: [{ ch: a, kind: a === b ? 'equal' : 'diff-other' }],
      right: [{ ch: b, kind: a === b ? 'equal' : 'diff-other' }],
    };
  }

  const n = a.length;
  const m = b.length;
  // LCS DP
  const dp: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  // Backtrack
  const leftRev: DiffChunk[] = [];
  const rightRev: DiffChunk[] = [];
  let i = n, j = m;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      leftRev.push({ ch: a[i - 1], kind: 'equal' });
      rightRev.push({ ch: b[j - 1], kind: 'equal' });
      i--; j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      leftRev.push({ ch: a[i - 1], kind: classify(a[i - 1]) });
      i--;
    } else {
      rightRev.push({ ch: b[j - 1], kind: classify(b[j - 1]) });
      j--;
    }
  }
  while (i > 0) { leftRev.push({ ch: a[i - 1], kind: classify(a[i - 1]) }); i--; }
  while (j > 0) { rightRev.push({ ch: b[j - 1], kind: classify(b[j - 1]) }); j--; }

  return { left: mergeChunks(leftRev.reverse()), right: mergeChunks(rightRev.reverse()) };
}

// Merge consecutive same-kind chunks into a single chunk for efficient rendering.
function mergeChunks(chunks: DiffChunk[]): DiffChunk[] {
  if (chunks.length === 0) return chunks;
  const out: DiffChunk[] = [{ ch: chunks[0].ch, kind: chunks[0].kind }];
  for (let k = 1; k < chunks.length; k++) {
    const last = out[out.length - 1];
    if (last.kind === chunks[k].kind) last.ch += chunks[k].ch;
    else out.push({ ch: chunks[k].ch, kind: chunks[k].kind });
  }
  return out;
}
