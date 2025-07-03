import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { enhancedTextExtraction } from './advancedOCR';
import { preprocessImage, correctRotation } from './imageProcessing';

// Enhanced OCR with improved digit recognition and complex image handling
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting enhanced OCR extraction with digit optimization for:', file.name);
  
  onProgress(Math.round(5));
  
  try {
    // Step 1: Advanced preprocessing for complex images
    console.log('Applying advanced preprocessing for complex image handling...');
    const preprocessedFile = await preprocessImage(file, false);
    onProgress(Math.round(15));
    
    // Step 2: Enhanced rotation and skew correction
    console.log('Correcting image orientation...');
    const correctedFile = await correctRotation(preprocessedFile);
    onProgress(Math.round(25));
    
    // Step 3: Multiple OCR strategies with digit-optimized configurations
    console.log('Running digit-optimized OCR strategies...');
    const ocrResults = await performDigitOptimizedOCR(correctedFile, onProgress, 25, 85);
    
    onProgress(Math.round(90));
    
    // Step 4: Enhanced AI extraction for complex images
    console.log('Running enhanced AI extraction for complex content...');
    let enhancedText = '';
    try {
      enhancedText = await enhancedTextExtraction(correctedFile);
    } catch (error) {
      console.log('Enhanced extraction not available:', error);
    }
    
    // Step 5: Intelligent result combination with digit correction
    const finalText = combineResultsWithDigitCorrection(ocrResults, enhancedText);
    
    // Step 6: Advanced validation and digit correction
    const validatedText = validateExtractedText(finalText);
    
    // Step 7: Final processing with digit-aware cleaning
    const cleanedText = digitAwareTextCleaning(validatedText);

    onProgress(Math.round(100));

    console.log('Enhanced OCR completed - text length:', cleanedText.length);
    console.log('Best OCR confidence:', Math.max(...ocrResults.map(r => r.confidence)));

    if (cleanedText.length === 0) {
      return 'No text could be detected in this image. Please ensure the image contains clear, readable text with good contrast and proper lighting.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('Enhanced OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try again with a clearer image or different cropping.');
  }
};

