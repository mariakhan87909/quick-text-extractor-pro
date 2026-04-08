// Enhanced text validation with better character recognition
export const validateExtractedText = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  // Apply enhanced contextual fixes
  let cleanedText = applyEnhancedContextualFixes(text);

  // Apply general cleaning
  cleanedText = cleanedText
    // Remove lines that are just symbols or artifacts
    .replace(/^[^\w\s.,!?;:()\-'"]+$/gm, '')
    // Remove single character noise lines (but keep meaningful punctuation)
    .replace(/^\s*[^\w\s\n.,!?;:()\-'"]\s*$/gm, '')
    // Clean up spacing
    .replace(/[ \t]{2,}/g, ' ');

  // Split into lines for intelligent filtering
  const lines = cleanedText.split('\n').map(line => line.trim());
  
  const filteredLines = lines.filter(line => {
    // Keep empty lines for structure
    if (line.length === 0) return true;
    
    // Remove very short lines with only symbols (but keep single letters/numbers)
    if (line.length <= 2 && !/^[a-zA-Z0-9.,!?\-()'"]+$/.test(line)) {
      return false;
    }
    
    // Keep lines with reasonable alphanumeric content
    const alphanumericCount = (line.match(/[a-zA-Z0-9]/g) || []).length;
    const totalCount = line.length;
    const alphanumericRatio = alphanumericCount / totalCount;
    
    // More lenient ratio for short lines
    const minRatio = line.length <= 5 ? 0.2 : 0.3;
    
    if (alphanumericRatio < minRatio && totalCount > 2) {
      // But keep if it looks like meaningful content
      if (!/[+\-*/=<>{}[\]().,!?;:]/.test(line)) {
        return false;
      }
    }
    
    // Remove lines with repeated characters (likely artifacts)
    if (/^(.)\1{3,}$/.test(line)) return false;
    
    // Remove lines that are just random symbols
    if (/^[^\w\s]{3,}$/.test(line) && !/[.,!?;:()\-'"]/.test(line)) {
      return false;
    }
    
    return true;
  });

  // Rejoin and final cleanup
  const result = filteredLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n') // Max 2 consecutive newlines
    .replace(/^\n+/, '') // Remove leading newlines
    .replace(/\n+$/, '') // Remove trailing newlines
    .trim();

  return result;
};

// Enhanced contextual character fixes
const joinWrappedUrls = (text: string): string => {
  // Repeatedly join URL lines that got wrapped/split across multiple lines
  let result = text;
  let prev = '';
  while (prev !== result) {
    prev = result;
    // Match a line ending with a URL fragment, followed by a continuation
    // that looks like part of the same URL (starts with path/query/underscore chars, no spaces)
    result = result.replace(
      /(https?:\/\/[^\s]+)\n\s*([^\s]*[\/\-_.?&#=%+][^\s]*)(?=\s|\n|$)/g,
      '$1$2'
    );
  }
  return result;
};

// Remove consecutive duplicate URLs/emails that OCR sometimes produces
const deduplicateInlineRepeats = (text: string): string => {
  let result = text;
  // Deduplicate URLs: if a URL is immediately followed by itself (concatenated)
  // e.g. https://example.com/pathhttps://example.com/path → https://example.com/path
  result = result.replace(
    /(https?:\/\/[^\s]+?)(?=https?:\/\/)\1/g,
    '$1'
  );
  // Also handle: https://x.comhttps://x.com where second starts right after first
  result = result.replace(
    /(https?:\/\/\S+?)(https?:\/\/)/g,
    (match, first, secondStart) => {
      // Check if the rest after secondStart duplicates first
      const rest = match.slice(first.length);
      if (rest === first || first.endsWith(rest.replace(/https?:\/\//, ''))) {
        return first;
      }
      // Check if it's the same URL repeated
      if (match === first + first) return first;
      return match;
    }
  );
  // Deduplicate emails: user@domain.comuser@domain.com → user@domain.com
  result = result.replace(
    /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\1/g,
    '$1'
  );
  return result;
};

const applyEnhancedContextualFixes = (text: string): string => {
  // Minimal fixes only - do NOT replace digits with letters or vice versa
  // to preserve original text exactly as extracted
  let result = text
    // Only collapse horizontal whitespace (spaces/tabs), NOT newlines
    .replace(/[^\S\n]+/g, ' ');

  // Join URLs that wrap across lines
  result = joinWrappedUrls(result);

  // Remove duplicate URLs/emails from OCR artifacts
  result = deduplicateInlineRepeats(result);

  return result.trim();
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
