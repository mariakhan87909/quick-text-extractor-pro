import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const FAST_MODEL = "google/gemini-3-flash-preview";
const PRECISION_MODEL = "google/gemini-2.5-pro";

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
    if (!isSafeLineReplacement(currentLine, candidateLine)) continue;

    updated[lineIndex] = candidateLine;
  }

  return updated.join("\n");
};

const callAI = async (
  apiKey: string,
  model: string,
  systemPrompt: string,
  userContent: any[],
  maxTokens: number
) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 55000);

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

const extractContentText = (payload: any): string => {
  const content = payload?.choices?.[0]?.message?.content;

  if (typeof content === "string") return content.trim();

  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .filter(Boolean)
      .join("\n")
      .trim();
  }

  return "";
};

const createGatewayErrorResponse = async (response: Response): Promise<Response | null> => {
  if (response.ok) return null;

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
};

const normalizeDenseLine = (value: string): string => value.toLowerCase().replace(/\s+/g, " ").trim();

const getNonEmptyLines = (value: string): string[] =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const mergeDenseTextChunks = (chunks: string[]): string => {
  const parsedChunks = chunks.map(getNonEmptyLines).filter((lines) => lines.length > 0);
  if (parsedChunks.length === 0) return "";

  const merged = [...parsedChunks[0]];

  for (let i = 1; i < parsedChunks.length; i++) {
    const lines = parsedChunks[i];
    let overlap = 0;
    const maxOverlap = Math.min(10, merged.length, lines.length);

    for (let size = maxOverlap; size >= 1; size--) {
      const tail = merged.slice(-size).map(normalizeDenseLine);
      const head = lines.slice(0, size).map(normalizeDenseLine);

      if (tail.every((line, index) => line && line === head[index])) {
        overlap = size;
        break;
      }
    }

    for (const line of lines.slice(overlap)) {
      if (normalizeDenseLine(line)) {
        merged.push(line);
      }
    }
  }

  return merged.join("\n").trim();
};

const mergeDenseOverviewText = (overviewText: string, denseText: string): string => {
  const overviewLines = getNonEmptyLines(overviewText);
  const denseLines = getNonEmptyLines(denseText);

  if (denseLines.length === 0) return overviewLines.join("\n").trim();
  if (overviewLines.length === 0) return denseLines.join("\n").trim();

  const denseSet = new Set(denseLines.map(normalizeDenseLine).filter(Boolean));
  const prefixed: string[] = [];
  const suffixed: string[] = [];
  let matchedDenseLine = false;

  for (const line of overviewLines) {
    const normalized = normalizeDenseLine(line);
    if (!normalized) continue;

    if (denseSet.has(normalized)) {
      matchedDenseLine = true;
      continue;
    }

    if (!matchedDenseLine) {
      prefixed.push(line);
    } else {
      suffixed.push(line);
    }
  }

  return [...prefixed, ...denseLines, ...suffixed].join("\n").trim();
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      imageBase64,
      segmentBase64List = [],
      fileName,
      preserveFormatting = true,
      handwritingMode = false,
      formattedMode = false,
      denseTextMode = false,
    } = await req.json();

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

    const normalizedSegmentBase64List = Array.isArray(segmentBase64List)
      ? segmentBase64List
          .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
          .map((value) => (value.startsWith("data:") ? value : `data:image/png;base64,${value}`))
      : [];

    // ── Concise strict rules ──
    const accuracyBlock = `
STRICT OCR RULES (highest priority):
- Output only visible characters.
- For partial letters/digits, transcribe the character if even a small stroke is visible (about 20-30% shape evidence).
- Never complete hidden parts of a cut word.
- Never substitute similar characters (w/u, m/n, rn/m, d/cl, 1/l/I, 0/o, 5/s).
- Never grammar-correct or dictionary-correct any token.
- Preserve emojis, bullets, currency marks, math symbols, slashes, brackets, hashtags, and punctuation exactly as visible.
- Never ignore UI text, spreadsheet headers, column letters, row numbers, or repeated-looking rows.
- Re-check both FIRST and LAST characters of each word before final output.
- Do not add/remove/correct any character, space, or line break.
- Return only extracted text.`;

    const systemPrompt = denseTextMode
      ? `You are an OCR engine for dense digital screenshots, spreadsheets, and document captures.
${accuracyBlock}

DENSE DOCUMENT RULES:
- Extract every visible row, cell, URL, email, number, heading, menu item, toolbar label, emoji, and symbol.
- Never skip text because rows look repetitive or similar.
- Preserve top-to-bottom reading order exactly.
- For each horizontal band, keep left-to-right reading order.
- Keep one visible row per line whenever possible.
- Do not summarize, deduplicate, merge, or rewrite rows.
- Keep clipped fragments exactly as visible; do not guess hidden letters.
- Prefer maximum recall over formatting prettiness.

Output ONLY extracted text.`
      : handwritingMode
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
- Preserve exact spacing and line breaks.

Output ONLY extracted text.`
      : `You are a precise OCR engine.
${accuracyBlock}

