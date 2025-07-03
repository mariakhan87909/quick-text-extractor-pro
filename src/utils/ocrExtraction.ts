
import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { enhancedTextExtraction } from './advancedOCR';
import { multiModalExtraction } from './advancedAI';
import { preprocessImage, correctRotation } from './imageProcessing';

// Enhanced OCR with AI integration for complex images
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting AI-enhanced OCR extraction for:', file.name);
  
  onProgress(Math.round(5));
  
  try {
    // Step 1: Advanced preprocessing
    console.log('Applying advanced preprocessing...');
    const preprocessedFile = await preprocessImage(file, false);
    onProgress(Math.round(10));
    
    // Step 2: Rotation correction
    console.log('Correcting image orientation...');
    const correctedFile = await correctRotation(preprocessedFile);
    onProgress(Math.round(15));
    
    // Step 3: Multi-modal AI extraction (new approach)
    console.log('Running multi-modal AI extraction...');
    let aiExtractedText = '';
    try {
      aiExtractedText = await multiModalExtraction(correctedFile);
      onProgress(Math.round(35));
    } catch (error) {
      console.log('Multi-modal AI extraction failed:', error);
    }
    
    // Step 4: Traditional OCR with multiple strategies
    console.log('Running enhanced Tesseract OCR strategies...');
    const ocrResults = await performEnhancedOCR(correctedFile, onProgress, 35, 75);
    
    // Step 5: Legacy enhanced extraction
    console.log('Running legacy enhanced extraction...');
    let legacyEnhancedText = '';
    try {
      legacyEnhancedText = await enhancedTextExtraction(correctedFile);
      onProgress(Math.round(85));
    } catch (error) {
      console.log('Legacy enhanced extraction failed:', error);
    }
    
    // Step 6: Intelligent result combination
    const finalText = intelligentResultCombination(ocrResults, aiExtractedText, legacyEnhancedText);
    
    // Step 7: Final validation and cleaning
    const validatedText = validateExtractedText(finalText);
    const cleanedText = advancedTextCleaning(validatedText);

    onProgress(Math.round(100));

    console.log('AI-enhanced OCR completed - text length:', cleanedText.length);
    console.log('Best confidence achieved:', Math.max(...ocrResults.map(r => r.confidence)));

    if (cleanedText.length === 0) {
      return 'No text could be detected in this image. Please ensure the image contains clear, readable text with good contrast and proper lighting.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('AI-enhanced OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try again with a clearer image or different cropping.');
  }
};

