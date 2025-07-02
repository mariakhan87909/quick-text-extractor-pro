import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { enhancedTextExtraction } from './advancedOCR';
import { preprocessImage, correctRotation } from './imageProcessing';

// Enhanced OCR with multiple extraction strategies and advanced preprocessing
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting enhanced multi-strategy OCR extraction for:', file.name);
  
  onProgress(Math.round(5));
  
  try {
    // Step 1: Advanced image preprocessing with heavy processing
    console.log('Applying advanced image preprocessing...');
    const preprocessedFile = await preprocessImage(file, false); // Use heavy processing
    onProgress(Math.round(15));
    
    // Step 2: Rotation correction
    console.log('Correcting image rotation and skew...');
    const correctedFile = await correctRotation(preprocessedFile);
    onProgress(Math.round(25));
    
    // Step 3: Multiple OCR strategies with enhanced configurations
    console.log('Running multiple advanced OCR strategies...');
    const ocrResults = await performAdvancedOCRStrategies(correctedFile, onProgress, 25, 85);
    
    onProgress(Math.round(90));
    
    // Step 4: Enhanced AI-based extraction as supplement
    console.log('Running enhanced AI extraction...');
    let enhancedText = '';
    try {
      enhancedText = await enhancedTextExtraction(correctedFile);
      console.log('Enhanced extraction result length:', enhancedText.length);
    } catch (error) {
      console.log('Enhanced extraction not available:', error);
    }
    
    // Step 5: Intelligent result combination with confidence scoring
    const finalText = combineResultsIntelligently(ocrResults, enhancedText);
    
    // Step 6: Advanced text validation and structure preservation
    const validatedText = validateExtractedText(finalText);
    
    // Step 7: Final text processing with advanced cleaning
    const cleanedText = advancedTextCleaning(validatedText);

    onProgress(Math.round(100));

    console.log('Final extracted text length:', cleanedText.length);
    console.log('Best OCR confidence:', Math.max(...ocrResults.map(r => r.confidence)));

    if (cleanedText.length === 0) {
      return 'No text could be detected in this image. Please ensure the image contains clear, readable text with good contrast and proper lighting.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('Advanced OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try again with a clearer image or different cropping.');
  }
};

