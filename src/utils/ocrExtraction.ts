
import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { enhancedTextExtraction } from './advancedOCR';
import { preprocessImage, correctRotation } from './imageProcessing';

// Advanced OCR with multiple extraction strategies and preprocessing
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting advanced multi-strategy OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Step 1: Advanced image preprocessing
    console.log('Preprocessing image for optimal OCR...');
    const preprocessedFile = await preprocessImage(file, false); // Use heavy processing
    onProgress(15);
    
    // Step 2: Rotation correction
    console.log('Correcting image rotation...');
    const correctedFile = await correctRotation(preprocessedFile);
    onProgress(25);
    
    // Step 3: Multiple OCR strategies with the preprocessed image
    console.log('Running multiple OCR strategies...');
    const ocrResults = await performMultipleOCRStrategies(correctedFile, onProgress, 25, 80);
    
    onProgress(85);
    
    // Step 4: Enhanced AI-based extraction as supplement
    console.log('Running enhanced AI extraction...');
    let enhancedText = '';
    try {
      enhancedText = await enhancedTextExtraction(correctedFile);
      console.log('Enhanced extraction result length:', enhancedText.length);
    } catch (error) {
      console.log('Enhanced extraction not available:', error);
    }
    
    onProgress(90);
    
    // Step 5: Intelligent result combination
    const finalText = combineResults(ocrResults, enhancedText);
    
    // Step 6: Advanced text validation and cleaning
    const validatedText = validateExtractedText(finalText);
    
    onProgress(95);
    
    // Step 7: Final text processing with structure preservation
    const cleanedText = preserveTextStructure(validatedText);

    onProgress(100);

    console.log('Final extracted text length:', cleanedText.length);
    console.log('Best OCR confidence:', Math.max(...ocrResults.map(r => r.confidence)));

    if (cleanedText.length === 0) {
      return 'No text could be detected in this image. Please ensure the image contains clear, readable text with good contrast and lighting.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('Complete OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try again with a clearer image.');
  }
};

