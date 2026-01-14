export type ClipboardNormalizeOptions = {
  /**
   * When true, the OCR output likely contains hard line-wraps from the image.
   * We convert single newlines inside a paragraph into spaces (keeps blank lines as paragraph breaks).
   */
  preserveFormatting?: boolean;
};

const RTL_REGEX = /[\p{Script=Arabic}\p{Script=Hebrew}]/u;

function isLikelyHardWrappedParagraphs(text: string): boolean {
  const lines = text.split("\n");
  const nonEmpty = lines.filter((l) => l.trim().length > 0);
  if (nonEmpty.length < 6) return false;

  const blankLines = lines.length - nonEmpty.length;
  if (blankLines > 2) return false;

  const lengths = nonEmpty.map((l) => l.length).sort((a, b) => a - b);
  const median = lengths[Math.floor(lengths.length / 2)] ?? 0;

  // Many short lines + very few empty lines usually means the OCR preserved visual line wraps.
  const shortLineRatio = nonEmpty.filter((l) => l.length <= 60).length / nonEmpty.length;
  return median <= 70 && shortLineRatio >= 0.6;
}

/**
 * Normalize extracted OCR text so pasting into apps like WhatsApp doesn't add odd gaps/spaces.
 * Keeps the text content the same; only normalizes whitespace/control characters.
 */
export function normalizeTextForClipboard(raw: string, opts: ClipboardNormalizeOptions = {}): string {
  if (!raw) return "";

  let text = raw
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2028\u2029\u0085]/g, "\n")
    // normalize uncommon spaces to normal spaces
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, " ")
    // remove zero-width characters that can create strange gaps when pasting
    .replace(/[\u200B-\u200D\uFEFF]/g, "");

  // Trim trailing whitespace per line (this commonly causes "empty" lines on paste)
  text = text
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n");

  const looksRTL = RTL_REGEX.test(text);

  // When preserveFormatting is OFF (default), convert hard-wrapped lines into proper paragraphs
  // by joining single newlines into spaces, keeping double newlines as paragraph breaks
  if (!opts.preserveFormatting) {
    // Split by double newlines (paragraph breaks), then join single newlines within each paragraph
    text = text
      .split(/\n{2,}/)
      .map((p) => p.replace(/\n+/g, " ").replace(/[ \t]{2,}/g, " ").trim())
      .filter((p) => p.length > 0)
      .join("\n");
  }

  // Help apps keep RTL direction stable after paste.
  if (looksRTL) {
    text = `\u202B${text}\u202C`;
  }

  return text.trimEnd();
}
