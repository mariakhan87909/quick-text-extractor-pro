
import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { multiModalExtraction } from './advancedAI';
import { preprocessImage, correctRotation } from './imageProcessing';

// Optimized OCR with faster processing and better results
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting optimized OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Step 1: Light preprocessing for speed
    console.log('Applying light preprocessing...');
    const preprocessedFile = await preprocessImage(file, true); // Light processing
    onProgress(15);
    
    // Step 2: Parallel processing - AI and traditional OCR
    console.log('Running parallel extraction...');
    const [aiResult, ocrResults] = await Promise.all([
      // AI extraction with timeout
      Promise.race([
        multiModalExtraction(preprocessedFile),
        new Promise<string>(resolve => setTimeout(() => resolve(''), 10000))
      ]),
      // Fast OCR strategies
      performOptimizedOCR(preprocessedFile, onProgress, 15, 85)
    ]);
    
    onProgress(90);
    
    // Step 3: Intelligent result selection
    const finalText = selectBestResult(ocrResults, aiResult);
    
    // Step 4: Final validation and cleaning
    const validatedText = validateExtractedText(finalText);
    const cleanedText = quickTextCleaning(validatedText);

    onProgress(100);

    console.log('Optimized OCR completed - text length:', cleanedText.length);

    if (cleanedText.length === 0) {
      return 'No text could be detected in this image. Please ensure the image contains clear, readable text.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('Optimized OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try again with a clearer image.');
  }
};

// Optimized OCR with focused strategies
const performOptimizedOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; method: string }>> => {
  
  const fastConfigs = [
    {
      name: 'High-Speed Mixed Content',
      settings: {
        tessedit_pageseg_mode: '6',
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;:()[]{}+-=/*%@#$^&*_|\\~`"\' \n\t',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        classify_bln_numeric_mode: '1'
      }
    },
    {
      name: 'Digit-Optimized Fast',
      settings: {
        tessedit_pageseg_mode: '8',
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;: ',
        user_defined_dpi: '300',
        classify_bln_numeric_mode: '1'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; method: string }> = [];
  const progressStep = (endProgress - startProgress) / fastConfigs.length;

  for (let i = 0; i < fastConfigs.length; i++) {
    const config = fastConfigs[i];
    const configProgress = startProgress + ((i + 1) * progressStep);
    
    try {
      const result = await performSingleOCR(file, config.settings);
      
      if (result.text && result.text.length > 0) {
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

// Single OCR execution optimized for speed
const performSingleOCR = async (
  file: File,
  settings: Record<string, string>
): Promise<{ text: string; confidence: number }> => {
  const worker = await Tesseract.createWorker('eng');
  
  try {
    await worker.setParameters(settings);
    
    const { data } = await worker.recognize(file);
    
    let extractedText = data.text || '';
    
    // Fast character corrections
    extractedText = applyFastCorrections(extractedText);
    
    // Enhanced confidence calculation
    const baseConfidence = data.confidence || 0;
    const qualityBonus = calculateTextQuality(extractedText);
    const finalConfidence = Math.min(100, Math.max(0, baseConfidence + qualityBonus));
    
    await worker.terminate();
    return { text: extractedText, confidence: finalConfidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('OCR attempt failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Fast character corrections for common OCR mistakes
const applyFastCorrections = (text: string): string => {
  return text
    // Common digit corrections
    .replace(/(?<![a-zA-Z])[oO0](?=\d|$|\s)/g, '0')
    .replace(/(?<=\d|^|\s)[oO](?=\d|$|\s)/g, '0')
    .replace(/(?<![a-zA-Z])[lI|1](?=\d|$|\s)/g, '1')
    .replace(/(?<=\d|^|\s)[lI|](?=\d|$|\s)/g, '1')
    .replace(/(?<![a-zA-Z])[S5](?=\d|$|\s)/g, '5')
    .replace(/(?<=\d|^|\s)[S](?=\d|$|\s)/g, '5')
    .replace(/(?<![a-zA-Z])[G6](?=\d|$|\s)/g, '6')
    .replace(/(?<=\d|^|\s)[G](?=\d|$|\s)/g, '6')
    .replace(/(?<![a-zA-Z])[Z2](?=\d|$|\s)/g, '2')
    .replace(/(?<=\d|^|\s)[Z](?=\d|$|\s)/g, '2')
    // Common character fixes
    .replace(/rn/g, 'm')
    .replace(/\|\/\|/g, 'M');
};

// Quick text quality assessment
const calculateTextQuality = (text: string): number => {
  let bonus = 0;
  
  // Digit accuracy bonus
  const digitCount = (text.match(/\d/g) || []).length;
  if (digitCount > 0) bonus += Math.min(8, digitCount);
  
  // Structure indicators
  if (text.includes('\n')) bonus += 3;
  if (/[.,;:!?]/.test(text)) bonus += 2;
  if (text.length > 30) bonus += 3;
  if (/\d{2,}/.test(text)) bonus += 4;
  
  return Math.min(15, bonus);
};

// Optimized result selection
const selectBestResult = (
  ocrResults: Array<{ text: string; confidence: number; method: string }>,
  aiText: string
): string => {
  const allResults: Array<{ text: string; score: number; source: string }> = [];
  
  // Add OCR results
  ocrResults.forEach(result => {
    const score = result.confidence + calculateTextQuality(result.text);
    allResults.push({
      text: result.text,
      score: score,
      source: result.method
    });
  });
  
  // Add AI result with priority for complex content
  if (aiText && aiText.length > 0) {
    const aiScore = 85 + calculateTextQuality(aiText);
    allResults.push({
      text: aiText,
      score: aiScore,
      source: 'AI OCR'
    });
  }
  
  if (allResults.length === 0) return '';
  
  // Return highest scored result
  allResults.sort((a, b) => b.score - a.score);
  const bestResult = allResults[0];
  
  console.log(`Selected result from ${bestResult.source} (score: ${bestResult.score.toFixed(1)})`);
  return bestResult.text;
};

// Quick text cleaning
const quickTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]{3,}/g, '  ')
    .replace(/\n{4,}/g, '\n\n\n')
    .replace(/[ \t]+$/gm, '')
    .trim();
};