// Enhanced multiple OCR strategies with different configurations
const performMultipleOCRStrategies = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; method: string }>> => {
  
  const ocrConfigs = [
    {
      name: 'High Precision Text',
      settings: {
        tessedit_pageseg_mode: '1', // Single text block
        tessedit_ocr_engine_mode: '1', // LSTM_ONLY
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_write_images: '0',
        tessedit_create_hocr: '1', // Enable HOCR for better structure
        tessedit_create_tsv: '1', // Enable TSV for detailed analysis
      }
    },
    {
      name: 'Document Analysis',
      settings: {
        tessedit_pageseg_mode: '3', // AUTO
        tessedit_ocr_engine_mode: '1', // LSTM_ONLY
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_write_images: '0',
        tessedit_create_hocr: '1',
      }
    },
    {
      name: 'Single Column Text',
      settings: {
        tessedit_pageseg_mode: '4', // Single column
        tessedit_ocr_engine_mode: '1', // LSTM_ONLY
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_write_images: '0',
      }
    },
    {
      name: 'Single Block Vertical',
      settings: {
        tessedit_pageseg_mode: '5', // Single vertical block
        tessedit_ocr_engine_mode: '1', // LSTM_ONLY
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
      }
    },
    {
      name: 'Single Uniform Block',
      settings: {
        tessedit_pageseg_mode: '6', // Single uniform block
        tessedit_ocr_engine_mode: '1', // LSTM_ONLY
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
      }
    },
    {
      name: 'Sparse Text Detection',
      settings: {
        tessedit_pageseg_mode: '11', // SPARSE_TEXT
        tessedit_ocr_engine_mode: '1', // LSTM_ONLY
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; method: string }> = [];
  const progressStep = (endProgress - startProgress) / ocrConfigs.length;

  for (let i = 0; i < ocrConfigs.length; i++) {
    const config = ocrConfigs[i];
    const configStartProgress = startProgress + (i * progressStep);
    const configEndProgress = startProgress + ((i + 1) * progressStep);
    
    console.log(`Trying advanced OCR config: ${config.name}`);
    
    try {
      const result = await performAdvancedSingleOCR(file, config.settings, onProgress, configStartProgress, configEndProgress);
      
      if (result.text && result.text.length > 0) {
        results.push({
          text: result.text,
          confidence: result.confidence,
          method: config.name
        });
        console.log(`${config.name} result: confidence ${result.confidence}, length ${result.text.length}`);
      }
      
    } catch (error) {
      console.error(`OCR config ${config.name} failed:`, error);
    }
  }

  return results;
};

// Enhanced single OCR with better error handling and structure preservation
const performAdvancedSingleOCR = async (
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
    
    // Extract text with better structure preservation
    let extractedText = data.text || '';
    
    // If HOCR is available, use it for better structure
    if (data.hocr) {
      extractedText = extractTextFromHOCR(data.hocr);
    }
    
    // Use confidence from the main data object
    let confidence = data.confidence || 0;
    
    // Try to get paragraph-level confidence if available
    if (data.paragraphs && data.paragraphs.length > 0) {
      const paragraphConfidences = data.paragraphs
        .map(paragraph => paragraph.confidence)
        .filter(conf => conf > 0);
      if (paragraphConfidences.length > 0) {
        confidence = paragraphConfidences.reduce((sum, conf) => sum + conf, 0) / paragraphConfidences.length;
      }
    }
    
    onProgress(endProgress);
    
    await worker.terminate();
    return { text: extractedText, confidence: confidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('Advanced single OCR attempt failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Extract structured text from HOCR
const extractTextFromHOCR = (hocr: string): string => {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(hocr, 'text/html');
    
    // Extract text line by line to preserve structure
    const lines = doc.querySelectorAll('.ocr_line');
    const extractedLines: string[] = [];
    
    lines.forEach(line => {
      const words = line.querySelectorAll('.ocrx_word');
      const lineText = Array.from(words).map(word => word.textContent?.trim()).filter(text => text).join(' ');
      if (lineText) {
        extractedLines.push(lineText);
      }
    });
    
    return extractedLines.join('\n');
  } catch (error) {
    console.error('HOCR parsing failed:', error);
    return '';
  }
};

// Intelligent result combination
const combineResults = (
  ocrResults: Array<{ text: string; confidence: number; method: string }>,
  enhancedText: string
): string => {
  if (ocrResults.length === 0) return enhancedText;
  
  // Sort by confidence
  const sortedResults = ocrResults.sort((a, b) => b.confidence - a.confidence);
  
  // If the best result has high confidence, use it
  if (sortedResults[0].confidence > 85) {
    console.log(`Using high-confidence result from ${sortedResults[0].method}`);
    return sortedResults[0].text;
  }
  
  // If multiple results have similar confidence, combine them intelligently
  const goodResults = sortedResults.filter(result => result.confidence > 60);
  if (goodResults.length > 1) {
    console.log('Combining multiple good results...');
    return findBestCombinedText(goodResults);
  }
  
  // Use the best single result
  return sortedResults[0].text || enhancedText;
};

// Find the best combined text from multiple results
const findBestCombinedText = (results: Array<{ text: string; confidence: number; method: string }>): string => {
  // Simple approach: use the longest text with decent confidence
  const bestResult = results.reduce((best, current) => {
    const bestScore = best.confidence * Math.log(best.text.length + 1);
    const currentScore = current.confidence * Math.log(current.text.length + 1);
    return currentScore > bestScore ? current : best;
  });
  
  return bestResult.text;
};

// Preserve text structure and formatting
const preserveTextStructure = (text: string): string => {
  if (!text || text.trim().length === 0) {
    return '';
  }

  // Advanced text cleaning that preserves structure
  let cleanedText = text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Remove excessive spacing but preserve intentional formatting
    .replace(/[ \t]{2,}/g, ' ')
    // Clean up line breaks - allow up to 2 consecutive newlines for paragraph breaks
    .replace(/\n{3,}/g, '\n\n')
    // Remove trailing spaces from lines
    .replace(/[ \t]+$/gm, '')
    // Remove leading spaces from lines but preserve indentation structure
    .replace(/^[ \t]+/gm, (match) => match.length > 4 ? '    ' : '')
    .trim();

    return cleanedText;
};
