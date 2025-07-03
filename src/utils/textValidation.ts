// Enhanced text validation for comprehensive text extraction
export const validateExtractedText = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  console.log('Validating extracted text...');

  // Apply comprehensive context-aware fixes
  let cleanedText = applyComprehensiveContextualFixes(text);

  // Enhanced cleaning for better results
  cleanedText = cleanedText
    // Remove lines that are just symbols or artifacts
    .replace(/^[^\w\s.,!?;:()\-'"]+$/gm, '')
    // Remove single character noise lines but preserve meaningful single chars
    .replace(/^\s*[^\w\s\n.,!?:()\-'"]\s*$/gm, '')
    // Clean up spacing while preserving structure
    .replace(/[ \t]{2,}/g, ' ');

  // Intelligent line filtering
  const lines = cleanedText.split('\n').map(line => line.trim());
  
  const filteredLines = lines.filter(line => {
    // Keep empty lines for structure
    if (line.length === 0) return true;
    
    // Keep short meaningful words like "To", "Bank", "UBL"
    if (line.length <= 4 && /^[a-zA-Z0-9.,!?\-()'"]+$/.test(line)) {
      return true;
    }
    
    // Remove very short lines with only symbols (but not meaningful short words)
    if (line.length <= 2 && !/^[a-zA-Z0-9.,!?\-()'"]+$/.test(line)) {
      return false;
    }
    
    // Enhanced filtering for mixed content
    const alphanumericCount = (line.match(/[a-zA-Z0-9]/g) || []).length;
    const totalCount = line.length;
    const alphanumericRatio = alphanumericCount / totalCount;
    
    // More lenient for short lines that might be labels
    if (line.length <= 10 && alphanumericRatio >= 0.5) {
      return true;
    }
    
    // Standard filtering for longer lines
    if (alphanumericRatio < 0.3 && totalCount > 3) {
      // Keep if it looks like mathematical expressions or codes
      if (!/[+\-*/=<>{}[\]()0-9]/.test(line)) {
        return false;
      }
    }
    
    // Remove lines with repeated characters (artifacts)
    if (/^(.)\1{3,}$/.test(line)) return false;
    
    // Remove lines that are just random symbols (but keep punctuation)
    if (/^[^\w\s]{2,}$/.test(line) && !/[.,!?;:()\-'"]/.test(line)) {
      return false;
    }
    
    return true;
  });

  // Rejoin and final cleanup
  const result = filteredLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+/, '')
    .replace(/\n+$/, '')
    .trim();

  console.log('Text validation completed, final length:', result.length);
  return result;
};

// Comprehensive context-aware character fixes
const applyComprehensiveContextualFixes = (text: string): string => {
  console.log('Applying comprehensive contextual fixes...');
  
  return text
    // Fix specific banking and document terms first
    .replace(/\b6ank\b/gi, 'Bank')
    .replace(/\bBan6\b/gi, 'Bank')
    .replace(/\b8ank\b/gi, 'Bank')
    .replace(/\bBan8\b/gi, 'Bank')
    .replace(/\b5ank\b/gi, 'Bank')
    .replace(/\bU8L\b/gi, 'UBL')
    .replace(/\bU6L\b/gi, 'UBL')
    .replace(/\bU5L\b/gi, 'UBL')
    .replace(/\bUB1\b/gi, 'UBL')
    .replace(/\bUBl\b/gi, 'UBL')
    
    // Fix common directional and procedural words
    .replace(/\bT0\b/g, 'To')
    .replace(/\bt0\b/g, 'to')
    .replace(/\bF0r\b/g, 'For')
    .replace(/\bf0r\b/g, 'for')
    .replace(/\bFr0m\b/g, 'From')
    .replace(/\bfr0m\b/g, 'from')
    
    // Fix common article and preposition issues
    .replace(/\bTh3\b/g, 'The')
    .replace(/\bth3\b/g, 'the')
    .replace(/\b0f\b/g, 'of')
    .replace(/\bOf\b/g, 'of')
    .replace(/\b1n\b/g, 'in')
    .replace(/\bIn\b/g, 'in')
    .replace(/\b1s\b/g, 'is')
    .replace(/\bIs\b/g, 'is')
    .replace(/\b1t\b/g, 'it')
    .replace(/\bIt\b/g, 'it')
    .replace(/\bAnd\b/g, 'and')
    
    // Fix letter-digit confusion in word contexts (case-sensitive)
    .replace(/\b([A-Z][a-z]*)6([a-z]+)\b/g, '$1G$2')  // Capital first letter + 6 -> G
    .replace(/\b([A-Z][a-z]*)5([a-z]+)\b/g, '$1S$2')  // Capital first letter + 5 -> S
    .replace(/\b([A-Z][a-z]*)0([a-z]+)\b/g, '$1O$2')  // Capital first letter + 0 -> O
    .replace(/\b([A-Z][a-z]*)1([a-z]+)\b/g, '$1l$2')  // Capital first letter + 1 -> l
    .replace(/\b([A-Z][a-z]*)8([a-z]+)\b/g, '$1B$2')  // Capital first letter + 8 -> B
    .replace(/\b([A-Z][a-z]*)2([a-z]+)\b/g, '$1Z$2')  // Capital first letter + 2 -> Z
    
    // Fix for all lowercase words
    .replace(/\b([a-z]+)6([a-z]+)\b/g, '$1g$2')  // lowercase + 6 -> g
    .replace(/\b([a-z]+)5([a-z]+)\b/g, '$1s$2')  // lowercase + 5 -> s
    .replace(/\b([a-z]+)0([a-z]+)\b/g, '$1o$2')  // lowercase + 0 -> o
    .replace(/\b([a-z]+)1([a-z]+)\b/g, '$1l$2')  // lowercase + 1 -> l
    .replace(/\b([a-z]+)8([a-z]+)\b/g, '$1b$2')  // lowercase + 8 -> b
    .replace(/\b([a-z]+)2([a-z]+)\b/g, '$1z$2')  // lowercase + 2 -> z
    
    // Fix at word boundaries - starting with digit
    .replace(/\b6([a-z]{1,})\b/gi, 'G$1')   // 6 at start -> G (case insensitive)
    .replace(/\b5([a-z]{1,})\b/gi, 'S$1')   // 5 at start -> S
    .replace(/\b0([a-z]{1,})\b/gi, 'O$1')   // 0 at start -> O
    .replace(/\b1([a-z]{1,})\b/gi, 'l$1')   // 1 at start -> l
    .replace(/\b8([a-z]{1,})\b/gi, 'B$1')   // 8 at start -> B
    .replace(/\b2([a-z]{1,})\b/gi, 'Z$1')   // 2 at start -> Z
    
    // Fix at word boundaries - ending with digit
    .replace(/\b([a-z]{1,})6\b/gi, '$1G')   // 6 at end -> G
    .replace(/\b([a-z]{1,})5\b/gi, '$1S')   // 5 at end -> S
    .replace(/\b([a-z]{1,})0\b/gi, '$1O')   // 0 at end -> O
    .replace(/\b([a-z]{1,})1\b/gi, '$1l')   // 1 at end -> l
    .replace(/\b([a-z]{1,})8\b/gi, '$1B')   // 8 at end -> B
    .replace(/\b([a-z]{1,})2\b/gi, '$1Z')   // 2 at end -> Z
    
    // Clean up multiple spaces
    .replace(/\s+/g, ' ')
    .trim();
};

// Enhanced word-level validation with better preservation
export const validateWords = (words: string[]): string[] => {
  return words.filter(word => {
    const trimmed = word.trim();
    
    // Keep empty strings for spacing
    if (trimmed.length === 0) return true;
    
    // Keep short meaningful words (like "To", "Bank", "UBL")
    if (trimmed.length <= 4 && /^[a-zA-Z0-9.,!?\-()'"]+$/.test(trimmed)) return true;
    
    // Remove single character noise (except meaningful punctuation)
    if (trimmed.length === 1 && !/[a-zA-Z0-9.,!?\-()'"&]/.test(trimmed)) return false;
    
    // Keep words with reasonable alphanumeric content
    const alphanumericCount = (trimmed.match(/[a-zA-Z0-9]/g) || []).length;
    const alphanumericRatio = alphanumericCount / trimmed.length;
    
    // More lenient for short words, stricter for long ones
    const threshold = trimmed.length <= 6 ? 0.3 : 0.4;
    return alphanumericRatio >= threshold;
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
  const hasHeaders = lines.some(line => 
    (line.toUpperCase() === line && line.length > 2) || 
    /^[A-Z][a-z]*\s*[A-Z][a-z]*/.test(line)
  );
  const hasNumbers = lines.some(line => /\b\d+\b/.test(line));
  
  // Enhanced confidence calculation
  const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / (lines.length || 1);
  const lengthVariance = lines.reduce((sum, line) => sum + Math.pow(line.length - avgLineLength, 2), 0) / (lines.length || 1);
  
  // Factor in content quality and completeness
  const totalChars = text.length;
  const alphanumericChars = (text.match(/[a-zA-Z0-9]/g) || []).length;
  const contentQuality = totalChars > 0 ? (alphanumericChars / totalChars) * 100 : 0;
  
  // Factor in presence of meaningful short words
  const meaningfulWords = (text.match(/\b(To|Bank|UBL|From|PKR|USD|EUR)\b/gi) || []).length;
  const meaningfulWordsBonus = Math.min(20, meaningfulWords * 5);
  
  const structureScore = Math.max(0, 100 - (lengthVariance / Math.max(avgLineLength, 1)) * 10);
  const confidence = Math.min(100, (structureScore * 0.5) + (contentQuality * 0.4) + (meaningfulWordsBonus * 0.1));
  
  return {
    hasColumns,
    hasHeaders,
    hasNumbers,
    confidence: Math.max(0, confidence)
  };
};
