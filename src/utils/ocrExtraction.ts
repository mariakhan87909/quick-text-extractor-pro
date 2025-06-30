
import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { enhancedTextExtraction } from './advancedOCR';

// Advanced OCR with multiple extraction strategies including AI models
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting advanced multi-strategy OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Strategy 1: Primary Tesseract OCR with optimized settings
    console.log('Running primary OCR extraction...');
    const primaryResult = await performAdvancedTesseractOCR(file, onProgress, 5, 70);
    
    onProgress(75);
    
    // Strategy 2: Enhanced AI-based extraction as supplement
    console.log('Running enhanced AI extraction...');
    let enhancedText = '';
    try {
      enhancedText = await enhancedTextExtraction(file);
      console.log('Enhanced extraction result length:', enhancedText.length);
    } catch (error) {
      console.log('Enhanced extraction not available:', error);
    }
    
    onProgress(85);
    
    // Combine and validate results
    let finalText = primaryResult.text;
    
    // If primary OCR has low confidence, try to supplement with enhanced text
    if (primaryResult.confidence < 60 && enhancedText.length > 0) {
      console.log('Low confidence OCR, supplementing with enhanced text...');
      finalText = finalText.length > enhancedText.length ? finalText : enhancedText;
    }
    
    // Advanced text validation and cleaning
    const validatedText = validateExtractedText(finalText);
    
    onProgress(95);
    
    // Final text processing with better preservation
    const cleanedText = validatedText
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n{4,}/g, '\n\n\n') // Allow up to 3 consecutive newlines
      .replace(/[ \t]+/g, ' ') // Normalize horizontal spacing
      .replace(/^\s+|\s+$/gm, '') // Trim each line but preserve structure
      .trim();

    onProgress(100);

    console.log('Final extracted text length:', cleanedText.length);
    console.log('Primary OCR confidence:', primaryResult.confidence);

    if (cleanedText.length === 0) {
      return 'No text could be detected in this image. Please ensure the image contains clear, readable text with good contrast and lighting.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('Complete OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try again with a clearer image.');
  }
};

// Advanced Tesseract OCR with multiple attempts
const performAdvancedTesseractOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<{ text: string; confidence: number }> => {
  
  // Try multiple OCR configurations for best results
  const ocrConfigs = [
    {
      name: 'Auto Detection',
      settings: {
        tessedit_pageseg_mode: Tesseract.PSM.AUTO,
        tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_write_images: '0',
        tessedit_create_hocr: '0',
        tessedit_create_tsv: '0',
      }
    },
    {
      name: 'Single Block',
      settings: {
        tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK,
        tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
      }
    },
    {
      name: 'Sparse Text',
      settings: {
        tessedit_pageseg_mode: Tesseract.PSM.SPARSE_TEXT,
        tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
        tessedit_char_whitelist: '',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
      }
    }
  ];

  let bestResult = { text: '', confidence: 0 };
  const progressStep = (endProgress - startProgress) / ocrConfigs.length;

  for (let i = 0; i < ocrConfigs.length; i++) {
    const config = ocrConfigs[i];
    const configStartProgress = startProgress + (i * progressStep);
    const configEndProgress = startProgress + ((i + 1) * progressStep);
    
    console.log(`Trying OCR config: ${config.name}`);
    
    try {
      const result = await performSingleOCR(file, config.settings, onProgress, configStartProgress, configEndProgress);
      
      if (result.confidence > bestResult.confidence || 
          (result.confidence > 50 && result.text.length > bestResult.text.length)) {
        bestResult = result;
        console.log(`Better result with ${config.name}: confidence ${result.confidence}`);
      }
      
      // If we get very good confidence, we can stop early
      if (result.confidence > 85) {
        console.log('High confidence achieved, stopping early');
        break;
      }
      
    } catch (error) {
      console.error(`OCR config ${config.name} failed:`, error);
    }
  }

  return bestResult;
};

// Perform single OCR attempt with specific settings
const performSingleOCR = async (
  file: File,
  settings: Record<string, string>,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<{ text: string; confidence: number }> => {
  const worker = await Tesseract.createWorker('eng');
  
  try {
    await worker.setParameters(settings);
    
    const { data: { text, confidence } } = await worker.recognize(file, {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          const currentProgress = startProgress + (m.progress * (endProgress - startProgress));
          onProgress(currentProgress);
        }
      }
    });
    
    await worker.terminate();
    return { text: text || '', confidence: confidence || 0 };
    
  } catch (error) {
    await worker.terminate();
    console.error('Single OCR attempt failed:', error);
    return { text: '', confidence: 0 };
  }
};
