import Tesseract from 'tesseract.js';

// Enhanced OCR extraction with image preprocessing for better accuracy
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting enhanced OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Preprocess image for better OCR accuracy
    console.log('Preprocessing image for better text recognition...');
    const preprocessedImage = await preprocessImageForOCR(file);
    onProgress(20);
    
    // Run enhanced OCR strategies with preprocessed image
    console.log('Running enhanced OCR strategies...');
    const results = await runEnhancedOCRStrategies(preprocessedImage, onProgress, 20, 90);
    
    onProgress(95);
    
    // Select and combine best results
    const bestResult = selectAndCombineBestResults(results);
    
    // Clean text while preserving structure
    const cleanedText = intelligentTextCleaning(bestResult);

    onProgress(100);

    console.log('Enhanced OCR completed');
    console.log('Best result length:', bestResult.length);
    console.log('Final text length:', cleanedText.length);

    if (cleanedText.length === 0) {
      return 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('Enhanced OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }
};

// Preprocess image for better OCR accuracy
const preprocessImageForOCR = async (file: File): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      // Set canvas size with higher resolution for better OCR
      const scale = 2; // Increase resolution
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      
      // Apply image enhancements for better text recognition
      ctx.scale(scale, scale);
      ctx.imageSmoothingEnabled = false; // Preserve sharp edges
      
      // Draw image with contrast enhancement
      ctx.filter = 'contrast(150%) brightness(110%) saturate(0%)'; // Convert to grayscale with high contrast
      ctx.drawImage(img, 0, 0);
      
      // Convert back to file
      canvas.toBlob((blob) => {
        if (blob) {
          const enhancedFile = new File([blob], file.name, { type: 'image/png' });
          resolve(enhancedFile);
        } else {
          resolve(file); // Fallback to original
        }
      }, 'image/png');
    };
    
    img.onerror = () => resolve(file); // Fallback to original
    img.src = URL.createObjectURL(file);
  });
};

