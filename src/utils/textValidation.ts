// Enhanced text validation with better character recognition fixes
export const validateExtractedText = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  // Apply context-aware character fixes first
  let cleanedText = applyContextualFixes(text);

  // Then apply general cleaning
  cleanedText = cleanedText
    // Remove lines that are just symbols or artifacts
    .replace(/^[^\w\s.,!?;:()\-'"]+$/gm, '')
    // Remove single character noise lines
    .replace(/^\s*[^\w\s\n.,!?]\s*$/gm, '')
    // Clean up spacing
    .replace(/[ \t]{2,}/g, ' ');

  // Split into lines for intelligent filtering
  const lines = cleanedText.split('\n').map(line => line.trim());
  
  const filteredLines = lines.filter(line => {
    // Keep empty lines for structure
    if (line.length === 0) return true;
    
    // Remove very short lines with only symbols
    if (line.length <= 2 && !/^[a-zA-Z0-9.,!?\-()'"]+$/.test(line)) {
      return false;
    }
    
    // Remove lines that are mostly special characters (but keep math/code)
    const alphanumericCount = (line.match(/[a-zA-Z0-9]/g) || []).length;
    const totalCount = line.length;
    const alphanumericRatio = alphanumericCount / totalCount;
    
    if (alphanumericRatio < 0.3 && totalCount > 2) {
      // But keep if it looks like mathematical expressions
      if (!/[+\-*/=<>{}[\]()]/g.test(line)) {
        return false;
      }
    }
    
    // Remove lines with repeated characters (likely artifacts)
    if (/^(.)\1{3,}$/.test(line)) return false;
    
    // Remove lines that are just random symbols
    if (/^[^\w\s]{2,}$/.test(line) && !/[.,!?;:()\-'"]/.test(line)) {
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

// Context-aware character fixes
const applyContextualFixes = (text: string): string => {
  console.log('Applying contextual character fixes...');
  
  return text
    // Fix common word patterns first
    .replace(/\bT0\b/g, 'to')
    .replace(/\bt0\b/g, 'to')
    .replace(/\bTh3\b/g, 'The')
    .replace(/\bth3\b/g, 'the')
    .replace(/\bF0r\b/g, 'For')
    .replace(/\bf0r\b/g, 'for')
    .replace(/\bAnd\b/g, 'and')
    .replace(/\b0f\b/g, 'of')
    .replace(/\bOf\b/g, 'of')
    .replace(/\b1n\b/g, 'in')
    .replace(/\bIn\b/g, 'in')
    .replace(/\b1s\b/g, 'is')
    .replace(/\bIs\b/g, 'is')
    .replace(/\b1t\b/g, 'it')
    .replace(/\bIt\b/g, 'it')
    
    // Fix letter-digit confusion in word contexts
    .replace(/\b([A-Za-z]+)6([A-Za-z]+)\b/g, '$1G$2')  // G as 6 in words
    .replace(/\b([A-Za-z]+)5([A-Za-z]+)\b/g, '$1S$2')  // S as 5 in words
    .replace(/\b([A-Za-z]+)0([A-Za-z]+)\b/g, '$1O$2')  // O as 0 in words
    .replace(/\b([A-Za-z]+)1([A-Za-z]+)\b/g, '$1l$2')  // l as 1 in words
    .replace(/\b([A-Za-z]+)8([A-Za-z]+)\b/g, '$1B$2')  // B as 8 in words
    .replace(/\b([A-Za-z]+)2([A-Za-z]+)\b/g, '$1Z$2')  // Z as 2 in words
    
    // Fix at word boundaries - starting with digit but should be letter
    .replace(/\b6([a-z]{2,})\b/g, 'G$1')   // 6 at start -> G
    .replace(/\b5([a-z]{2,})\b/g, 'S$1')   // 5 at start -> S
    .replace(/\b0([a-z]{2,})\b/g, 'O$1')   // 0 at start -> O
    .replace(/\b1([a-z]{2,})\b/g, 'l$1')   // 1 at start -> l
    .replace(/\b8([a-z]{2,})\b/g, 'B$1')   // 8 at start -> B
    .replace(/\b2([a-z]{2,})\b/g, 'Z$1')   // 2 at start -> Z
    
    // Fix at word boundaries - ending with digit but should be letter
    .replace(/\b([a-z]{2,})6\b/g, '$1G')   // 6 at end -> G
    .replace(/\b([a-z]{2,})5\b/g, '$1S')   // 5 at end -> S
    .replace(/\b([a-z]{2,})0\b/g, '$1O')   // 0 at end -> O
    .replace(/\b([a-z]{2,})1\b/g, '$1l')   // 1 at end -> l
    .replace(/\b([a-z]{2,})8\b/g, '$1B')   // 8 at end -> B
    .replace(/\b([a-z]{2,})2\b/g, '$1Z')   // 2 at end -> Z
    
    // Clean up multiple spaces
    .replace(/\s+/g, ' ');
};

// Advanced word-level validation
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
    
    // Keep words with at least 40% alphanumeric content (stricter)
    return alphanumericRatio >= 0.4;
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
  
  // Calculate confidence based on text consistency and cleanliness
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