// Enhanced OCR with better digit recognition
const performEnhancedOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; method: string }>> => {
  
  const enhancedConfigs = [
    {
      name: 'AI-Optimized Digit Recognition',
      settings: {
        tessedit_pageseg_mode: '8',
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;:()[]{}+-=/*%@#$^&*_|\\~`"\' \n\t',
        preserve_interword_spaces: '1',
        user_defined_dpi: '450',
        classify_bln_numeric_mode: '1',
        numeric_punctuation: '.,:-',
        tessedit_zero_rejection: '0',
        classify_enable_learning: '1',
        classify_enable_adaptive_matcher: '1'
      }
    },
    {
      name: 'Complex Document Specialist',
      settings: {
        tessedit_pageseg_mode: '3',
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '400',
        textord_heavy_nr: '1',
        textord_noise_area_ratio: '0.3',
        classify_enable_learning: '1',
        tessedit_zero_rejection: '0',
        textord_tabfind_find_tables: '1'
      }
    },
    {
      name: 'High-Precision Mixed Content',
      settings: {
        tessedit_pageseg_mode: '6',
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '500',
        classify_bln_numeric_mode: '1',
        tessedit_zero_rejection: '0',
        textord_noise_area_ratio: '0.2',
        classify_enable_adaptive_matcher: '1'
      }
    },
    {
      name: 'Sparse Text Handler',
      settings: {
        tessedit_pageseg_mode: '11',
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '350',
        textord_heavy_nr: '0',
        tessedit_zero_rejection: '0',
        textord_noise_area_ratio: '0.5'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; method: string }> = [];
  const progressStep = (endProgress - startProgress) / enhancedConfigs.length;

  for (let i = 0; i < enhancedConfigs.length; i++) {
    const config = enhancedConfigs[i];
    const configStartProgress = startProgress + (i * progressStep);
    const configEndProgress = startProgress + ((i + 1) * progressStep);
    
    console.log(`Executing enhanced OCR: ${config.name}`);
    
    try {
      const result = await performSingleEnhancedOCR(file, config.settings, onProgress, configStartProgress, configEndProgress);
      
      if (result.text && result.text.length > 0) {
        results.push({
          text: result.text,
          confidence: Math.round(result.confidence),
          method: config.name
        });
        console.log(`${config.name} - confidence: ${Math.round(result.confidence)}%, length: ${result.text.length}`);
      }
      
    } catch (error) {
      console.error(`Enhanced OCR ${config.name} failed:`, error);
    }
  }

  return results;
};

// Single OCR execution with enhanced processing
const performSingleEnhancedOCR = async (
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
    
    let extractedText = data.text || '';
    
    // Apply comprehensive digit and character corrections
    extractedText = applyComprehensiveCorrections(extractedText);
    
    // Enhanced structure extraction
    if (data.hocr) {
      const hocrText = extractEnhancedTextFromHOCR(data.hocr);
      if (hocrText && hocrText.length > extractedText.length * 0.8) {
        extractedText = hocrText;
      }
    }
    
    // Enhanced confidence calculation
    const baseConfidence = data.confidence || 0;
    const qualityBonus = calculateTextQualityBonus(extractedText);
    const finalConfidence = Math.min(100, Math.max(0, baseConfidence + qualityBonus));
    
    onProgress(Math.round(endProgress));
    
    await worker.terminate();
    return { text: extractedText, confidence: finalConfidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('Enhanced OCR attempt failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Comprehensive character corrections including common OCR mistakes
const applyComprehensiveCorrections = (text: string): string => {
  return text
    // Digit corrections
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
    .replace(/(?<![a-zA-Z])[g9](?=\d|$|\s)/g, '9')
    .replace(/(?<=\d|^|\s)[g](?=\d|$|\s)/g, '9')
    .replace(/(?<![a-zA-Z])[h4](?=\d|$|\s)/g, '4')
    .replace(/(?<=\d|^|\s)[h](?=\d|$|\s)/g, '4')
    .replace(/(?<![a-zA-Z])[B8](?=\d|$|\s)/g, '8')
    .replace(/(?<=\d|^|\s)[B](?=\d|$|\s)/g, '8')
    .replace(/(?<![a-zA-Z])[T7](?=\d|$|\s)/g, '7')
    .replace(/(?<=\d|^|\s)[T](?=\d|$|\s)/g, '7')
    .replace(/(?<![a-zA-Z])[E3](?=\d|$|\s)/g, '3')
    .replace(/(?<=\d|^|\s)[E](?=\d|$|\s)/g, '3')
    // Common character misrecognitions
    .replace(/rn/g, 'm')
    .replace(/\|\/\|/g, 'M')
    .replace(/\|\||ll/g, 'H')
    .replace(/c\|/g, 'd')
    .replace(/\)\(/g, 'o');
};

// Enhanced HOCR extraction with better structure preservation
const extractEnhancedTextFromHOCR = (hocr: string): string => {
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
              return applyComprehensiveCorrections(wordText);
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
      const lines = doc.querySelectorAll('.ocr_line');
      const extractedLines: string[] = [];
      
      lines.forEach(line => {
        const words = line.querySelectorAll('.ocrx_word');
        const lineText = Array.from(words)
          .map(word => {
            let wordText = word.textContent?.trim() || '';
            return applyComprehensiveCorrections(wordText);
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
    console.error('Enhanced HOCR parsing failed:', error);
    return '';
  }
};

// Calculate text quality bonus for confidence adjustment
const calculateTextQualityBonus = (text: string): number => {
  let bonus = 0;
  
  // Digit accuracy bonus
  const digitCount = (text.match(/\d/g) || []).length;
  if (digitCount > 0) {
    bonus += Math.min(10, digitCount);
  }
  
  // Structure bonus
  if (text.includes('\n')) bonus += 5;
  if (/[.,;:!?]/.test(text)) bonus += 3;
  if (text.length > 50) bonus += 5;
  if (/[A-Z][a-z]+/.test(text)) bonus += 3;
  
  // Pattern recognition bonus
  if (/\d{2,}/.test(text)) bonus += 5;
  if (/\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/.test(text)) bonus += 8;
  if (/[a-zA-Z]+\d+|\d+[a-zA-Z]+/.test(text)) bonus += 5;
  
  return Math.min(20, bonus);
};

// Intelligent combination of all extraction results
const intelligentResultCombination = (
  ocrResults: Array<{ text: string; confidence: number; method: string }>,
  aiText: string,
  legacyText: string
): string => {
  const allResults: Array<{ text: string; score: number; source: string }> = [];
  
  // Add OCR results with scoring
  ocrResults.forEach(result => {
    const lengthBonus = Math.min(20, result.text.length / 10);
    const qualityBonus = calculateTextQualityBonus(result.text);
    const score = result.confidence + lengthBonus + qualityBonus;
    
    allResults.push({
      text: result.text,
      score: score,
      source: result.method
    });
  });
  
  // Add AI result with high priority for complex images
  if (aiText && aiText.length > 0) {
    const aiScore = 90 + calculateTextQualityBonus(aiText);
    allResults.push({
      text: aiText,
      score: aiScore,
      source: 'AI Multi-Modal'
    });
  }
  
  // Add legacy result
  if (legacyText && legacyText.length > 0) {
    const legacyScore = 75 + calculateTextQualityBonus(legacyText);
    allResults.push({
      text: legacyText,
      score: legacyScore,
      source: 'Legacy Enhanced'
    });
  }
  
  if (allResults.length === 0) {
    return '';
  }
  
  // Sort by score and return best result
  allResults.sort((a, b) => b.score - a.score);
  
  const bestResult = allResults[0];
  console.log(`Using best result from ${bestResult.source} (score: ${bestResult.score.toFixed(1)})`);
  
  return bestResult.text;
};

// Advanced text cleaning with structure preservation
const advancedTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  let cleanedText = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]{3,}/g, '  ')
    .replace(/\n{4,}/g, '\n\n\n')
    .replace(/[ \t]+$/gm, '')
    .trim();

  const lines = cleanedText.split('\n');
  const filteredLines = lines.filter(line => {
    const trimmed = line.trim();
    
    if (trimmed.length === 0) return true;
    if (/\d/.test(trimmed)) return true;
    if (trimmed.length === 1 && !/[a-zA-Z0-9.,!?]/.test(trimmed)) return false;
    if (trimmed.length <= 2 && /^[^\w\s]+$/.test(trimmed)) return false;
    
    return true;
  });

  return filteredLines.join('\n').trim();
};
