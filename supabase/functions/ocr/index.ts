import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const FAST_MODEL = "google/gemini-3-flash-preview";
const PRECISION_MODEL = "google/gemini-3-flash-preview";
const DEEP_VERIFY_MODEL = "google/gemini-2.5-pro";
const VISIBILITY_GUARD_MODEL = "google/gemini-3-flash-preview";

// Regex to detect words that likely contain ambiguous handwriting characters
const AMBIGUITY_RE = /\b\w*[wuWU]\w*\b|\b\w*[mnMN]\w*\b|\b\w*(?:rn|cl|vv|d)\w*\b/;
const DIGIT_AMBIGUITY_RE = /\b\w*[01568BIlOoZzS]\w*\b/;
const SAFE_SHORT_START_WORDS = new Set([
  "am",
  "an",
  "as",
  "at",
  "by",
  "do",
  "go",
  "he",
  "if",
  "in",
  "is",
  "it",
  "me",
  "my",
  "no",
  "of",
  "ok",
  "on",
  "or",
  "so",
  "to",
  "up",
  "us",
  "we",
]);

// Check if extracted text has words that commonly get confused in handwriting
// Require a meaningful density of ambiguous tokens before triggering verify
const hasHandwritingAmbiguity = (text: string): boolean => {
  if (!text || text.length < 20) return false;
  const confusionWords = text.match(AMBIGUITY_RE);
  if (!confusionWords) return false;
  const totalWords = text.split(/\s+/).filter(Boolean).length;
  // Only flag when ≥15% of words are ambiguous (avoids triggering on common English)
  return confusionWords.length >= Math.max(3, Math.ceil(totalWords * 0.15));
};

const hasDigitAmbiguity = (text: string): boolean => {
  if (!text || text.length < 10) return false;
  const confusionTokens = text.match(DIGIT_AMBIGUITY_RE);
  if (!confusionTokens) return false;
  // Require at least 2 ambiguous digit-like tokens
  return confusionTokens.length >= 2;
};