// Enhanced multiple OCR strategies with improved configurations
const performAdvancedOCRStrategies = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; method: string }>> => {
  
  const advancedOcrConfigs = [
    {
      name: 'Ultra High Precision',
      settings: {
        tessedit_pageseg_mode: '3', // Fully automatic page segmentation
        tessedit_ocr_engine_mode: '1', // LSTM only
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '400', // Higher DPI for better accuracy
        tessedit_write_images: '0',
        tessedit_create_hocr: '1',
        tessedit_create_tsv: '1',
        tessedit_do_invert: '0',
        textord_heavy_nr: '1', // Heavy noise reduction
        textord_noise_area_ratio: '0.7',
        classify_enable_learning: '1',
        classify_enable_adaptive_matcher: '1'
      }
    },
    {
      name: 'Document Structure Analysis',
      settings: {
        tessedit_pageseg_mode: '1', // Single text block
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_write_images: '0',
        tessedit_create_hocr: '1',
        textord_noise_area_ratio: '0.5',
        textord_heavy_nr: '1',
        classify_bln_numeric_mode: '1'
      }
    },
    {
      name: 'Multi-Column Text',
      settings: {
        tessedit_pageseg_mode: '2', // Single column
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '350',
        tessedit_write_images: '0',
        textord_tabfind_find_tables: '1',
        textord_tablefind_good_width: '3',
        textord_heavy_nr: '1'
      }
    },
    {
      name: 'Dense Text Processing',
      settings: {
        tessedit_pageseg_mode: '6', // Single uniform block of text
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_write_images: '0',
        textord_noise_area_ratio: '0.3',
        classify_enable_learning: '1'
      }
    },
    {
      name: 'Sparse Text Detection',
      settings: {
        tessedit_pageseg_mode: '11', // SPARSE_TEXT
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_write_images: '0',
        textord_heavy_nr: '0', // Less noise reduction for sparse text
        classify_enable_learning: '1'
      }
    },
    {
      name: 'Legacy Engine Fallback',
      settings: {
        tessedit_pageseg_mode: '3',
        tessedit_ocr_engine_mode: '0', // Legacy engine
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_write_images: '0'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; method: string }> = [];
  const progressStep = (endProgress - startProgress) / advancedOcrConfigs.length;

  for (let i = 0; i < advancedOcrConfigs.length; i++) {
    const config = advancedOcrConfigs[i];
    const configStartProgress = startProgress + (i * progressStep);
    const configEndProgress = startProgress + ((i + 1) * progressStep);
    
    console.log(`Executing advanced OCR config: ${config.name}`);
    
    try {
      const result = await performSingleAdvancedOCR(file, config.settings, onProgress, configStartProgress, configEndProgress);
      
      if (result.text && result.text.length > 0) {
        results.push({
          text: result.text,
          confidence: Math.round(result.confidence),
          method: config.name
        });
        console.log(`${config.name} - confidence: ${Math.round(result.confidence)}%, length: ${result.text.length}`);
      }
      
    } catch (error) {
      console.error(`Advanced OCR config ${config.name} failed:`, error);
    }
  }

  return results;
};

// Enhanced single OCR with better error handling and result extraction
const performSingleAdvancedOCR = async (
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
    
    // Enhanced text extraction with structure preservation
    let extractedText = data.text || '';
    
    // Use HOCR for better structure if available
    if (data.hocr) {
      const hocrText = extractStructuredTextFromHOCR(data.hocr);
      if (hocrText && hocrText.length > extractedText.length * 0.8) {
        extractedText = hocrText;
      }
    }
    
    // Calculate weighted confidence based on multiple factors
    const baseConfidence = data.confidence || 0;
    const textLength = extractedText.length;
    const wordCount = extractedText.split(/\s+/).length;
    
    // Adjust confidence based on text characteristics
    let adjustedConfidence = baseConfidence;
    if (textLength > 50 && wordCount > 10) {
      adjustedConfidence += 10; // Bonus for substantial text
    }
    if (extractedText.match(/[A-Z][a-z]+/g)) {
      adjustedConfidence += 5; // Bonus for proper capitalization
    }
    
    const finalConfidence = Math.min(100, Math.max(0, adjustedConfidence));
    
    onProgress(Math.round(endProgress));
    
    await worker.terminate();
    return { text: extractedText, confidence: finalConfidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('Advanced single OCR attempt failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Enhanced HOCR text extraction with better structure preservation
const extractStructuredTextFromHOCR = (hocr: string): string => {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(hocr, 'text/html');
    
    // Extract paragraphs first, then lines within paragraphs
    const paragraphs = doc.querySelectorAll('.ocr_par');
    const extractedParagraphs: string[] = [];
    
    if (paragraphs.length > 0) {
      paragraphs.forEach(paragraph => {
        const lines = paragraph.querySelectorAll('.ocr_line');
        const paragraphLines: string[] = [];
        
        lines.forEach(line => {
          const words = line.querySelectorAll('.ocrx_word');
          const lineText = Array.from(words)
            .map(word => word.textContent?.trim())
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
      // Fallback to line-by-line extraction
      const lines = doc.querySelectorAll('.ocr_line');
      const extractedLines: string[] = [];
      
      lines.forEach(line => {
        const words = line.querySelectorAll('.ocrx_word');
        const lineText = Array.from(words)
          .map(word => word.textContent?.trim())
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

// Intelligent result combination with advanced scoring
const combineResultsIntelligently = (
  ocrResults: Array<{ text: string; confidence: number; method: string }>,
  enhancedText: string
): string => {
  if (ocrResults.length === 0) return enhancedText;
  
  // Sort by confidence and apply additional scoring
  const scoredResults = ocrResults.map(result => {
    const textLength = result.text.length;
    const wordCount = result.text.split(/\s+/).length;
    const hasProperStructure = result.text.includes('\n') && wordCount > 10;
    
    // Calculate composite score
    let compositeScore = result.confidence;
    compositeScore += Math.min(20, textLength / 10); // Length bonus (max 20 points)
    compositeScore += Math.min(10, wordCount / 2); // Word count bonus (max 10 points)
    compositeScore += hasProperStructure ? 15 : 0; // Structure bonus
    
    return { ...result, compositeScore };
  }).sort((a, b) => b.compositeScore - a.compositeScore);
  
  // Use the best result if it has high confidence
  if (scoredResults[0].compositeScore > 90) {
    console.log(`Using high-confidence result from ${scoredResults[0].method} (score: ${scoredResults[0].compositeScore.toFixed(1)})`);
    return scoredResults[0].text;
  }
  
  // Combine top results intelligently
  const topResults = scoredResults.filter(result => result.compositeScore > 60).slice(0, 3);
  if (topResults.length > 1) {
    console.log('Combining multiple good results...');
    return findBestCombinedText(topResults);
  }
  
  // Use the best single result or enhanced text
  const bestResult = scoredResults[0].text;
  return bestResult.length > enhancedText.length ? bestResult : enhancedText || bestResult;
};

// Enhanced text combination logic
const findBestCombinedText = (results: Array<{ text: string; confidence: number; method: string; compositeScore: number }>): string => {
  // Find the result with the best balance of confidence and length
  const bestResult = results.reduce((best, current) => {
    const bestScore = best.compositeScore;
    const currentScore = current.compositeScore;
    return currentScore > bestScore ? current : best;
  });
  
  // Check if other results contain significantly more text
  const longestResult = results.reduce((longest, current) => {
    return current.text.length > longest.text.length ? current : longest;
  });
  
  // If the longest result is significantly longer and has decent confidence, prefer it
  if (longestResult.text.length > bestResult.text.length * 1.3 && longestResult.compositeScore > 70) {
    console.log(`Using longer result from ${longestResult.method} due to significant length advantage`);
    return longestResult.text;
  }
  
  return bestResult.text;
};

// Advanced text cleaning with structure preservation
const advancedTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  // Advanced text cleaning pipeline
  let cleanedText = text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Fix common OCR character mistakes
    .replace(/[|]/g, 'l')
    .replace(/[0O]/g, (match, offset, string) => {
      // Context-aware O/0 correction
      const before = string.charAt(offset - 1);
      const after = string.charAt(offset + 1);
      if (/[a-zA-Z]/.test(before) || /[a-zA-Z]/.test(after)) {
        return 'O';
      }
      return match;
    })
    // Remove excessive spacing but preserve intentional formatting
    .replace(/[ \t]{3,}/g, '  ')
    // Clean up line breaks - preserve paragraph structure
    .replace(/\n{4,}/g, '\n\n\n')
    // Remove trailing spaces from lines
    .replace(/[ \t]+$/gm, '')
    // Clean up obvious artifacts
    .replace(/^\s*[^\w\s\n.,!?;:()\-'"]{1,2}\s*$/gm, '') // Remove lines with just special chars
    .trim();

  // Advanced line filtering
  const lines = cleanedText.split('\n');
  const filteredLines = lines.filter(line => {
    const trimmed = line.trim();
    
    // Keep empty lines for structure
    if (trimmed.length === 0) return true;
    
    // Remove obvious noise lines
    if (trimmed.length === 1 && !/[a-zA-Z0-9.,!?]/.test(trimmed)) return false;
    if (trimmed.length <= 2 && /^[^\w\s]+$/.test(trimmed)) return false;
    
    // Keep meaningful content
    return true;
  });

  return filteredLines.join('\n').trim();
};
