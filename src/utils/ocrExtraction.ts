
import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { multiModalExtraction } from './advancedAI';
import { preprocessImage, correctRotation } from './imageProcessing';

// Optimized OCR with better digit recognition and cleaner output
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting optimized OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Step 1: Light preprocessing for better digit recognition
    console.log('Applying preprocessing for digit clarity...');
    const preprocessedFile = await preprocessImage(file, true);
    onProgress(15);
    
    // Step 2: Multiple OCR strategies focused on accuracy
    console.log('Running specialized OCR strategies...');
    const ocrResults = await performSpecializedOCR(preprocessedFile, onProgress, 15, 85);
    
    onProgress(90);
    
    // Step 3: Clean and validate results
    const bestResult = selectCleanestResult(ocrResults);
    const cleanedText = aggressiveTextCleaning(bestResult);
    const validatedText = validateExtractedText(cleanedText);

    onProgress(100);

    console.log('OCR completed - cleaned text length:', validatedText.length);

    if (validatedText.length === 0) {
      return 'No clear text could be detected. Please ensure the image contains readable text.';
    }

    return validatedText;
    
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }
};

// Specialized OCR strategies for better digit and text recognition
const performSpecializedOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; method: string }>> => {
  
  const ocrConfigs = [
    {
      name: 'Digit-First Recognition',
      settings: {
        tessedit_pageseg_mode: '6', // Uniform block of text
        tessedit_ocr_engine_mode: '1', // Neural nets LSTM
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;:()[]{}+-=/*%@#$^&*_|\\~`"\' \n\t',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        classify_bln_numeric_mode: '1',
        tessedit_unrej_any_wd: '1'
      }
    },
    {
      name: 'Clean Text Mode',
      settings: {
        tessedit_pageseg_mode: '3', // Fully automatic page segmentation
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;: ',
        user_defined_dpi: '300',
        classify_bln_numeric_mode: '1',
        load_system_dawg: '0',
        load_freq_dawg: '0'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; method: string }> = [];
  const progressStep = (endProgress - startProgress) / ocrConfigs.length;

  for (let i = 0; i < ocrConfigs.length; i++) {
    const config = ocrConfigs[i];
    const configProgress = startProgress + ((i + 1) * progressStep);
    
    try {
      const result = await performCleanOCR(file, config.settings);
      
      if (result.text && result.text.trim().length > 0) {
        results.push({
          text: result.text,
          confidence: result.confidence,
          method: config.name
        });
        console.log(`${config.name} - confidence: ${Math.round(result.confidence)}%`);
      }
      
      onProgress(configProgress);
      
    } catch (error) {
      console.error(`OCR ${config.name} failed:`, error);
    }
  }

  return results;
};

// Clean OCR execution with better digit handling
const performCleanOCR = async (
  file: File,
  settings: Record<string, string>
): Promise<{ text: string; confidence: number }> => {
  const worker = await Tesseract.createWorker('eng');
  
  try {
    await worker.setParameters(settings);
    
    const { data } = await worker.recognize(file);
    
    let extractedText = data.text || '';
    
    // Apply aggressive digit corrections first
    extractedText = fixDigitRecognition(extractedText);
    
    // Remove obvious OCR hallucinations
    extractedText = removeHallucinations(extractedText);
    
    // Calculate better confidence based on text quality
    const baseConfidence = data.confidence || 0;
    const qualityScore = assessTextQuality(extractedText);
    const finalConfidence = Math.min(100, Math.max(0, baseConfidence * (qualityScore / 100)));
    
    await worker.terminate();
    return { text: extractedText, confidence: finalConfidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('Clean OCR failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Aggressive digit recognition fixes
const fixDigitRecognition = (text: string): string => {
  return text
    // Fix common digit misrecognitions in sequence
    .replace(/[oO0]/g, (match, offset, string) => {
      // Check if surrounded by digits or at word boundaries
      const before = string[offset - 1];
      const after = string[offset + 1];
      if (/\d/.test(before) || /\d/.test(after) || /\s/.test(before) || /\s/.test(after)) {
        return '0';
      }
      return match;
    })
    .replace(/[lI|1]/g, (match, offset, string) => {
      const before = string[offset - 1];
      const after = string[offset + 1];
      if (/\d/.test(before) || /\d/.test(after) || /\s/.test(before) || /\s/.test(after)) {
        return '1';
      }
      return match;
    })
    .replace(/[S5]/g, (match, offset, string) => {
      const before = string[offset - 1];
      const after = string[offset + 1];
      if (/\d/.test(before) || /\d/.test(after) || /\s/.test(before) || /\s/.test(after)) {
        return '5';
      }
      return match;
    })
    .replace(/[G6]/g, (match, offset, string) => {
      const before = string[offset - 1];
      const after = string[offset + 1];
      if (/\d/.test(before) || /\d/.test(after) || /\s/.test(before) || /\s/.test(after)) {
        return '6';
      }
      return match;
    })
    .replace(/[Z2]/g, (match, offset, string) => {
      const before = string[offset - 1];
      const after = string[offset + 1];
      if (/\d/.test(before) || /\d/.test(after) || /\s/.test(before) || /\s/.test(after)) {
        return '2';
      }
      return match;
    })
    .replace(/[B8]/g, (match, offset, string) => {
      const before = string[offset - 1];
      const after = string[offset + 1];
      if (/\d/.test(before) || /\d/.test(after) || /\s/.test(before) || /\s/.test(after)) {
        return '8';
      }
      return match;
    })
    // Fix common character combinations
    .replace(/rn/g, 'm')
    .replace(/\|\/\|/g, 'M')
    .replace(/\|\|/g, 'll');
};

// Remove OCR hallucinations and artifacts
const removeHallucinations = (text: string): string => {
  return text
    // Remove single random characters on their own lines
    .replace(/^\s*[^\w\s\n.,!?;:()\-'"]\s*$/gm, '')
    // Remove lines with mostly symbols
    .replace(/^[^\w\s]{3,}$/gm, '')
    // Remove obvious artifacts like repeated underscores or dots
    .replace(/_{4,}/g, '')
    .replace(/\.{4,}/g, '...')
    .replace(/-{4,}/g, '---')
    // Remove single characters that are likely noise
    .replace(/\n[^\w\s\n]\n/g, '\n')
    // Clean up excessive whitespace
    .replace(/[ \t]{3,}/g, '  ')
    .replace(/\n{3,}/g, '\n\n');
};

// Assess text quality for confidence calculation
const assessTextQuality = (text: string): number => {
  let score = 50; // Base score
  
  // Bonus for having digits
  const digitCount = (text.match(/\d/g) || []).length;
  score += Math.min(20, digitCount * 2);
  
  // Bonus for having letters
  const letterCount = (text.match(/[a-zA-Z]/g) || []).length;
  score += Math.min(20, letterCount);
  
  // Penalty for too many special characters
  const specialCount = (text.match(/[^\w\s.,!?;:()\-'"]/g) || []).length;
  score -= Math.min(30, specialCount * 3);
  
  // Bonus for structure
  if (text.includes('\n')) score += 5;
  if (/[.,;:!?]/.test(text)) score += 5;
  
  // Penalty for very short or very long text without structure
  if (text.length < 5) score -= 20;
  if (text.length > 500 && !text.includes('\n')) score -= 10;
  
  return Math.max(0, Math.min(100, score));
};

// Select the cleanest result
const selectCleanestResult = (
  results: Array<{ text: string; confidence: number; method: string }>
): string => {
  if (results.length === 0) return '';
  
  // Score each result
  const scoredResults = results.map(result => {
    const qualityScore = assessTextQuality(result.text);
    const finalScore = (result.confidence * 0.7) + (qualityScore * 0.3);
    
    return {
      ...result,
      finalScore
    };
  });
  
  // Sort by final score
  scoredResults.sort((a, b) => b.finalScore - a.finalScore);
  
  const bestResult = scoredResults[0];
  console.log(`Selected result from ${bestResult.method} (score: ${bestResult.finalScore.toFixed(1)})`);
  
  return bestResult.text;
};

// Aggressive text cleaning to remove unwanted additions
const aggressiveTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Remove excessive spacing
    .replace(/[ \t]{2,}/g, ' ')
    // Remove excessive line breaks
    .replace(/\n{3,}/g, '\n\n')
    // Remove trailing spaces on lines
    .replace(/[ \t]+$/gm, '')
    // Remove leading/trailing whitespace
    .trim()
    // Remove empty lines at start and end
    .replace(/^\n+/, '')
    .replace(/\n+$/, '');
};