const isSuspiciousLeadingToken = (token: string): boolean => {
  const normalized = token.replace(/[^A-Za-z0-9']/g, "");
  if (!normalized) return false;
  if (/^\d+$/.test(normalized)) return false;

  if (normalized.length === 1) {
    return !/^(?:I|A|a)$/.test(normalized);
  }

  if (normalized.length === 2) {
    return !SAFE_SHORT_START_WORDS.has(normalized.toLowerCase());
  }

  return false;
};

const hasPotentialLeadingCutoff = (text: string): boolean => {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.some((line) => {
    const tokens = line.split(/\s+/).filter(Boolean);
    if (tokens.length < 2) return false;

    return isSuspiciousLeadingToken(tokens[0] ?? "");
  });
};

const hasPotentialCutoff = (text: string): boolean => {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return false;

  const lastLine = lines[lines.length - 1];
  if (!/[A-Za-z0-9]$/.test(lastLine)) return false;

  // Usually screenshots with clipped content end without terminal punctuation.
  return !/[.!?"')\]]$/.test(lastLine);
};

const parseJsonObject = (raw: string): Record<string, any> | null => {
  if (!raw) return null;

  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
};

const extractLineEndings = (raw: string): string[] => {
  const parsed = parseJsonObject(raw);
  if (!parsed) return [];
  const endings = parsed.line_endings;
  if (!Array.isArray(endings)) return [];
  return endings.map((v) => (typeof v === "string" ? v.trim() : "")).filter(Boolean);
};

const extractLineStarts = (raw: string): string[] => {
  const parsed = parseJsonObject(raw);
  if (!parsed) return [];
  const starts = parsed.line_starts;
  if (!Array.isArray(starts)) return [];
  return starts.map((v) => (typeof v === "string" ? v.trim() : "")).filter(Boolean);
};

const extractVerifiedLines = (raw: string, expectedCount: number): string[] => {
  const parsed = parseJsonObject(raw);
  if (!parsed) return [];

  const lines = parsed.lines;
  if (!Array.isArray(lines)) return [];

  const cleaned = lines
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean);

  if (cleaned.length === 0) return [];
  if (expectedCount > 0 && cleaned.length < Math.max(1, Math.floor(expectedCount * 0.5))) return [];

  return cleaned;
};

const replaceLastWord = (line: string, newWord: string): string => {
  const match = line.match(/([A-Za-z0-9']+)([.,!?;:]?)(\s*)$/);
  if (!match || typeof match.index !== "number") return line;
  const punctuation = match[2] || "";
  const trailingSpace = match[3] || "";
  return `${line.slice(0, match.index)}${newWord}${punctuation}${trailingSpace}`;
};

const replaceFirstWord = (line: string, newWord: string): string => {
  const match = line.match(/^(\s*)([A-Za-z0-9']+)/);
  if (!match || typeof match.index !== "number") return line;
  const leadingSpace = match[1] || "";
  const consumedLength = leadingSpace.length + (match[2]?.length ?? 0);
  return `${leadingSpace}${newWord}${line.slice(consumedLength)}`;
};

// Links and emails must never be rewritten by the verification passes.
const LINK_TOKEN_REGEX = /(?:https?:\/\/[^\s]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|(?:www\.)?[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\/[^\s]+)/g;

const extractLinkTokens = (value: string): string[] => value.match(LINK_TOKEN_REGEX) || [];

const containsLink = (value: string): boolean => extractLinkTokens(value).length > 0;

const sameLinkTokens = (a: string, b: string): boolean => {
  const left = extractLinkTokens(a);
  const right = extractLinkTokens(b);
  if (left.length !== right.length) return false;
  return left.every((token, i) => token === right[i]);
};

// Apply a verification result only when every link/email survives untouched.
const applyIfLinksPreserved = (current: string, candidate: string): string =>
  sameLinkTokens(current, candidate) ? candidate : current;


const getVisibleLineIndexes = (lines: string[]): number[] => {
  const indexes: number[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]?.trim()) indexes.push(i);
  }
  return indexes;
};

const applyLineEndingCorrections = (text: string, endings: string[]): string => {
  const lines = text.split("\n");
  if (lines.length === 0 || endings.length === 0) return text;

  const updated = [...lines];
  const visibleIndexes = getVisibleLineIndexes(lines);
  const max = Math.min(visibleIndexes.length, endings.length);

  for (let i = 0; i < max; i++) {
    const lineIndex = visibleIndexes[i];
    const line = updated[lineIndex];
    const expectedLastWord = endings[i];
    if (!line?.trim() || !expectedLastWord) continue;
    if (containsLink(line)) continue;

    const oldMatch = line.match(/([A-Za-z0-9']+)([.,!?;:]?)(\s*)$/);
    if (!oldMatch) continue;

    const oldWord = oldMatch[1];
    if (oldWord.toLowerCase() === expectedLastWord.toLowerCase()) continue;
    if (!isSafeEndingTokenReplacement(oldWord, expectedLastWord)) continue;

    updated[lineIndex] = replaceLastWord(line, expectedLastWord);
  }

  return updated.join("\n");
};

const applyLineStartCorrections = (text: string, starts: string[]): string => {
  const lines = text.split("\n");
  if (lines.length === 0 || starts.length === 0) return text;

  const updated = [...lines];
  const visibleIndexes = getVisibleLineIndexes(lines);
  const max = Math.min(visibleIndexes.length, starts.length);

  for (let i = 0; i < max; i++) {
    const lineIndex = visibleIndexes[i];
    const line = updated[lineIndex];
    const expectedFirstWord = starts[i];
    if (!line?.trim() || !expectedFirstWord) continue;
    if (containsLink(line)) continue;

    const oldMatch = line.match(/^(\s*)([A-Za-z0-9']+)/);
    if (!oldMatch) continue;

    const oldWord = oldMatch[2];
    if (oldWord.toLowerCase() === expectedFirstWord.toLowerCase()) continue;
    if (!isSafeStartTokenReplacement(oldWord, expectedFirstWord)) continue;

    updated[lineIndex] = replaceFirstWord(line, expectedFirstWord);
  }

  return updated.join("\n");
};

const normalizeCompareText = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "");


const hasBoundedGrowth = (current: string, candidate: string, maxGrowth = 4): boolean => {
  if (candidate.length < current.length) return false;
  return candidate.length - current.length <= Math.max(maxGrowth, Math.floor(current.length * 1.2));
};

const isSafeTokenReplacement = (currentWord: string, candidateWord: string): boolean => {
  const current = normalizeCompareText(currentWord);
  const candidate = normalizeCompareText(candidateWord);

  if (!current || !candidate) return false;

  const lengthGap = Math.abs(current.length - candidate.length);
  if (lengthGap > Math.max(2, Math.floor(current.length * 0.7))) return false;

  const currentChars = new Set(current.split(""));
  let overlap = 0;
  for (const ch of candidate) {
    if (currentChars.has(ch)) overlap += 1;
  }

  const overlapRatio = overlap / Math.max(current.length, candidate.length);
  return overlapRatio >= 0.45;
};

const isSafeStartTokenReplacement = (currentWord: string, candidateWord: string): boolean => {
  const current = normalizeCompareText(currentWord);
  const candidate = normalizeCompareText(candidateWord);
  if (!current || !candidate) return false;

  if (candidate.endsWith(current) && hasBoundedGrowth(current, candidate, 4)) return true;
  return isSafeTokenReplacement(currentWord, candidateWord);
};

const isSafeEndingTokenReplacement = (currentWord: string, candidateWord: string): boolean => {
  const current = normalizeCompareText(currentWord);
  const candidate = normalizeCompareText(candidateWord);
  if (!current || !candidate) return false;

  if (candidate.startsWith(current) && hasBoundedGrowth(current, candidate, 4)) return true;
  return isSafeTokenReplacement(currentWord, candidateWord);
};

const isSafeLineReplacement = (currentLine: string, verifiedLine: string): boolean => {
  const current = normalizeCompareText(currentLine);
  const candidate = normalizeCompareText(verifiedLine);

  if (!current || !candidate) return false;
  if (!sameLinkTokens(currentLine, verifiedLine)) return false;

  const lengthGap = Math.abs(current.length - candidate.length);
  if (lengthGap > Math.max(8, Math.floor(current.length * 0.65))) return false;

  const currentChars = new Set(current.split(""));
  let overlap = 0;
  for (const ch of candidate) {
    if (currentChars.has(ch)) overlap += 1;
  }

  const overlapRatio = overlap / Math.max(current.length, candidate.length);
  return overlapRatio >= 0.35;
};

const applyFullLineCorrections = (text: string, verifiedLines: string[]): string => {
  const lines = text.split("\n");
  if (lines.length === 0 || verifiedLines.length === 0) return text;

  const updated = [...lines];
  const visibleIndexes = getVisibleLineIndexes(lines);
  const max = Math.min(visibleIndexes.length, verifiedLines.length);

  for (let i = 0; i < max; i++) {
    const lineIndex = visibleIndexes[i];
    const currentLine = updated[lineIndex];
    const candidateLine = verifiedLines[i];

    if (!currentLine?.trim() || !candidateLine) continue;
    if (currentLine.trim() === candidateLine.trim()) continue;
    // Never rewrite a line that carries a link/email, and never inject one.
    if (containsLink(currentLine) || containsLink(candidateLine)) continue;
    if (!isSafeLineReplacement(currentLine, candidateLine)) continue;

    updated[lineIndex] = candidateLine;
  }

  return updated.join("\n");
};

const joinWrappedUrlsServer = (text: string): string => {
  // Only join when the continuation clearly looks like the TAIL of the same URL.
  // Important: do NOT join ordinary next-row words (e.g. "buy", "abbie's") onto
  // the end of a URL, because table screenshots often place a label on the next line.
  let result = text;
  let prev = "";
  while (prev !== result) {
    prev = result;
    result = result.replace(
      /(https?:\/\/\S+)\n[ \t]*(\S+)/g,
      (match, a: string, b: string) => {
        // Reject if continuation looks like a new list item, sentence, or unrelated text.
        if (/^\d+[.)]\s*/.test(b)) return match;           // "6. https://..."
        if (/^[-*•]\s/.test(b)) return match;              // bullet
        if (containsLink(b) || /^www\./i.test(b)) return match; // brand new URL
        // Only allow url-safe tail characters
        if (!/^[A-Za-z0-9\-._~:/?#\[\]@!$&()*+,;=%]+$/.test(b)) return match;
        // Plain words are usually the next row/paragraph, but are valid when a
        // wrapped URL ends with a delimiter expecting a value ("?usp=" + "sharing").
        const hasUrlSyntax = /^[/?#&=.%_~]/.test(b) || /[/.?#&=%_~]/.test(b);
        const previousExpectsValue = /[/?#&=.%_~-]$/.test(a);
        if (!hasUrlSyntax && !previousExpectsValue) return match;
        // Reject if it looks like a normal word starting with a capital letter following a sentence
        if (/^[A-Z][a-z]{2,}/.test(b) && !/[\/?#=&_%-]/.test(b)) return match;
        return a + b;
      }
    );
  }
  return result;
};

const splitMultiUrlRowsServer = (text: string): string => {
  return text
    .split("\n")
    .map((line) => {
      const urlMatches = line.match(/https?:\/\/\S+/g);
      if (!urlMatches || urlMatches.length < 2) return line;

      // Table-like OCR sometimes emits: "label URL  label URL  label URL".
      // Break immediately after each URL before the next visible label starts.
      return line.replace(/(https?:\/\/\S+?)([*,;:)\]]*)([ \t]+)(?=\S+.*https?:\/\/)/g, "$1\n");
    })
    .join("\n");
};

const countUrls = (value: string): number => (value.match(/https?:\/\//g) || []).length;
const countVisibleLines = (value: string): number => value.split("\n").filter((line) => line.trim()).length;

const hasUrlTableLayoutRisk = (value: string): boolean => {
  const urlCount = countUrls(value);
  if (urlCount < 2) return false;

  const lines = value.split("\n").filter((line) => line.trim());
  return lines.length < urlCount || lines.some((line) => countUrls(line) > 1);
};

const extractLayoutRepairText = (raw: string): string => {
  const parsed = parseJsonObject(raw);
  if (!parsed) return "";

  const lines = parsed.lines;
  if (!Array.isArray(lines)) return "";

  return lines
    .map((line) => (typeof line === "string" ? line.trimEnd() : ""))
    .filter((line) => line.trim())
    .join("\n");
};

const hasHighCompactOverlap = (a: string, b: string): boolean => {
  const left = normalizeCompareText(a);
  const right = normalizeCompareText(b);
  if (!left || !right) return false;
  if (left.includes(right) || right.includes(left)) return true;

  const leftChars = new Set(left.split(""));
  let overlap = 0;
  for (const ch of right) {
    if (leftChars.has(ch)) overlap += 1;
  }

  return overlap / Math.max(left.length, right.length) >= 0.78;
};

const isSafeLayoutRepairText = (current: string, candidate: string): boolean => {
  if (!candidate.trim()) return false;

  const currentUrlCount = countUrls(current);
  const candidateUrlCount = countUrls(candidate);
  if (currentUrlCount >= 2 && candidateUrlCount < currentUrlCount) return false;
  if (countVisibleLines(candidate) < Math.min(candidateUrlCount, 2)) return false;

  // Layout repair may add line breaks/spaces, but must not add a large amount of new content.
  if (candidate.length > current.length + Math.max(120, Math.floor(current.length * 0.25))) return false;

  return hasHighCompactOverlap(current, candidate);
};

const normalizeOcrSpacingArtifacts = (text: string): string => {
  if (!text) return "";

  const joined = splitMultiUrlRowsServer(joinWrappedUrlsServer(text.replace(/\r\n?/g, "\n")));

  return joined
    .split("\n")
    .map((line) =>
      line
        .replace(/[ \t]{12,}/g, "    ")
        .replace(/[ \t]+$/g, "")
    )
    .join("\n")
    .replace(/\n{5,}/g, "\n\n\n\n")
    .trimEnd();
};

const extractVisibilityGuardText = (raw: string): { text: string; removedExtra: boolean } | null => {
  const parsed = parseJsonObject(raw);
  if (!parsed) return null;

  const visibleText = typeof parsed.visible_text === "string" ? parsed.visible_text : null;
  if (visibleText === null) return null;

  return {
    text: normalizeOcrSpacingArtifacts(visibleText),
    removedExtra: Boolean(parsed.removed_extra),
  };
};

const normalizeForGuardCompare = (value: string): string =>
  value.replace(/\r\n?/g, "\n").replace(/[ \t]+$/gm, "").trim();

const isSafeVisibilityGuardText = (current: string, guarded: string, removedExtra: boolean): boolean => {
  const normalizedCurrent = normalizeForGuardCompare(current);
  const normalizedGuarded = normalizeForGuardCompare(guarded);

  if (normalizedGuarded === normalizedCurrent) return false;
  if (normalizedGuarded.length > normalizedCurrent.length + 2) return false;

  // Never let the hallucination guard undo a repaired table layout by merging
  // multiple URL rows back into one line or dropping visible URL rows.
  if (countUrls(normalizedCurrent) >= 2) {
    if (hasUrlTableLayoutRisk(normalizedGuarded) && !hasUrlTableLayoutRisk(normalizedCurrent)) return false;
    if (countVisibleLines(normalizedGuarded) < countVisibleLines(normalizedCurrent)) return false;
    if (countUrls(normalizedGuarded) < countUrls(normalizedCurrent)) return false;
  }

  // The guard is allowed to remove hallucinated text, never add new OCR content.
  if (removedExtra) return true;

  const currentCompact = normalizeCompareText(normalizedCurrent);
  const guardedCompact = normalizeCompareText(normalizedGuarded);
  if (!guardedCompact) return currentCompact.length <= 24;
  return currentCompact.includes(guardedCompact);
};

const callAI = async (
  apiKey: string,
  model: string,
  systemPrompt: string,
  userContent: any[],
  maxTokens: number
) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 42000);

  try {
    const resp = await fetch(GATEWAY, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
        temperature: 0,
        top_p: 1,
        max_tokens: maxTokens,
        stream: false,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return resp;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

// ── Link verification (independent re-reads + voting) ──
// Google Docs/Sheets/Drive IDs are random strings (1/l/I, O/0, -/_) with no
// dictionary context, so a single OCR read often drops or swaps a character.
// Two independent link-only reads vote with the primary read per link.
const LINK_VERIFY_MODEL = "openai/gpt-6-astra";
const LINK_SECOND_MODEL = "google/gemini-3-flash-preview";

const levenshtein = (a: string, b: string): number => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
};

const linkSimilarity = (a: string, b: string): number =>
  1 - levenshtein(a, b) / Math.max(a.length, b.length, 1);

const linkKey = (link: string): string => {
  const email = link.match(/@([A-Za-z0-9.-]+)$/);
  if (email) return `@${email[1].toLowerCase()}`;
  const m = link.match(/^(?:https?:\/\/)?([^/?#]+)/i);
  return m ? m[1].toLowerCase().replace(/^www\./, "") : link.toLowerCase();
};

const cleanLinkCandidate = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().replace(/\s+/g, "").replace(/[),.;:\]*]+$/, "");
  if (!cleaned) return null;
  if (!/^(?:https?:\/\/)?[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?:[/?#][^\s]*)?$/i.test(cleaned) && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
};

const parseLinkList = (raw: string): string[] => {
  const parsed = parseJsonObject(raw);
  const list = Array.isArray(parsed?.links) ? parsed.links : [];
  return list.map(cleanLinkCandidate).filter((v: string | null): v is string => !!v);
};

const LINK_READ_SYSTEM = `You are a character-exact link transcriber.
Return STRICT JSON only: {"links":["...","..."]}
Rules:
- List EVERY URL and email address visible in the image, top to bottom — including links shown WITHOUT http/https (e.g. a browser address bar "docs.google.com/document/d/...").
- Copy the link exactly as shown: do NOT add "https://" or "www." if it is not drawn.
- Upper/lower case matters (j vs J, k vs K, s vs S, w vs W). Compare each letter's height to neighbours to decide case.
- If a link visually wraps onto the next line(s), join the pieces into ONE complete link with no spaces.
- Copy each character exactly as drawn. Document IDs (Google Docs/Sheets/Drive, etc.) are random: never guess, shorten, or "fix" them.
- Check every ambiguous glyph carefully: 1 / l / I / |, 0 / O / o, - / _, rn / m, vv / w, 5 / S, 8 / B.
- Check the characters between each pair of slashes. Count the digits of long IDs from both ends. Preserve leading zeros and a final slash only if visible.
- Browser controls are not characters. Ignore toolbar icons and never use them to complete a path.
- Count characters carefully; never drop or duplicate any character.
- Include the full query/fragment (e.g. /edit?usp=sharing, #gid=0).
- No markdown, no comments, no extra keys.`;

const linkReadContent = (dataUrl: string) => [
  { type: "text", text: "Transcribe every URL and email in this image character-by-character." },
  { type: "image_url", image_url: { url: dataUrl } },
];

const readLinksWithAstra = async (apiKey: string, dataUrl: string): Promise<string[]> => {
  try {
    const resp = await fetch(GATEWAY, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: LINK_VERIFY_MODEL,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: LINK_READ_SYSTEM },
          { role: "user", content: linkReadContent(dataUrl) },
        ],
        stream: false,
      }),
    });
    if (!resp.ok) {
      console.warn("Link verify (astra) failed:", resp.status, (await resp.text()).slice(0, 300));
      return [];
    }
    const data = await resp.json();
    return parseLinkList(data?.choices?.[0]?.message?.content ?? "");
  } catch (err) {
    console.warn("Link verify (astra) error:", err);
    return [];
  }
};

const readLinksWithGemini = async (apiKey: string, dataUrl: string): Promise<string[]> => {
  try {
    const resp = await callAI(apiKey, LINK_SECOND_MODEL, LINK_READ_SYSTEM, linkReadContent(dataUrl), 2500);
    if (!resp.ok) return [];
    const data = await resp.json();
    return parseLinkList(data?.choices?.[0]?.message?.content ?? "");
  } catch (err) {
    console.warn("Link verify (gemini) error:", err);
    return [];
  }
};

const findLinkMatch = (token: string, candidates: string[]): string | null => {
  const key = linkKey(token);
  let best: string | null = null;
  let bestScore = 0;
  for (const c of candidates) {
    if (linkKey(c) !== key) continue;
    const score = c === token ? 1 : c.startsWith(token) || token.startsWith(c) ? 0.99 : linkSimilarity(token, c);
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return bestScore >= 0.72 ? best : null;
};

// Majority vote between the primary read and two independent link reads.
const voteLink = (primary: string, a: string | null, b: string | null): string => {
  // A longer ID, or a one-character difference, isn't evidence. Never
  // overwrite the primary with a lone guess when the two readers disagree.
  return a && a === b ? a : primary;
};

const applyLinkVotes = (text: string, astraLinks: string[], geminiLinks: string[]) => {
  let linkDisagreement = false;
  let linkConsensus = false;
  const originals = new Set(extractLinkTokens(text));
  const voted = text.replace(LINK_TOKEN_REGEX, (token) => {
    const trailing = token.match(/[),.;:\]*]+$/)?.[0] ?? "";
    const core = trailing ? token.slice(0, -trailing.length) : token;
    if (!core) return token;
    // Keep exactly the address-bar prefix that was printed.
    const fit = (list: string[]) => {
      if (core.includes("@")) return list;
      const prefix = core.match(/^(?:https?:\/\/)?(?:www\.)?/i)?.[0] ?? "";
      return list.map(c => prefix + c.replace(/^(?:https?:\/\/)?(?:www\.)?/i, ""));
    };
    const a = findLinkMatch(core, fit(astraLinks));
    const b = findLinkMatch(core, fit(geminiLinks));
    const winner = voteLink(core, a, b);
    // A reader may miss one of two similar IDs in a list. Don't reuse
    // the surviving link to overwrite the other row.
    if (winner !== core && originals.has(winner)) {
      linkDisagreement = true;
      return token;
    }
    if (a && a === b && core === text.trim()) linkConsensus = true;
    if (a !== b && a !== core && b !== core) linkDisagreement = true;
    return winner + trailing;
  });
  return { voted, linkConsensus, linkDisagreement };
};

// Drop a stray tail line left behind once a wrapped link is completed
// (e.g. "edit?usp=sharing" alone right after the now-complete link).
const removeOrphanLinkTails = (text: string): string => {
  const lines = text.split("\n");
  for (let i = 1; i < lines.length; i++) {
    const tail = lines[i].trim();
    if (!tail || /\s/.test(tail) || tail.length < 4 || !/[/?#=&]/.test(tail)) continue;
    const prevLinks = extractLinkTokens(lines[i - 1]);
    const last = prevLinks[prevLinks.length - 1];
    if (last && last.length > tail.length && last.endsWith(tail)) {
      lines.splice(i, 1);
      i--;
    }
  }
  return lines.join("\n");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, fileName, preserveFormatting = true, handwritingMode = false, formattedMode = false, speedMode = 'balanced' } = await req.json();

    if (!imageBase64 || typeof imageBase64 !== "string") {
      return new Response(JSON.stringify({ error: "imageBase64 is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI key not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dataUrl = imageBase64.startsWith("data:")
      ? imageBase64
      : `data:image/jpeg;base64,${imageBase64}`;

    // Speed mode controls token budget and verification depth. Use the fast vision model first in every mode.
    const normalizedSpeed: 'fast' | 'balanced' | 'precision' =
      speedMode === 'fast' || speedMode === 'precision' ? speedMode : 'balanced';
    const primaryModel = PRECISION_MODEL;
    const primaryMaxTokens = normalizedSpeed === 'fast'
      ? 4096
      : normalizedSpeed === 'precision' || handwritingMode || formattedMode
        ? 7000
        : 5600;

    // ── Concise strict rules ──
    const accuracyBlock = `
STRICT OCR RULES (highest priority):
- Output ONLY text that is literally visible in the image pixels.
- NEVER invent, add, hallucinate, guess, infer, complete, predict, or imagine ANY word, sentence, character, punctuation, URL, email, number, emoji, or symbol that is not actually drawn in the image.
- NEVER repeat content. Never duplicate a word, line, paragraph, URL, or email. If the same text appears multiple times in the image, transcribe it the exact same number of times — no more, no less.
- NEVER continue, expand, or "finish" the text after the last visible line. When the visible text ends, STOP immediately. Do not add closing sentences, signatures, captions, descriptions, sample text, lorem ipsum, or any explanatory commentary.
- NEVER add meta text such as "Here is the extracted text", "Image shows", "Text:", "Content:", "OCR result", code fences, quotes, or any wrapper around the output.
- Extract ALL visible text, including dots, punctuation, real emojis used as content, bullets, symbols, currency signs, slashes, underscores, hashtags, mentions, and repeated characters.
- PUNCTUATION IS CRITICAL: transcribe every comma (,), period/full-stop (.), colon (:), semicolon (;), question mark (?), exclamation (!), apostrophe ('), quotation marks (" "" '' « »), hyphen (-), en/em dash (– —), ellipsis (…), parentheses ( ) [ ] { }, slashes (/ \), pipe (|), ampersand (&), at (@), hash (#), percent (%), asterisk (*), plus (+), equals (=), and any other sign EXACTLY where it appears — never omit, never add, never swap (e.g. never turn "," into "." or "." into ",", never merge ".." into "…" or split "…" into "...", never drop a trailing period or comma at end of line).
- Preserve the EXACT count of repeated punctuation ("!!", "??", "...", "---") as shown.
- Do not add punctuation that is not in the image (no auto-adding periods at end of sentences, no smart-quote conversion). Do not remove punctuation just because it looks stylistic.
- SKIP purely decorative UI icons (bookmark, star, chart, external-link, arrow, dropdown chevron, copy, share, eye, pencil, trash, etc.) that appear inside tables, toolbars, buttons or list rows of app/dashboard/SaaS screenshots — do NOT substitute them with random emoji or symbol guesses. Only keep an icon-like glyph if it is clearly meaningful textual content (e.g. an emoji inside a sentence, a real currency sign, a trademark mark).
- NEVER transcribe charts, graphs, sparklines, trend lines, waveforms, drawings, signatures, doodles, scribbles, underlines, highlights, or any non-text visual element as ASCII characters, symbols, dashes, underscores, tildes, carets, letters, or random gibberish (e.g. "AER IRR AEE", "—_—", "~~~", "_/\\_"). Skip them entirely and output nothing for those regions.
- If a line contains only decorative UI icons, charts, graphs, or drawings with no real text, skip the line. If a line contains only real symbols/punctuation/content emojis, keep that line exactly.
- URLs/links and email addresses: if a hyperlink visually wraps across multiple lines in the image, output the COMPLETE URL on a SINGLE line with NO spaces or line breaks inside it. Never split a URL across lines, never insert spaces inside http(s)://..., never break the domain or path. Numbered lists like "1. https://..." must keep the full URL intact on that one line so it stays clickable.
- Every numbered list item ("1.", "2.", "3." …) MUST start on its OWN new line. Never concatenate one list item onto the previous one. Never merge the next item's "N." marker into the previous URL.
- Always insert a line break between a URL and the text that follows it (e.g. a heading, question, or new paragraph). Never glue trailing words like "Which", "What", "Business" onto the end of a URL.
- TABLE / SPREADSHEET / TWO-COLUMN LAYOUTS (e.g. keyword + URL rows, name + link rows, label + value rows): every visible row MUST be on its own separate line. Never merge two rows onto one line. If a row is "label<gap>URL", output "label<space>URL" then a newline before the next row. Never let one row's URL touch the next row's label.
- For partial letters/digits, transcribe the character if even a small stroke is visible (about 20-30% shape evidence).
- Never complete hidden parts of a cut word.
- Never substitute similar characters (w/u, m/n, rn/m, d/cl, 1/l/I, 0/o, 5/s).
- Never grammar-correct or dictionary-correct any token.
- Never drop repeated words, repeated punctuation, or repeated symbols if they are visible in the image.
- Preserve reading order exactly from top to bottom.
- Re-check both FIRST and LAST characters of each word before final output.
- Do not add/remove/correct any character, space, or line break.
- If the image has NO readable text, return an empty response. Do not invent placeholder text.
- Return only extracted text.`;

    const systemPrompt = handwritingMode
      ? `You are a high-precision handwriting OCR engine.
${accuracyBlock}

HANDWRITING RULES:
- Decide each letter from pen-stroke count/shape.
- Cursive "w" usually has 3 valleys/downstrokes; "u" usually has 2.
- Preserve original line breaks and paragraph breaks exactly.

Output ONLY extracted text.`
      : formattedMode
      ? `You are an OCR engine for structured documents.
${accuracyBlock}

STRUCTURE RULES:
- Preserve visible headings, bullets, and table structure.

Output ONLY extracted text.`
      : preserveFormatting
      ? `You are a precise OCR engine.
${accuracyBlock}

FORMATTING RULES:
- Preserve line breaks, indentation, blank lines, wrapped text, bullets, emojis, and punctuation exactly as shown.
- For tables/UI screenshots, separate columns with tabs or 2-4 spaces only. Never create huge horizontal padding to mimic screen position.

Output ONLY extracted text.`
      : `You are a precise OCR engine.
${accuracyBlock}

Output ONLY extracted text.`;

    const userPrompt = `Extract ALL visible text exactly from this image. Include every dot, comma, period, colon, semicolon, question mark, exclamation, apostrophe, quotation mark, dash, ellipsis, bracket, slash, emoji, bullet, symbol, currency sign, URL character, and repeated mark — in the EXACT position and count shown. Do not swap commas and periods. Do not add or remove any punctuation. Preserve line breaks, spacing, and reading order exactly as shown in the image. Focus on tiny text and edge text too. Output only the extracted text.`;

    const userContent = [
      { type: "text", text: userPrompt },
      { type: "image_url", image_url: { url: dataUrl } },
    ];

    // ── Pass 1: Fast extraction ──
    const response = await callAI(LOVABLE_API_KEY, primaryModel, systemPrompt, userContent, primaryMaxTokens);

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add credits to your workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    let rawText = normalizeOcrSpacingArtifacts(data?.choices?.[0]?.message?.content ?? "");

    const finishReason = String(data?.choices?.[0]?.finish_reason ?? "").toLowerCase();
    if (rawText && /length|max_tokens|token/.test(finishReason)) {
      console.warn("Primary OCR output was truncated; retrying once with a larger output budget");
      const retryResponse = await callAI(
        LOVABLE_API_KEY,
        primaryModel,
        `${systemPrompt}\n\nIf the image contains lots of text, continue until EVERY visible line is included. Do not summarize or stop early.`,
        userContent,
        Math.max(primaryMaxTokens + 3000, 9000)
      );

      if (retryResponse.ok) {
        const retryData = await retryResponse.json();
        const retryText = normalizeOcrSpacingArtifacts(retryData?.choices?.[0]?.message?.content ?? "");
        if (retryText.length > rawText.length) rawText = retryText;
      }
    }
    let text = rawText;
    let hadUltraVerify = false;
    let correctionsApplied = false;
    let visibilityGuardApplied = false;

    // Dedicated layout repair for screenshots/tables where OCR reads the text but
    // collapses visible rows into one long line (common with keyword + URL images).
    if (hasUrlTableLayoutRisk(text)) {
      const layoutRepairSystem = `You are a strict OCR layout repair engine.
Return STRICT JSON only:
{"lines":["...","..."]}

Rules:
- Read ONLY visible image text pixels.
- Preserve the exact visible words, URL characters, punctuation, symbols, and capitalization.
- Do NOT add, remove, rewrite, translate, summarize, or complete any text.
- For table/spreadsheet/two-column screenshots: each visible row MUST be one array item.
- If a row is label + URL, return exactly "label URL" in one item, then the next visible row in the next item.
- Keep full URLs clickable on a single line; never glue one row's URL to the next row's label.
- No markdown, no comments, no extra keys.`;

      const layoutRepairContent = [
        {
          type: "text",
          text: `Candidate OCR text collapsed some rows:\n${text}\n\nReturn the same visible text split into the exact visible image rows.`,
        },
        { type: "image_url", image_url: { url: dataUrl } },
      ];

      try {
        const repairMaxTokens = Math.max(1200, Math.min(6000, Math.ceil(text.length * 1.3) + 800));
        const repairResponse = await callAI(
          LOVABLE_API_KEY,
          FAST_MODEL,
          layoutRepairSystem,
          layoutRepairContent,
          repairMaxTokens
        );

        if (repairResponse.ok) {
          const repairData = await repairResponse.json();
          const repaired = normalizeOcrSpacingArtifacts(
            extractLayoutRepairText(repairData?.choices?.[0]?.message?.content ?? "")
          );

          if (isSafeLayoutRepairText(text, repaired)) {
            text = repaired;
            correctionsApplied = true;
            console.log("Layout repair split collapsed OCR rows");
          }
        }
      } catch (repairErr) {
        console.warn("Layout repair error, using primary OCR text:", repairErr);
      }
    }

    if (text.trim()) {
      const visibilityGuardSystem = `You are a strict OCR hallucination remover.
Return STRICT JSON only:
{"visible_text":"...","removed_extra":true}

Rules:
- Compare the candidate OCR text against the image pixels.
- Keep ONLY characters, words, lines, punctuation, emojis, numbers, and symbols that are clearly visible in the image.
- Remove any candidate text that is not visible in the image, including guessed labels, keyword suggestions, decorative symbols, chart/graph interpretations, scribble interpretations, captions, explanations, or completed/continued text.
- Do NOT add new words or characters. Do NOT improve spelling. Do NOT rewrite the visible text.
- Preserve the remaining visible text's line breaks and order as much as possible.
- If no readable text is visible, return an empty visible_text string.
- removed_extra must be true only if you removed candidate text that was not visible.
- No markdown, no comments, no extra keys.`;

      const visibilityGuardContent = [
        {
          type: "text",
          text: `Candidate OCR text:\n${text}\n\nReturn only the subset of this candidate text that is actually visible in the image. Remove any extra/hallucinated text.`,
        },
        { type: "image_url", image_url: { url: dataUrl } },
      ];

      try {
        const guardMaxTokens = Math.max(700, Math.min(5000, Math.ceil(text.length / 2) + 600));
        const guardResponse = await callAI(
          LOVABLE_API_KEY,
          VISIBILITY_GUARD_MODEL,
          visibilityGuardSystem,
          visibilityGuardContent,
          guardMaxTokens
        );

        if (guardResponse.ok) {
          const guardData = await guardResponse.json();
          const guardResult = extractVisibilityGuardText(guardData?.choices?.[0]?.message?.content ?? "");
          if (guardResult && sameLinkTokens(text, guardResult.text) && isSafeVisibilityGuardText(text, guardResult.text, guardResult.removedExtra)) {
            text = guardResult.text;
            visibilityGuardApplied = true;
            correctionsApplied = true;
            console.log("Visibility guard removed non-visible OCR text");
          }
        }
      } catch (guardErr) {
        console.warn("Visibility guard error, using primary OCR text:", guardErr);
      }
    }

    // ── Link verification: independent link-only reads vote on every URL/email ──
    let linkVerifyApplied = false;
    let linkConsensus = false;
    let linkDisagreement = false;
    if (/https?:\/\/|@[A-Za-z0-9-]+\.|[A-Za-z0-9-]\.[A-Za-z]{2,}\/\S/i.test(text)) {
      const [astraLinks, geminiLinks] = await Promise.all([
        readLinksWithAstra(LOVABLE_API_KEY, dataUrl),
        readLinksWithGemini(LOVABLE_API_KEY, dataUrl),
      ]);
      const vote = applyLinkVotes(text, astraLinks, geminiLinks);
      linkConsensus = vote.linkConsensus;
      linkDisagreement = vote.linkDisagreement;
      const voted = removeOrphanLinkTails(vote.voted);
      if (voted !== text) {
        text = voted;
        linkVerifyApplied = true;
        correctionsApplied = true;
      }
    }

    // ── Pass 2: Ultra Verify (only when ambiguity/cutoff risk is detected) ──
    const needsUltraVerify =
      (handwritingMode || normalizedSpeed === 'precision') &&
      text.length > 0 &&
      (hasHandwritingAmbiguity(text) ||
        hasDigitAmbiguity(text) ||
        hasPotentialCutoff(text) ||
        hasPotentialLeadingCutoff(text));

    // A standalone address has already had two dedicated reads. Prose
    // verifiers must not change it or run out the client's time budget.
    if (needsUltraVerify && !extractLinkTokens(text).includes(text.trim())) {
      hadUltraVerify = true;
      const textLines = text.split("\n").map((line) => line.trim());
      const visibleLineCount = textLines.filter(Boolean).length;

      console.log("Ultra Verify triggered – deep literal verification");

      const verifySystem = `You are a literal handwriting verifier.
Return STRICT JSON only:
{"line_endings": ["...", "..."]}
Rules:
- Read only from image pixels. Ignore sentence meaning.
- For each visible text line (top to bottom), return exact LAST visible token.
- If token is cut/partial, return only visible letters/digits.
- Transcribe a character when any stroke evidence exists (about 20-30% is enough).
- Never grammar-correct, dictionary-correct, or auto-complete.
- Example: keep \"hastenew\" as \"hastenew\" (never change to \"hastened\").
- Focus on confusions: w/u, m/n, rn/m, d/cl, 1/l/I, 0/o, 5/s, 8/B, 2/Z.
- No markdown, no comments, no extra keys.`;

      const verifyStartSystem = `You are a literal handwriting verifier.
Return STRICT JSON only:
{"line_starts": ["...", "..."]}
Rules:
- Read only from image pixels. Ignore sentence meaning.
- For each visible text line (top to bottom), return exact FIRST visible token.
- If token is cut/partial, return only visible letters/digits.
- Capture faint leading letters if any stroke evidence is visible.
- Never grammar-correct, dictionary-correct, or auto-complete.
- No markdown, no comments, no extra keys.`;

      const fullLineVerifySystem = `You are a strict literal OCR verifier.
Return STRICT JSON only:
{"lines": ["...", "..."]}
Rules:
- Read only from image pixels. Ignore language semantics.
- Return each visible line exactly (top to bottom).
- Re-check both first and last visible characters of every word.
- Keep clipped/partial words exactly as seen; do not complete hidden letters.
- If a leading character is partially visible (example: \"it\" where \"i\" is faint), keep that visible character.
- Never grammar-correct or dictionary-correct.
- Keep digits/symbols exactly as visible.
- No markdown, no comments, no extra keys.`;

      const verifyContent = [
        {
          type: "text",
          text: `Read the image only. There are ${visibleLineCount} visible lines. Return exact last visible token for each line in order.`,
        },
        { type: "image_url", image_url: { url: dataUrl } },
      ];

      const verifyStartContent = [
        {
          type: "text",
          text: `Read the image only. There are ${visibleLineCount} visible lines. Return exact first visible token for each line in order. Include faint first letters if any stroke is visible.`,
        },
        { type: "image_url", image_url: { url: dataUrl } },
      ];

      const fullLineVerifyContent = [
        {
          type: "text",
          text: `Read the image only. There are ${visibleLineCount} visible lines. Return all lines exactly in reading order.`,
        },
        { type: "image_url", image_url: { url: dataUrl } },
      ];

      const lineEndingMaxTokens = Math.max(320, Math.min(900, visibleLineCount * 24));
      const lineStartMaxTokens = Math.max(320, Math.min(900, visibleLineCount * 24));
      const fullLineMaxTokens = Math.max(700, Math.min(1800, visibleLineCount * 90));

      const runLineEndingVerify = async (model: string): Promise<string[]> => {
        const resp = await callAI(LOVABLE_API_KEY, model, verifySystem, verifyContent, lineEndingMaxTokens);
        if (!resp.ok) return [];
        const verifyData = await resp.json();
        const raw = verifyData?.choices?.[0]?.message?.content ?? "";
        return extractLineEndings(raw);
      };

      const runLineStartVerify = async (model: string): Promise<string[]> => {
        const resp = await callAI(LOVABLE_API_KEY, model, verifyStartSystem, verifyStartContent, lineStartMaxTokens);
        if (!resp.ok) return [];
        const verifyData = await resp.json();
        const raw = verifyData?.choices?.[0]?.message?.content ?? "";
        return extractLineStarts(raw);
      };

      const runFullLineVerify = async (model: string): Promise<string[]> => {
        const resp = await callAI(LOVABLE_API_KEY, model, fullLineVerifySystem, fullLineVerifyContent, fullLineMaxTokens);
        if (!resp.ok) return [];
        const verifyData = await resp.json();
        const raw = verifyData?.choices?.[0]?.message?.content ?? "";
        return extractVerifiedLines(raw, textLines.length);
      };

      try {
        const shouldRunFullLineVerify =
          hasPotentialCutoff(text) ||
          hasPotentialLeadingCutoff(text) ||
          hasDigitAmbiguity(text) ||
          hasHandwritingAmbiguity(text);

        const shouldRunStartTokenVerify =
          hasPotentialLeadingCutoff(text) ||
          hasHandwritingAmbiguity(text) ||
          hasDigitAmbiguity(text);

        const [endingsFlash, startsFlash, linesFlash] = await Promise.all([
          runLineEndingVerify(FAST_MODEL),
          shouldRunStartTokenVerify ? runLineStartVerify(FAST_MODEL) : Promise.resolve<string[]>([]),
          shouldRunFullLineVerify ? runFullLineVerify(FAST_MODEL) : Promise.resolve<string[]>([]),
        ]);

        let corrected = applyIfLinksPreserved(text, applyLineEndingCorrections(text, endingsFlash));

        if (shouldRunStartTokenVerify && startsFlash.length > 0) {
          corrected = applyIfLinksPreserved(corrected, applyLineStartCorrections(corrected, startsFlash));
        }

        if (shouldRunFullLineVerify && linesFlash.length > 0) {
          corrected = applyIfLinksPreserved(corrected, applyFullLineCorrections(corrected, linesFlash));
        }

        // Only escalate to the deep verifier when handwriting remains risky after fast checks.
        const flashMadeCorrections = corrected !== text;
        const allowDeepVerify = handwritingMode && normalizedSpeed === 'precision';

        const needsProLineEnding = allowDeepVerify && flashMadeCorrections && (hasHandwritingAmbiguity(corrected) || hasDigitAmbiguity(corrected));
        const needsProLineStart =
          allowDeepVerify &&
          flashMadeCorrections &&
          shouldRunStartTokenVerify &&
          (hasPotentialLeadingCutoff(corrected) || hasHandwritingAmbiguity(corrected) || hasDigitAmbiguity(corrected));
        const needsProFullLine =
          allowDeepVerify &&
          flashMadeCorrections &&
          shouldRunFullLineVerify &&
          (hasPotentialCutoff(corrected) ||
            hasPotentialLeadingCutoff(corrected) ||
            hasHandwritingAmbiguity(corrected) ||
            hasDigitAmbiguity(corrected));

        if (needsProLineEnding || needsProLineStart || needsProFullLine) {
          const [endingsPro, startsPro, linesPro] = await Promise.all([
            needsProLineEnding ? runLineEndingVerify(DEEP_VERIFY_MODEL) : Promise.resolve<string[]>([]),
            needsProLineStart ? runLineStartVerify(DEEP_VERIFY_MODEL) : Promise.resolve<string[]>([]),
            needsProFullLine ? runFullLineVerify(DEEP_VERIFY_MODEL) : Promise.resolve<string[]>([]),
          ]);

          if (endingsPro.length > 0) corrected = applyIfLinksPreserved(corrected, applyLineEndingCorrections(corrected, endingsPro));
          if (startsPro.length > 0) corrected = applyIfLinksPreserved(corrected, applyLineStartCorrections(corrected, startsPro));
          if (linesPro.length > 0) corrected = applyIfLinksPreserved(corrected, applyFullLineCorrections(corrected, linesPro));
        }

        // Final safety net: never accept a verification result that drops links or content.
        if (!sameLinkTokens(text, corrected) || corrected.trim().length < text.trim().length * 0.95) {
          corrected = text;
        }

        if (corrected !== text) {
          console.log("Ultra Verify completed – corrected literal text");
          text = corrected;
          correctionsApplied = true;
        } else {
          console.log("Ultra Verify completed – no literal corrections needed");
        }
      } catch (verifyErr) {
        console.warn("Ultra Verify error, using original extraction:", verifyErr);
      }
    }

    correctionsApplied = correctionsApplied || (rawText.length > 0 && rawText !== text);

    return new Response(
      JSON.stringify({
        text,
        rawText,
        verifiedText: text,
        hadUltraVerify,
        visibilityGuardApplied,
        linkVerifyApplied,
        linkConsensus,
        linkDisagreement,
        correctionsApplied,
        fileName,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    console.error("ocr function error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
