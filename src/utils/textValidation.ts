type ValidationOptions = {
  preserveLayout?: boolean;
};

// Keep OCR output lossless by default so dots, emojis, bullets and symbol-only lines are preserved.
export const validateExtractedText = (text: string, options: ValidationOptions = {}): string => {
  if (!text || text.length === 0) {
    return '';
  }

  const { preserveLayout = false } = options;

  const cleanedText = applyEnhancedContextualFixes(text, { preserveLayout })
    .replace(/\u0000/g, '')
    .replace(/\n{5,}/g, '\n\n\n\n');

  if (preserveLayout) {
    return cleanedText.trimEnd();
  }

  return cleanedText
    .replace(/[ \t]{2,}/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, '').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

// Enhanced contextual character fixes
const joinWrappedUrls = (text: string): string => {
  // Repeatedly join URL lines that got wrapped/split across multiple lines.
  // A plain continuation such as "sharing" is safe only when the previous
  // URL ends with a query/path delimiter (for example "?usp=" + "sharing").
  let result = text;
  let prev = '';
  while (prev !== result) {
    prev = result;
    result = result.replace(
      /(https?:\/\/\S+)\n[ \t]*(\S+)/g,
      (match, url: string, continuation: string) => {
        if (/^(?:https?:\/\/|www\.|(?:[a-z0-9-]+\.)+[a-z]{2,}\/|[\w.+-]+@)/i.test(continuation)) return match;
        if (/^\d+[.)]/.test(continuation) || /^[-*•]/.test(continuation)) return match;
        if (!/^[A-Za-z0-9\-._~:/?#\[\]@!$&()*+,;=%]+$/.test(continuation)) return match;

        const hasUrlSyntax = /^[/?#&=.%_~]/.test(continuation) || /[/.?#&=%_~]/.test(continuation);
        const previousExpectsValue = /[/?#&=.%_~-]$/.test(url);
        return hasUrlSyntax || previousExpectsValue ? url + continuation : match;
      }
    );
  }
  return result;
};

// Remove consecutive duplicate URLs/emails that OCR sometimes produces
const deduplicateInlineRepeats = (text: string): string => {
  return text.replace(/\S+/g, (token) => {
    // Check for duplicate URL: url1url2 where url2 starts with http
    const httpSplit = token.match(/^(https?:\/\/.+?)(https?:\/\/.+)$/);
    if (httpSplit) {
      const [, first, second] = httpSplit;
      if (second === first) return first;
      if (second.startsWith(first)) return second;
      // The second URL is the complete one (first was a truncated prefix)
      return second;
    }
    // Check for duplicate email: email@x.comemail@x.com
    const emailMatch = token.match(/^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\1$/);
    if (emailMatch) return emailMatch[1];
    return token;
  });
};

// If a single line contains 2+ URLs (table-like: "label URL  label URL  label URL"),
// break after each URL so every row stays on its own line.
const splitMultiUrlRows = (text: string): string => {
  return text
    .split('\n')
    .map((line) => {
      const urlMatches = line.match(/https?:\/\/\S+/g);
      if (!urlMatches || urlMatches.length < 2) return line;
      return line.replace(/(https?:\/\/\S+?)([*,;:)\]]*)([ \t]+)(?=\S)/g, '$1\n');
    })
    .join('\n');
};

const applyEnhancedContextualFixes = (text: string, options: ValidationOptions = {}): string => {
  const { preserveLayout = false } = options;

  // Minimal fixes only - do NOT replace digits with letters or vice versa
  // to preserve original text exactly as extracted
  let result = text
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    // Split URLs glued to a following markdown bullet "*" back onto a new line
    .replace(/(https?:\/\/[^\s*]+)\*(\s)/g, '$1\n*$2')
    // Strip stray trailing punctuation that OCR glued onto URLs
    .replace(/(https?:\/\/[^\s]*?)([*,;:)\]]+)(?=\s|$)/g, '$1')
    .split('\n')
    .map((line) => line.replace(/[ \t]{12,}/g, '    ').replace(/[ \t]+$/g, ''))
    .join('\n');

  // Detect table-style rows where OCR emitted "label URL  label URL ..." on one line
  // and break each row onto its own line so the output matches the source layout.
  result = splitMultiUrlRows(result);

  // Joining a URL split by visual wrapping preserves content while making the
  // complete address clickable. It must run in both layout modes.
  result = joinWrappedUrls(result);

  if (!preserveLayout) {
    // Only collapse spaces when smart formatting is intentionally enabled.
    result = result.replace(/[^\S\n]+/g, ' ');
  }

  // Remove duplicate URL/email OCR artifacts only in Smart Formatting.
  // Lossless mode must never delete repeated visible text, dots, symbols, or partial tokens.
  if (!preserveLayout) {
    result = deduplicateInlineRepeats(result);
  }

  return preserveLayout ? result : result.trim();
};

// Enhanced word-level validation
export const validateWords = (words: string[]): string[] => {
  return words.filter(word => {
    const trimmed = word.trim();
    
    // Keep empty strings for spacing
    if (trimmed.length === 0) return true;
    
    // Remove single character noise (except meaningful ones)
    if (trimmed.length === 1 && !/[a-zA-Z0-9.,!?]/.test(trimmed)) return false;
    
    // Remove words that are mostly special characters
    const alphanumericCount = (trimmed.match(/[a-zA-Z0-9]/g) || []).length;
    const alphanumericRatio = alphanumericCount / trimmed.length;
    
    // Keep words with at least 30% alphanumeric content
    return alphanumericRatio >= 0.3;
  });
};

// Enhanced text structure analysis
export const analyzeTextStructure = (text: string): {
  hasColumns: boolean;
  hasHeaders: boolean;
  hasNumbers: boolean;
  confidence: number;
} => {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  const hasColumns = lines.some(line => line.includes('\t') || /\s{4,}/.test(line));
  const hasHeaders = lines.some(line => line.toUpperCase() === line && line.length > 3);
  const hasNumbers = lines.some(line => /\b\d+\b/.test(line));
  
  // Calculate confidence based on text consistency and quality
  const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / (lines.length || 1);
  const lengthVariance = lines.reduce((sum, line) => sum + Math.pow(line.length - avgLineLength, 2), 0) / (lines.length || 1);
  
  // Factor in content quality
  const totalChars = text.length;
  const alphanumericChars = (text.match(/[a-zA-Z0-9]/g) || []).length;
  const contentQuality = totalChars > 0 ? (alphanumericChars / totalChars) * 100 : 0;
  
  const structureScore = Math.max(0, 100 - (lengthVariance / Math.max(avgLineLength, 1)) * 10);
  const confidence = Math.min(100, (structureScore * 0.6) + (contentQuality * 0.4));
  
  return {
    hasColumns,
    hasHeaders,
    hasNumbers,
    confidence: Math.max(0, confidence)
  };
};