Output ONLY extracted text.`;

    const userPrompt = denseTextMode
      ? `Extract every visible character from this screenshot, including tiny URLs, digits, punctuation, emojis, spreadsheet headers, menu text, column letters, and row numbers. Do not skip repeated-looking rows. Output only the extracted text.`
      : `Extract text exactly from this image. Focus on confusing handwritten endings (especially w vs u). Do a final verification pass on each word ending. Output only the extracted text.`;

    const userContent = [
      { type: "text", text: userPrompt },
      { type: "image_url", image_url: { url: dataUrl } },
    ];

    // ── Pass 1: Primary extraction ──
    let rawText = "";

    if (denseTextMode) {
      const denseSources = normalizedSegmentBase64List.length > 0 ? normalizedSegmentBase64List : [dataUrl];
      const denseMaxTokens = denseSources.length > 1 ? 3600 : 4200;
      const overviewPromise = callAI(
        LOVABLE_API_KEY,
        FAST_MODEL,
        systemPrompt,
        userContent,
        2200
      ).catch((error) => {
        console.warn("Dense overview OCR pass failed before response:", error);
        return null;
      });
      const denseResponses = await Promise.all(
        denseSources.map((source, index) => {
          const denseUserContent = [
            {
              type: "text",
              text: `${userPrompt}${denseSources.length > 1 ? ` This is crop ${index + 1} of ${denseSources.length}; return only the text visible in this crop, in exact reading order.` : ""}`,
            },
            { type: "image_url", image_url: { url: source } },
          ];

          return callAI(
            LOVABLE_API_KEY,
            PRECISION_MODEL,
            systemPrompt,
            denseUserContent,
            denseMaxTokens
          );
        })
      );

      const denseOutputs: string[] = [];

      for (const denseResponse of denseResponses) {
        const denseErrorResponse = await createGatewayErrorResponse(denseResponse);
        if (denseErrorResponse) return denseErrorResponse;

        const denseData = await denseResponse.json();
        const denseText = extractContentText(denseData);
        if (denseText) denseOutputs.push(denseText);
      }

      const overviewResponse = await overviewPromise;
      let overviewText = "";

      if (overviewResponse?.ok) {
        const overviewData = await overviewResponse.json();
        overviewText = extractContentText(overviewData);
      } else if (overviewResponse) {
        console.warn("Dense overview OCR pass failed:", overviewResponse.status);
      }

      rawText = mergeDenseOverviewText(overviewText, mergeDenseTextChunks(denseOutputs));

      if (!rawText && normalizedSegmentBase64List.length > 0) {
        const fallbackResponse = await callAI(
          LOVABLE_API_KEY,
          PRECISION_MODEL,
          systemPrompt,
          userContent,
          4200
        );

        const fallbackErrorResponse = await createGatewayErrorResponse(fallbackResponse);
        if (fallbackErrorResponse) return fallbackErrorResponse;

        const fallbackData = await fallbackResponse.json();
        rawText = extractContentText(fallbackData);
      }
    } else {
      const response = await callAI(LOVABLE_API_KEY, FAST_MODEL, systemPrompt, userContent, 1800);
      const gatewayErrorResponse = await createGatewayErrorResponse(response);
      if (gatewayErrorResponse) return gatewayErrorResponse;

      const data = await response.json();
      rawText = extractContentText(data);
    }

    let text = rawText;
    let hadUltraVerify = false;
    let correctionsApplied = false;

    // ── Pass 2: Ultra Verify (only when ambiguity/cutoff risk is detected) ──
    const needsUltraVerify =
      handwritingMode &&
      text.length > 0 &&
      (hasHandwritingAmbiguity(text) ||
        hasDigitAmbiguity(text) ||
        hasPotentialCutoff(text) ||
        hasPotentialLeadingCutoff(text));

    if (needsUltraVerify) {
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

        let corrected = applyLineEndingCorrections(text, endingsFlash);

        if (shouldRunStartTokenVerify && startsFlash.length > 0) {
          corrected = applyLineStartCorrections(corrected, startsFlash);
        }

        if (shouldRunFullLineVerify && linesFlash.length > 0) {
          corrected = applyFullLineCorrections(corrected, linesFlash);
        }

        // Only escalate to Pro if Flash verify actually made corrections
        const flashMadeCorrections = corrected !== text;

        const needsProLineEnding = flashMadeCorrections && (hasHandwritingAmbiguity(corrected) || hasDigitAmbiguity(corrected));
        const needsProLineStart =
          flashMadeCorrections &&
          shouldRunStartTokenVerify &&
          (hasPotentialLeadingCutoff(corrected) || hasHandwritingAmbiguity(corrected) || hasDigitAmbiguity(corrected));
        const needsProFullLine =
          flashMadeCorrections &&
          shouldRunFullLineVerify &&
          (hasPotentialCutoff(corrected) ||
            hasPotentialLeadingCutoff(corrected) ||
            hasHandwritingAmbiguity(corrected) ||
            hasDigitAmbiguity(corrected));

        if (needsProLineEnding || needsProLineStart || needsProFullLine) {
          const [endingsPro, startsPro, linesPro] = await Promise.all([
            needsProLineEnding ? runLineEndingVerify(PRECISION_MODEL) : Promise.resolve<string[]>([]),
            needsProLineStart ? runLineStartVerify(PRECISION_MODEL) : Promise.resolve<string[]>([]),
            needsProFullLine ? runFullLineVerify(PRECISION_MODEL) : Promise.resolve<string[]>([]),
          ]);

          if (endingsPro.length > 0) corrected = applyLineEndingCorrections(corrected, endingsPro);
          if (startsPro.length > 0) corrected = applyLineStartCorrections(corrected, startsPro);
          if (linesPro.length > 0) corrected = applyFullLineCorrections(corrected, linesPro);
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
