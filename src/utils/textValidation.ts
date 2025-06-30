// Advanced text validation that preserves maximum text while removing noise
export const validateExtractedText = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  // Remove obvious OCR artifacts while preserving real text
  let cleanedText = text
    // Remove excessive whitespace but preserve paragraph breaks
    .replace(/[ \t]{3,}/g, ' ')
    // Remove single characters on their own lines (likely noise)
    .replace(/\n[^\w\s\n]\n/g, '\n')
    // Remove lines with only special characters (3+ chars of non-alphanumeric)
    .replace(/\n[^\w\s]{3,}\n/g, '\n')
    // Clean up obvious OCR mistakes like multiple dots or dashes
    .replace(/\.{4,}/g, '...')
    .replace(/-{4,}/g, '---')
    // Remove standalone underscores or similar
    .replace(/\n_{2,}\n/g, '\n');

  // Split into lines and filter more intelligently
  const lines = cleanedText.split('\n').map(line => {
    const trimmed = line.trim();
    
    // Keep empty lines for paragraph breaks
    if (trimmed.length === 0) return line;
    
    // Remove lines that are clearly OCR noise:
    // - Single character lines that aren't letters or numbers
    if (trimmed.length === 1 && !/[a-zA-Z0-9]/.test(trimmed)) return '';
    
    // - Lines with >80% special characters (but allow mathematical text)
    const specialCharCount = (trimmed.match(/[^\w\s.,!?;:()\-'"]/g) || []).length;
    const specialRatio = specialCharCount / trimmed.length;
    if (specialRatio > 0.8 && trimmed.length > 2) return '';
    
    // - Very short lines with random characters
    if (trimmed.length <= 3 && !/^[a-zA-Z0-9.,!?]{1,3}$/.test(trimmed)) return '';
    
    return line;
  });

  // Rejoin and clean up excessive line breaks
  const result = lines
    .join('\n')
    .replace(/\n{4,}/g, '\n\n\n') // Max 3 consecutive newlines
    .trim();

  return result;
};