// Run enhanced OCR strategies with better configurations
const runEnhancedOCRStrategies = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; strategy: string }>> => {
  
  const strategies = [
    {
      name: 'High-DPI Auto Detection',
      config: {
        tessedit_pageseg_mode: '3',
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '600', // Higher DPI for better accuracy
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?:;\'"-()[]{}@#$%^&*+=<>/\\|`~',
        tessedit_enable_doc_dict: '0',
        tessedit_enable_bigram_correction: '0',
        classify_bln_numeric_mode: '0'
      }
    },
    {
      name: 'Sparse Text Ultra-High DPI',
      config: {
        tessedit_pageseg_mode: '11',
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '800',
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?:;\'"-()[]{}@#$%^&*+=<>/\\|`~',
        load_system_dawg: '0',
        load_freq_dawg: '0'
      }
    },
    {
      name: 'Single Block Enhanced',
      config: {
        tessedit_pageseg_mode: '6',
        tessedit_ocr_engine_mode: '2', // Combined engines
        preserve_interword_spaces: '1',
        user_defined_dpi: '400',
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?:;\'"-()[]{}@#$%^&*+=<>/\\|`~'
      }
    },
    {
      name: 'Raw Line Detection',
      config: {
        tessedit_pageseg_mode: '13',
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '500'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; strategy: string }> = [];
  const progressStep = (endProgress - startProgress) / strategies.length;

  for (let i = 0; i < strategies.length; i++) {
    const strategy = strategies[i];
    const currentProgress = startProgress + (i * progressStep);
    
    try {
      console.log(`Running ${strategy.name} (${i + 1}/${strategies.length})...`);
      
      // Slow processing for accuracy
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const result = await performOCRWithConfig(file, strategy.config);
      
      if (result.text && result.text.trim().length > 0) {
        const strategyResult = {
          text: result.text,
          confidence: result.confidence,
          strategy: strategy.name
        };
        
        console.log(`${strategy.name} - confidence: ${Math.round(result.confidence)}%, length: ${result.text.length}`);
        console.log(`Preview: "${result.text.substring(0, 100)}..."`);
        results.push(strategyResult);
      }
      
      onProgress(currentProgress + progressStep);
      
    } catch (error) {
      console.error(`${strategy.name} failed:`, error);
      onProgress(currentProgress + progressStep);
    }
  }

  return results;
};

// Select and combine best results for maximum text extraction
const selectAndCombineBestResults = (
  results: Array<{ text: string; confidence: number; strategy: string }>
): string => {
  if (results.length === 0) return '';
  
  // Score results with enhanced metrics
  const scoredResults = results.map(result => {
    const textLength = result.text.length;
    const wordCount = result.text.split(/\s+/).filter(word => word.length > 0).length;
    const urlCount = (result.text.match(/https?:\/\/[^\s]+/g) || []).length;
    const emailCount = (result.text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).length;
    const lineCount = result.text.split('\n').filter(line => line.trim().length > 0).length;
    const capitalWords = (result.text.match(/[A-Z]{2,}/g) || []).length; // Count acronyms/titles
    const numbers = (result.text.match(/\d+/g) || []).length;
    
    // Enhanced scoring that heavily favors accuracy and completeness
    const score = (textLength * 3) + (wordCount * 15) + (urlCount * 200) + (emailCount * 100) + 
                  (lineCount * 8) + (capitalWords * 25) + (numbers * 10) + (result.confidence * 2);
    
    return {
      ...result,
      score,
      metrics: { textLength, wordCount, urlCount, emailCount, lineCount, capitalWords, numbers }
    };
  });
  
  // Sort by score
  scoredResults.sort((a, b) => b.score - a.score);
  
  // Try to combine the top 2 results for better coverage
  if (scoredResults.length >= 2) {
    const best = scoredResults[0];
    const second = scoredResults[1];
    
    console.log(`✓ Top result: ${best.strategy} (score: ${best.score.toFixed(1)})`);
    console.log(`✓ Second result: ${second.strategy} (score: ${second.score.toFixed(1)})`);
    
    // Combine unique lines from both results
    const bestLines = new Set(best.text.split('\n').map(line => line.trim()).filter(line => line.length > 0));
    const secondLines = second.text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    // Add any unique content from second result
    secondLines.forEach(line => {
      if (!Array.from(bestLines).some(bestLine => 
        bestLine.includes(line) || line.includes(bestLine) || 
        levenshteinSimilarity(bestLine, line) > 0.8
      )) {
        bestLines.add(line);
      }
    });
    
    return Array.from(bestLines).join('\n');
  }
  
  const bestResult = scoredResults[0];
  console.log(`✓ Selected: ${bestResult.strategy} (score: ${bestResult.score.toFixed(1)})`);
  console.log(`  Text: ${bestResult.metrics.textLength} chars, ${bestResult.metrics.wordCount} words`);
  
  return bestResult.text;
};

// Perform OCR with specific configuration
const performOCRWithConfig = async (
  file: File,
  config: Record<string, string>
): Promise<{ text: string; confidence: number }> => {
  const worker = await Tesseract.createWorker('eng');
  
  try {
    await worker.setParameters(config);
    
    const { data } = await worker.recognize(file);
    
    const extractedText = data.text || '';
    const confidence = data.confidence || 0;
    
    await worker.terminate();
    return { text: extractedText, confidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('OCR with config failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Intelligent text cleaning that preserves all important content
const intelligentTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    
    // Fix common OCR character mistakes but preserve intentional formatting
    .replace(/[|]/g, 'I') // Common OCR mistake: | instead of I
    .replace(/0/g, (match, offset, string) => {
      // Only replace 0 with O if it's clearly in a word context
      const before = string[offset - 1];
      const after = string[offset + 1];
      if (before && after && /[a-zA-Z]/.test(before) && /[a-zA-Z]/.test(after)) {
        return 'O';
      }
      return match;
    })
    
    // Clean up only obvious artifacts while preserving intentional spacing
    .replace(/_{5,}/g, '') // Very long underscores only
    .replace(/\.{5,}/g, '...') // Very excessive dots only
    .replace(/[ \t]{3,}/g, ' ') // Reduce excessive horizontal spacing
    .replace(/\n{4,}/g, '\n\n\n') // Limit excessive line breaks
    
    // Keep all URLs, emails, and special characters intact
    .trim();
};

// Calculate similarity between two strings for duplicate detection
const levenshteinSimilarity = (str1: string, str2: string): number => {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const distance = levenshteinDistance(longer, shorter);
  return (longer.length - distance) / longer.length;
};

const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  
  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + cost
      );
    }
  }
  
  return matrix[str2.length][str1.length];
};