// Digit-optimized OCR strategies with enhanced configurations
const performDigitOptimizedOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; method: string }>> => {
  
  const digitOptimizedConfigs = [
    {
      name: 'Digit Recognition Specialist',
      settings: {
        tessedit_pageseg_mode: '8', // Single word - good for numbers
        tessedit_ocr_engine_mode: '1', // LSTM only
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;:()[]{}+-=/*% ',
        preserve_interword_spaces: '1',
        user_defined_dpi: '400',
        classify_bln_numeric_mode: '1', // Enable numeric mode
        numeric_punctuation: '.,',
        tessedit_zero_rejection: '0' // Reduce zero rejection for digits
      }
    },
    {
      name: 'Complex Document Analysis',
      settings: {
        tessedit_pageseg_mode: '3', // Fully automatic page segmentation
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '450', // Higher DPI for complex images
        textord_heavy_nr: '1',
        textord_noise_area_ratio: '0.4', // Better noise handling for complex images
        classify_enable_learning: '1',
        classify_enable_adaptive_matcher: '1',
        tessedit_zero_rejection: '0'
      }
    },
    {
      name: 'Mixed Content Optimizer',
      settings: {
        tessedit_pageseg_mode: '6', // Single uniform block
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '350',
        classify_bln_numeric_mode: '1',
        numeric_punctuation: '.,:-',
        textord_tabfind_find_tables: '1', // Better table detection
        tessedit_zero_rejection: '0'
      }
    },
    {
      name: 'High Contrast Mode',
      settings: {
        tessedit_pageseg_mode: '11', // SPARSE_TEXT for complex layouts
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '400',
        textord_heavy_nr: '0', // Less aggressive for complex images
        classify_enable_learning: '1',
        tessedit_zero_rejection: '0',
        textord_noise_area_ratio: '0.6'
      }
    },
    {
      name: 'Dual Engine Approach',
      settings: {
        tessedit_pageseg_mode: '3',
        tessedit_ocr_engine_mode: '2', // Both engines
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        classify_bln_numeric_mode: '1',
        tessedit_zero_rejection: '0'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; method: string }> = [];
  const progressStep = (endProgress - startProgress) / digitOptimizedConfigs.length;

  for (let i = 0; i < digitOptimizedConfigs.length; i++) {
    const config = digitOptimizedConfigs[i];
    const configStartProgress = startProgress + (i * progressStep);
    const configEndProgress = startProgress + ((i + 1) * progressStep);
    
    console.log(`Executing digit-optimized OCR: ${config.name}`);
    
    try {
      const result = await performSingleDigitOptimizedOCR(file, config.settings, onProgress, configStartProgress, configEndProgress);
      
      if (result.text && result.text.length > 0) {
        results.push({
          text: result.text,
          confidence: Math.round(result.confidence),
          method: config.name
        });
        console.log(`${config.name} - confidence: ${Math.round(result.confidence)}%, length: ${result.text.length}`);
      }
      
    } catch (error) {
      console.error(`Digit-optimized OCR ${config.name} failed:`, error);
    }
  }

  return results;
};

// Enhanced single OCR with digit-specific optimizations
const performSingleDigitOptimizedOCR = async (
  file: File,
  settings: Record<string, string>,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<{ text: string; confidence: number }> => {
  const worker = await Tesseract.createWorker('eng');
  
  try {
    await worker.setParameters(settings);
    
    const { data } = await worker.recognize(file);
    
    // Enhanced text extraction with digit-aware processing
    let extractedText = data.text || '';
    
    // Apply immediate digit corrections during extraction
    extractedText = applyDigitCorrections(extractedText);
    
    // Use enhanced structure extraction if available
    if (data.hocr) {
      const hocrText = extractDigitAwareTextFromHOCR(data.hocr);
      if (hocrText && hocrText.length > extractedText.length * 0.7) {
        extractedText = hocrText;
      }
    }
    
    // Enhanced confidence calculation considering digit accuracy
    const baseConfidence = data.confidence || 0;
    const digitAccuracyBonus = calculateDigitAccuracyBonus(extractedText);
    const textComplexityBonus = calculateComplexityBonus(extractedText);
    
    let adjustedConfidence = baseConfidence + digitAccuracyBonus + textComplexityBonus;
    const finalConfidence = Math.min(100, Math.max(0, adjustedConfidence));
    
    onProgress(Math.round(endProgress));
    
    await worker.terminate();
    return { text: extractedText, confidence: finalConfidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('Digit-optimized OCR attempt failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Apply common digit corrections
const applyDigitCorrections = (text: string): string => {
  return text
    // Common digit OCR mistakes
    .replace(/(?<![a-zA-Z])[oO](?=\d|$|\s)/g, '0') // o/O to 0 when near digits
    .replace(/(?<=\d|^|\s)[oO](?=\d|$|\s)/g, '0') // o/O to 0 between digits
    .replace(/(?<![a-zA-Z])[lI|](?=\d|$|\s)/g, '1') // l/I/| to 1 when near digits
    .replace(/(?<=\d|^|\s)[lI|](?=\d|$|\s)/g, '1') // l/I/| to 1 between digits
    .replace(/(?<![a-zA-Z])S(?=\d|$|\s)/g, '5') // S to 5 when near digits
    .replace(/(?<=\d|^|\s)S(?=\d|$|\s)/g, '5') // S to 5 between digits
    .replace(/(?<![a-zA-Z])G(?=\d|$|\s)/g, '6') // G to 6 when near digits
    .replace(/(?<=\d|^|\s)G(?=\d|$|\s)/g, '6') // G to 6 between digits
    .replace(/(?<![a-zA-Z])Z(?=\d|$|\s)/g, '2') // Z to 2 when near digits
    .replace(/(?<=\d|^|\s)Z(?=\d|$|\s)/g, '2') // Z to 2 between digits
    .replace(/(?<![a-zA-Z])g(?=\d|$|\s)/g, '9') // g to 9 when near digits
    .replace(/(?<=\d|^|\s)g(?=\d|$|\s)/g, '9') // g to 9 between digits
    .replace(/(?<![a-zA-Z])h(?=\d|$|\s)/g, '4') // h to 4 when near digits
    .replace(/(?<=\d|^|\s)h(?=\d|$|\s)/g, '4') // h to 4 between digits
    .replace(/(?<![a-zA-Z])B(?=\d|$|\s)/g, '8') // B to 8 when near digits
    .replace(/(?<=\d|^|\s)B(?=\d|$|\s)/g, '8'); // B to 8 between digits
};

// Enhanced HOCR extraction with digit awareness
const extractDigitAwareTextFromHOCR = (hocr: string): string => {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(hocr, 'text/html');
    
    const paragraphs = doc.querySelectorAll('.ocr_par');
    const extractedParagraphs: string[] = [];
    
    if (paragraphs.length > 0) {
      paragraphs.forEach(paragraph => {
        const lines = paragraph.querySelectorAll('.ocr_line');
        const paragraphLines: string[] = [];
        
        lines.forEach(line => {
          const words = line.querySelectorAll('.ocrx_word');
          const lineText = Array.from(words)
            .map(word => {
              let wordText = word.textContent?.trim() || '';
              // Apply digit corrections to each word
              return applyDigitCorrections(wordText);
            })
            .filter(text => text && text.length > 0)
            .join(' ');
          
          if (lineText) {
            paragraphLines.push(lineText);
          }
        });
        
        if (paragraphLines.length > 0) {
          extractedParagraphs.push(paragraphLines.join('\n'));
        }
      });
    } else {
      // Fallback processing with digit correction
      const lines = doc.querySelectorAll('.ocr_line');
      const extractedLines: string[] = [];
      
      lines.forEach(line => {
        const words = line.querySelectorAll('.ocrx_word');
        const lineText = Array.from(words)
          .map(word => {
            let wordText = word.textContent?.trim() || '';
            return applyDigitCorrections(wordText);
          })
          .filter(text => text && text.length > 0)
          .join(' ');
        
        if (lineText) {
          extractedLines.push(lineText);
        }
      });
      
      return extractedLines.join('\n');
    }
    
    return extractedParagraphs.join('\n\n');
  } catch (error) {
    console.error('Enhanced digit-aware HOCR parsing failed:', error);
    return '';
  }
};

// Calculate bonus for digit accuracy
const calculateDigitAccuracyBonus = (text: string): number => {
  const digitMatches = text.match(/\d/g);
  const digitCount = digitMatches ? digitMatches.length : 0;
  
  if (digitCount === 0) return 0;
  
  // Check for common digit patterns (dates, numbers, etc.)
  const hasDatePattern = /\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/.test(text);
  const hasNumberPattern = /\d{3,}/.test(text);
  const hasMixedPattern = /\d+[a-zA-Z]+|\b[a-zA-Z]+\d+/.test(text);
  
  let bonus = 0;
  if (hasDatePattern) bonus += 5;
  if (hasNumberPattern) bonus += 3;
  if (hasMixedPattern) bonus += 2;
  if (digitCount > 5) bonus += Math.min(5, digitCount / 2);
  
  return bonus;
};

// Calculate bonus for complex content handling
const calculateComplexityBonus = (text: string): number => {
  let bonus = 0;
  
  // Check for various content types
  if (text.includes('\n')) bonus += 2; // Multi-line content
  if (/[.,;:!?]/.test(text)) bonus += 1; // Punctuation
  if (text.length > 100) bonus += 2; // Substantial content
  if (/[A-Z][a-z]+/.test(text)) bonus += 1; // Proper capitalization
  if (text.match(/\d+/g) && text.match(/[a-zA-Z]+/g)) bonus += 3; // Mixed content
  
  return Math.min(10, bonus);
};

// Enhanced result combination with digit correction priority
const combineResultsWithDigitCorrection = (
  ocrResults: Array<{ text: string; confidence: number; method: string }>,
  enhancedText: string
): string => {
  if (ocrResults.length === 0) return enhancedText;
  
  // Apply digit corrections to all results
  const correctedResults = ocrResults.map(result => ({
    ...result,
    text: applyDigitCorrections(result.text),
    digitScore: calculateDigitScore(result.text)
  }));
  
  // Sort by combined score (confidence + digit accuracy)
  const scoredResults = correctedResults.map(result => {
    const digitBonus = result.digitScore * 10;
    const lengthBonus = Math.min(15, result.text.length / 10);
    const complexityBonus = calculateComplexityBonus(result.text);
    
    const compositeScore = result.confidence + digitBonus + lengthBonus + complexityBonus;
    
    return { ...result, compositeScore };
  }).sort((a, b) => b.compositeScore - a.compositeScore);
  
  // Use the best result
  if (scoredResults[0].compositeScore > 85) {
    console.log(`Using high-quality result from ${scoredResults[0].method} (score: ${scoredResults[0].compositeScore.toFixed(1)})`);
    return scoredResults[0].text;
  }
  
  // Combine top results intelligently
  const topResults = scoredResults.filter(result => result.compositeScore > 60).slice(0, 2);
  if (topResults.length > 1) {
    console.log('Combining multiple good results with digit priority...');
    return findBestDigitAwareCombination(topResults);
  }
  
  const bestResult = scoredResults[0].text;
  return bestResult.length > enhancedText.length ? bestResult : enhancedText || bestResult;
};

// Calculate digit accuracy score
const calculateDigitScore = (text: string): number => {
  const digitCount = (text.match(/\d/g) || []).length;
  const totalChars = text.length;
  
  if (totalChars === 0) return 0;
  
  const digitRatio = digitCount / totalChars;
  const hasValidNumbers = /\d{2,}/.test(text);
  const hasValidDates = /\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/.test(text);
  
  let score = digitRatio * 5;
  if (hasValidNumbers) score += 2;
  if (hasValidDates) score += 3;
  
  return Math.min(10, score);
};

// Find best combination prioritizing digit accuracy
const findBestDigitAwareCombination = (results: Array<{ text: string; confidence: number; method: string; digitScore: number; compositeScore: number }>): string => {
  // Prioritize result with best digit score
  const bestDigitResult = results.reduce((best, current) => {
    return current.digitScore > best.digitScore ? current : best;
  });
  
  // If digit score is significantly better, use it
  if (bestDigitResult.digitScore > 3 && bestDigitResult.compositeScore > 70) {
    console.log(`Using digit-optimized result from ${bestDigitResult.method}`);
    return bestDigitResult.text;
  }
  
  // Otherwise use highest composite score
  return results[0].text;
};

// Advanced text cleaning with digit preservation
const digitAwareTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  let cleanedText = text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Apply final digit corrections
    .replace(/(?<![a-zA-Z])[oO](?=\d|$|\s)/g, '0')
    .replace(/(?<=\d|^|\s)[oO](?=\d|$|\s)/g, '0')
    .replace(/(?<![a-zA-Z])[lI|](?=\d|$|\s)/g, '1')
    .replace(/(?<=\d|^|\s)[lI|](?=\d|$|\s)/g, '1')
    // Clean spacing but preserve number formatting
    .replace(/(?<=\d)\s+(?=\d)/g, ' ') // Keep single space between digits
    .replace(/[ \t]{3,}/g, '  ')
    .replace(/\n{4,}/g, '\n\n\n')
    .replace(/[ \t]+$/gm, '')
    .trim();

  // Enhanced line filtering with digit preservation
  const lines = cleanedText.split('\n');
  const filteredLines = lines.filter(line => {
    const trimmed = line.trim();
    
    if (trimmed.length === 0) return true;
    
    // Always keep lines with digits
    if (/\d/.test(trimmed)) return true;
    
    // Remove obvious noise
    if (trimmed.length === 1 && !/[a-zA-Z0-9.,!?]/.test(trimmed)) return false;
    if (trimmed.length <= 2 && /^[^\w\s]+$/.test(trimmed)) return false;
    
    return true;
  });

  return filteredLines.join('\n').trim();
};
