
// Enhanced text validation to filter out emojis and OCR hallucinations
export const validateExtractedText = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  // Function to check if a character is an emoji or emoji-like symbol
  const isEmoji = (char: string): boolean => {
    const codePoint = char.codePointAt(0);
    if (!codePoint) return false;
    
    // Unicode ranges for emojis and symbols
    return (
      // Emoticons
      (codePoint >= 0x1F600 && codePoint <= 0x1F64F) ||
      // Miscellaneous Symbols and Pictographs
      (codePoint >= 0x1F300 && codePoint <= 0x1F5FF) ||
      // Transport and Map Symbols
      (codePoint >= 0x1F680 && codePoint <= 0x1F6FF) ||
      // Additional Emoticons
      (codePoint >= 0x1F900 && codePoint <= 0x1F9FF) ||
      // Supplemental Symbols and Pictographs
      (codePoint >= 0x1F1E6 && codePoint <= 0x1F1FF) ||
      // Geometric Shapes Extended
      (codePoint >= 0x1F780 && codePoint <= 0x1F7FF) ||
      // Supplemental Arrows-C
      (codePoint >= 0x1F800 && codePoint <= 0x1F8FF) ||
      // Miscellaneous Symbols
      (codePoint >= 0x2600 && codePoint <= 0x26FF) ||
      // Dingbats
      (codePoint >= 0x2700 && codePoint <= 0x27BF) ||
      // Variation Selectors
      (codePoint >= 0xFE00 && codePoint <= 0xFE0F) ||
      // Zero Width Joiner (used in emoji sequences)
      codePoint === 0x200D ||
      // Common emoji symbols
      [0x2764, 0x2665, 0x2660, 0x2663, 0x2666, 0x2642, 0x2640, 0x2695, 0x2696, 0x2697, 0x2699, 0x269B, 0x269C].includes(codePoint)
    );
  };

  // Remove emojis from text
  const removeEmojis = (str: string): string => {
    return Array.from(str).filter(char => !isEmoji(char)).join('');
  };

  // Split into lines and process each line
  const lines = text.split('\n').map(line => {
    // Remove emojis first
    let cleanLine = removeEmojis(line.trim());
    
    // Remove empty lines after emoji removal
    if (cleanLine.length === 0) return '';
    
    // Remove lines with only special characters or numbers (likely artifacts)
    if (/^[^\w\s]*$/.test(cleanLine) && cleanLine.length < 3) return '';
    
    // Remove lines that are just single characters (unless they're meaningful)
    if (cleanLine.length === 1 && !/[A-Za-z0-9]/.test(cleanLine)) return '';
    
    // Remove lines with excessive special characters (likely OCR noise)
    const specialCharRatio = (cleanLine.match(/[^\w\s]/g) || []).length / cleanLine.length;
    if (specialCharRatio > 0.7 && cleanLine.length < 10) return '';
    
    // Remove sequences of repeated characters that are likely OCR artifacts
    if (/(.)\1{4,}/.test(cleanLine) && cleanLine.length < 20) return '';
    
    return cleanLine;
  }).filter(line => line.length > 0);

  const result = lines.join('\n').trim();
  
  // Final cleanup - remove any remaining emoji sequences that might have been missed
  return removeEmojis(result);
};
