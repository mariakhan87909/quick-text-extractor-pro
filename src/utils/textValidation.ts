// Enhanced text validation with advanced structure preservation
export const validateExtractedText = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  // Advanced text cleaning with intelligent noise detection
  let cleanedText = text
    // Fix common OCR character mistakes
    .replace(/[|]/g, 'l') // Common OCR mistake: | for l
    .replace(/[0]/g, 'O') // In text context, 0 might be O
    .replace(/[5]/g, 'S') // In text context, 5 might be S
    // Remove obvious OCR artifacts while preserving real text
    .replace(/[ \t]{3,}/g, ' ')
    // Remove single characters on their own lines that are likely noise
    .replace(/\n[^\w\s\n.,!?;:()\-'"]\n/g, '\n')
    // Remove lines with only special characters and numbers (likely artifacts)
    .replace(/^\s*[^\w\s]{2,}\s*$/gm, '')
    // Clean up obvious OCR mistakes like multiple dots or dashes
    .replace(/\.{4,}/g, '...')
    .replace(/-{4,}/g, '---')
    .replace(/_{3,}/g, '___');

  // Split into lines and apply intelligent filtering
  const lines = cleanedText.split('\n').map(line => {
    const trimmed = line.trim();
    
    // Keep empty lines for paragraph structure
    if (trimmed.length === 0) return line;
    
    // Advanced noise detection
    
    // Remove single character lines that aren't meaningful
    if (trimmed.length === 1 && !/[a-zA-Z0-9.,!?]/.test(trimmed)) return '';
    
    // Remove lines that are mostly special characters (but preserve mathematical expressions)
    const specialCharCount = (trimmed.match(/[^\w\s.,!?;:()\-'"/\\+=*%&@#$]/g) || []).length;
    const specialRatio = specialCharCount / trimmed.length;
    if (specialRatio > 0.7 && trimmed.length > 3) {
      // But keep if it looks like a mathematical expression or code
      if (!/[+\-*/=<>{}[\]()]/g.test(trimmed)) {
        return '';
      }
    }
    
    // Remove very short lines with random characters (but keep meaningful short text)
    if (trimmed.length <= 2 && !/^[a-zA-Z0-9.,!?\-()'"]+$/.test(trimmed)) return '';
    
    // Remove lines that are just repeated characters
    if (/^(.)\1{4,}$/.test(trimmed)) return '';
    
    // Clean up spacing within the line
    return line.replace(/\s{2,}/g, ' ');
  });

  // Rejoin and clean up excessive line breaks
  const result = lines
    .join('\n')
    .replace(/\n{4,}/g, '\n\n\n') // Max 3 consecutive newlines
    .replace(/^\n+/, '') // Remove leading newlines
    .replace(/\n+$/, '') // Remove trailing newlines
    .trim();

  return result;
};

// Advanced word-level validation
export const validateWords = (words: string[]): string[] => {
  return words.filter(word => {
    const trimmed = word.trim();
    
    // Keep empty strings for spacing
    if (trimmed.length === 0) return true;
    
    // Remove single character noise
    if (trimmed.length === 1 && !/[a-zA-Z0-9]/.test(trimmed)) return false;
    
    // Remove words that are mostly special characters
    const alphanumericCount = (trimmed.match(/[a-zA-Z0-9]/g) || []).length;
    const alphanumericRatio = alphanumericCount / trimmed.length;
    
    // Keep words with at least 30% alphanumeric content
    return alphanumericRatio >= 0.3;
  });
};

// Text structure analysis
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
  
  // Calculate confidence based on text consistency
  const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / lines.length;
  const lengthVariance = lines.reduce((sum, line) => sum + Math.pow(line.length - avgLineLength, 2), 0) / lines.length;
  const confidence = Math.max(0, 100 - (lengthVariance / avgLineLength) * 10);
  
  return {
    hasColumns,
    hasHeaders,
    hasNumbers,
    confidence: Math.min(100, confidence)
  };
};
