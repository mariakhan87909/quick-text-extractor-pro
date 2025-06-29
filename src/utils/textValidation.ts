// Minimal text validation to preserve more text
export const validateExtractedText = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  // Function to check if a character is an emoji
  const isEmoji = (char: string): boolean => {
    const codePoint = char.codePointAt(0);
    if (!codePoint) return false;
    
    // Only remove obvious emojis, keep special characters that might be text
    return (
      // Emoticons
      (codePoint >= 0x1F600 && codePoint <= 0x1F64F) ||
      // Miscellaneous Symbols and Pictographs
      (codePoint >= 0x1F300 && codePoint <= 0x1F5FF) ||
      // Transport and Map Symbols
      (codePoint >= 0x1F680 && codePoint <= 0x1F6FF) ||
      // Additional Emoticons
      (codePoint >= 0x1F900 && codePoint <= 0x1F9FF)
    );
  };

  // Remove emojis from text
  const removeEmojis = (str: string): string => {
    return Array.from(str).filter(char => !isEmoji(char)).join('');
  };

  // Split into lines and process each line with minimal filtering
  const lines = text.split('\n').map(line => {
    // Remove emojis first
    let cleanLine = removeEmojis(line.trim());
    
    // Remove empty lines after emoji removal
    if (cleanLine.length === 0) return '';
    
    // Only remove lines that are clearly OCR noise (very restrictive)
    if (cleanLine.length === 1 && /[^\w\s\p{P}]/u.test(cleanLine)) return '';
    
    // Remove lines with excessive special characters but be more permissive
    const specialCharRatio = (cleanLine.match(/[^\w\s\p{P}]/gu) || []).length / cleanLine.length;
    if (specialCharRatio > 0.9 && cleanLine.length < 5) return '';
    
    return cleanLine;
  }).filter(line => line.length > 0);

  const result = lines.join('\n').trim();
  
  // Final cleanup - remove any remaining obvious emoji sequences
  return removeEmojis(result);
};
