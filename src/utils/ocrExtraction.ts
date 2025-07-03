import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { multiModalExtraction } from './advancedAI';
import { preprocessImage, correctRotation } from './imageProcessing';

// Enhanced OCR with comprehensive text detection
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting comprehensive OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Step 1: Comprehensive preprocessing for all text types
    console.log('Applying comprehensive preprocessing...');
    const preprocessedFile = await preprocessImage(file, false); // Use full processing
    onProgress(15);
    
    // Step 2: Multiple OCR strategies with enhanced detection
    console.log('Running comprehensive OCR strategies...');
    const ocrResults = await performComprehensiveOCR(preprocessedFile, onProgress, 15, 85);
    
    onProgress(90);
    
    // Step 3: Intelligent result combination
    const bestResult = combineAndCleanResults(ocrResults);
    const validatedText = validateExtractedText(bestResult);

    onProgress(100);

    console.log('OCR completed - extracted text length:', validatedText.length);

    if (validatedText.length === 0) {
      return 'No text could be detected in the image. Please ensure the image is clear and contains readable text.';
    }

    return validatedText;
    
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }
};

// Comprehensive OCR with multiple detection modes
const performComprehensiveOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; method: string }>> => {
  
  const ocrConfigs = [
    {
      name: 'Complete Document Scan',
      settings: {
        tessedit_pageseg_mode: '1', // Automatic page segmentation with OSD
        tessedit_ocr_engine_mode: '1', // Neural nets LSTM
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;:()[]{}+-=/*%@#$^&*_|\\~`"\' \n\t',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_unrej_any_wd: '1',
        load_system_dawg: '1',
        load_freq_dawg: '1',
        load_unambig_dawg: '1',
        load_punc_dawg: '1',
        load_number_dawg: '1',
        classify_bln_numeric_mode: '0'
      }
    },
    {
      name: 'Single Text Block Mode',
      settings: {
        tessedit_pageseg_mode: '6', // Uniform block of text
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;: ',
        user_defined_dpi: '300',
        preserve_interword_spaces: '1',
        tessedit_unrej_any_wd: '1'
      }
    },
    {
      name: 'Sparse Text Mode',
      settings: {
        tessedit_pageseg_mode: '11', // Sparse text
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;: ',
        user_defined_dpi: '300',
        preserve_interword_spaces: '1',
        tessedit_unrej_any_wd: '1',
        load_system_dawg: '1'
      }
    },
    {
      name: 'Raw Line Mode',
      settings: {
        tessedit_pageseg_mode: '13', // Raw line (no assumptions)
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;: ',
        user_defined_dpi: '300',
        preserve_interword_spaces: '1'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; method: string }> = [];
  const progressStep = (endProgress - startProgress) / ocrConfigs.length;

  for (let i = 0; i < ocrConfigs.length; i++) {
    const config = ocrConfigs[i];
    const configProgress = startProgress + ((i + 1) * progressStep);
    
    try {
      const result = await performEnhancedOCR(file, config.settings);
      
      if (result.text && result.text.trim().length > 0) {
        results.push({
          text: result.text,
          confidence: result.confidence,
          method: config.name
        });
        console.log(`${config.name} - confidence: ${Math.round(result.confidence)}%, length: ${result.text.length}`);
      }
      
      onProgress(configProgress);
      
    } catch (error) {
      console.error(`OCR ${config.name} failed:`, error);
    }
  }

  return results;
};

// Enhanced OCR execution with better detection
const performEnhancedOCR = async (
  file: File,
  settings: Record<string, string>
): Promise<{ text: string; confidence: number }> => {
  const worker = await Tesseract.createWorker('eng');
  
  try {
    await worker.setParameters(settings);
    
    const { data } = await worker.recognize(file);
    
    let extractedText = data.text || '';
    
    // Apply intelligent character corrections
    extractedText = applyIntelligentCorrections(extractedText);
    
    // Calculate confidence based on text quality and completeness
    const baseConfidence = data.confidence || 0;
    const qualityScore = assessTextCompleteness(extractedText);
    const finalConfidence = Math.min(100, Math.max(0, (baseConfidence * 0.7) + (qualityScore * 0.3)));
    
    await worker.terminate();
    return { text: extractedText, confidence: finalConfidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('Enhanced OCR failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Intelligent character corrections with context awareness
const applyIntelligentCorrections = (text: string): string => {
  console.log('Applying intelligent character corrections...');
  
  return text
    // Fix specific common misrecognitions first
    .replace(/\b6ank\b/gi, 'Bank')
    .replace(/\bBan6\b/gi, 'Bank')
    .replace(/\b8ank\b/gi, 'Bank')
    .replace(/\bT0\b/g, 'To')
    .replace(/\bt0\b/g, 'to')
    .replace(/\bU8L\b/gi, 'UBL')
    .replace(/\bU6L\b/gi, 'UBL')
    .replace(/\bU5L\b/gi, 'UBL')
    
    // Fix digit-letter confusion in proper nouns and common words
    .replace(/\b([A-Z][a-z]*)6([a-z]*)\b/g, '$1G$2')
    .replace(/\b([A-Z][a-z]*)5([a-z]*)\b/g, '$1S$2')
    .replace(/\b([A-Z][a-z]*)0([a-z]*)\b/g, '$1O$2')
    .replace(/\b([A-Z][a-z]*)1([a-z]*)\b/g, '$1l$2')
    .replace(/\b([A-Z][a-z]*)8([a-z]*)\b/g, '$1B$2')
    
    // Fix at word boundaries for common words
    .replace(/\b6([a-z]{2,})\b/g, 'G$1')
    .replace(/\b5([a-z]{2,})\b/g, 'S$1')
    .replace(/\b0([a-z]{2,})\b/g, 'O$1')
    .replace(/\b1([a-z]{2,})\b/g, 'l$1')
    .replace(/\b8([a-z]{2,})\b/g, 'B$1')
    
    // Fix common word patterns
    .replace(/\bTh3\b/g, 'The')
    .replace(/\bth3\b/g, 'the')
    .replace(/\bF0r\b/g, 'For')
    .replace(/\bf0r\b/g, 'for')
    .replace(/\b0f\b/g, 'of')
    .replace(/\b1n\b/g, 'in')
    .replace(/\b1s\b/g, 'is')
    .replace(/\b1t\b/g, 'it')
    
    // Clean up spacing
    .replace(/\s+/g, ' ')
    .trim();
};

// Assess text completeness and quality
const assessTextCompleteness = (text: string): number => {
  let score = 60; // Base score
  
  // Bonus for having proper structure
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  if (lines.length > 1) score += 10;
  
  // Bonus for having mixed case (proper nouns, etc.)
  if (/[A-Z]/.test(text) && /[a-z]/.test(text)) score += 10;
  
  // Bonus for having numbers in proper context
  const numbers = text.match(/\b\d+\b/g) || [];
  score += Math.min(15, numbers.length * 3);
  
  // Bonus for having complete words
  const words = text.match(/\b[A-Za-z]{2,}\b/g) || [];
  score += Math.min(15, words.length * 2);
  
  // Penalty for obvious errors
  const suspiciousPatterns = text.match(/[0-9][A-Za-z][0-9]|[A-Za-z][0-9][A-Za-z]/g) || [];
  score -= suspiciousPatterns.length * 5;
  
  return Math.max(0, Math.min(100, score));
};

// Combine and clean multiple OCR results
const combineAndCleanResults = (
  results: Array<{ text: string; confidence: number; method: string }>
): string => {
  if (results.length === 0) return '';
  
  console.log('Combining results from', results.length, 'OCR methods');
  
  // Score each result based on completeness and confidence
  const scoredResults = results.map(result => {
    const completenessScore = assessTextCompleteness(result.text);
    const lengthScore = Math.min(100, result.text.length * 0.5);
    const finalScore = (result.confidence * 0.4) + (completenessScore * 0.4) + (lengthScore * 0.2);
    
    return {
      ...result,
      finalScore,
      completenessScore
    };
  });
  
  // Sort by final score
  scoredResults.sort((a, b) => b.finalScore - a.finalScore);
  
  const bestResult = scoredResults[0];
  console.log(`Selected result from ${bestResult.method} (score: ${bestResult.finalScore.toFixed(1)}, completeness: ${bestResult.completenessScore})`);
  
  let combinedText = bestResult.text;
  
  // Try to merge with other results to fill gaps
  for (let i = 1; i < Math.min(3, scoredResults.length); i++) {
    const otherResult = scoredResults[i];
    combinedText = mergeTextResults(combinedText, otherResult.text);
  }
  
  return cleanFinalText(combinedText);
};

// Merge two text results to fill gaps
const mergeTextResults = (primary: string, secondary: string): string => {
  const primaryWords = primary.split(/\s+/).filter(w => w.length > 0);
  const secondaryWords = secondary.split(/\s+/).filter(w => w.length > 0);
  
  // If primary is significantly shorter, prefer secondary
  if (secondaryWords.length > primaryWords.length * 1.5) {
    return secondary;
  }
  
  // Otherwise, stick with primary but try to add missing short words
  let result = primary;
  
  // Look for short important words that might be missing
  const importantShortWords = ['To', 'Bank', 'UBL', 'PKR', 'USD', 'EUR'];
  
  for (const word of importantShortWords) {
    if (!primary.includes(word) && secondary.includes(word)) {
      // Try to add the missing word in appropriate position
      result = secondary; // For now, prefer the one with more complete info
      break;
    }
  }
  
  return result;
};

// Final text cleaning
const cleanFinalText = (text: string): string => {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+$/gm, '')
    .trim()
    .replace(/^\n+/, '')
    .replace(/\n+$/, '');
};
