import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { preprocessImage } from './imageProcessing';

// Enhanced OCR with multiple strategies and better text detection
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting enhanced OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Step 1: Preprocess image for better recognition
    console.log('Preprocessing image for optimal OCR...');
    const preprocessedFile = await preprocessImage(file, true);
    onProgress(15);
    
    // Step 2: Run multiple OCR strategies
    console.log('Running multiple OCR strategies...');
    const ocrResults = await runMultipleOCRStrategies(preprocessedFile, onProgress, 15, 85);
    
    onProgress(90);
    
    // Step 3: Combine and clean results
    const bestResult = combineAndSelectBestResult(ocrResults);
    const cleanedText = enhancedTextCleaning(bestResult);
    const emojiFilteredText = removeEmojis(cleanedText);
    const validatedText = validateExtractedText(emojiFilteredText);

    onProgress(100);

    console.log('OCR completed - final text length:', validatedText.length);

    if (validatedText.length === 0) {
      return 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
    }

    return validatedText;
    
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }
};

// Function to remove emojis from text
const removeEmojis = (text: string): string => {
  // Comprehensive emoji regex pattern
  const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1F018}-\u{1F270}]|[\u{238C}-\u{2454}]|[\u{20D0}-\u{20FF}]|[\u{FE00}-\u{FE0F}]|[\u{1F200}-\u{1F2FF}]|[\u{E000}-\u{F8FF}]/gu;
  
  return text.replace(emojiRegex, '').trim();
};

// Run multiple OCR strategies for better accuracy
const runMultipleOCRStrategies = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; strategy: string }>> => {
  
  const strategies = [
    {
      name: 'High-Accuracy Mode',
      config: {
        tessedit_pageseg_mode: '1', // Automatic page segmentation with OSD
        tessedit_ocr_engine_mode: '1', // Neural nets LSTM engine
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;:()[]{}+-=/*%@#$^&*_|\\~`"\' \n\t',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_unrej_any_wd: '1',
        load_system_dawg: '1',
        load_freq_dawg: '1',
        load_unambig_dawg: '1',
        load_punc_dawg: '1',
        load_number_dawg: '1'
      }
    },
    {
      name: 'Single-Block Mode',
      config: {
        tessedit_pageseg_mode: '6', // Uniform block of text
        tessedit_ocr_engine_mode: '2', // Legacy + LSTM engines
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;: \n\t',
        user_defined_dpi: '300',
        preserve_interword_spaces: '1'
      }
    },
    {
      name: 'Word-Level Mode',
      config: {
        tessedit_pageseg_mode: '8', // Treat the image as a single word
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
        user_defined_dpi: '300'
      }
    },
    {
      name: 'Sparse-Text Mode',
      config: {
        tessedit_pageseg_mode: '11', // Sparse text, find as much text as possible
        tessedit_ocr_engine_mode: '1',
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?;:()[] \n\t',
        user_defined_dpi: '300',
        preserve_interword_spaces: '1'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; strategy: string }> = [];
  const progressStep = (endProgress - startProgress) / strategies.length;

  for (let i = 0; i < strategies.length; i++) {
    const strategy = strategies[i];
    const currentProgress = startProgress + ((i + 1) * progressStep);
    
    try {
      console.log(`Running ${strategy.name}...`);
      const result = await performOCRWithConfig(file, strategy.config);
      
      if (result.text && result.text.trim().length > 0) {
        // Apply smart character corrections
        const correctedText = applySmartCorrections(result.text);
        
        results.push({
          text: correctedText,
          confidence: result.confidence,
          strategy: strategy.name
        });
        
        console.log(`${strategy.name} - confidence: ${Math.round(result.confidence)}%, length: ${correctedText.length}`);
      }
      
      onProgress(currentProgress);
      
    } catch (error) {
      console.error(`${strategy.name} failed:`, error);
    }
  }

  return results;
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

// Apply smart character corrections
const applySmartCorrections = (text: string): string => {
  return text
    // Fix common OCR character mistakes
    .replace(/\b([Tt])0\b/g, 'to')           // T0 -> to
    .replace(/\b([Tt])he\b/g, 'the')         // Ensure 'the' is lowercase
    .replace(/\b([Ff])0r\b/g, 'for')         // f0r -> for
    .replace(/\b([Aa])nd\b/g, 'and')         // Fix 'and' variations
    .replace(/\b([Oo])f\b/g, 'of')           // 0f -> of
    .replace(/\b([Ii])n\b/g, 'in')           // 1n -> in
    .replace(/\b([Ii])s\b/g, 'is')           // 1s -> is
    .replace(/\b([Ii])t\b/g, 'it')           // 1t -> it
    .replace(/\b([Ww])1th\b/g, '$1ith')      // w1th -> with
    .replace(/\b([Bb])ank\b/g, 'Bank')       // Fix Bank specifically
    .replace(/\b([Uu])BL\b/g, 'UBL')         // Fix UBL specifically
    
    // Fix digit-letter confusion in words
    .replace(/([a-zA-Z])6([a-zA-Z])/g, '$1G$2')  // G as 6
    .replace(/([a-zA-Z])5([a-zA-Z])/g, '$1S$2')  // S as 5
    .replace(/([a-zA-Z])0([a-zA-Z])/g, '$1O$2')  // O as 0
    .replace(/([a-zA-Z])1([a-zA-Z])/g, '$1l$2')  // l as 1
    .replace(/([a-zA-Z])8([a-zA-Z])/g, '$1B$2')  // B as 8
    .replace(/([a-zA-Z])2([a-zA-Z])/g, '$1Z$2')  // Z as 2
    
    // Fix at word boundaries
    .replace(/\b6([a-zA-Z]{2,})/g, 'G$1')        // 6 at start -> G
    .replace(/\b5([a-zA-Z]{2,})/g, 'S$1')        // 5 at start -> S
    .replace(/\b0([a-zA-Z]{2,})/g, 'O$1')        // 0 at start -> O
    .replace(/\b1([a-zA-Z]{2,})/g, 'l$1')        // 1 at start -> l
    .replace(/([a-zA-Z]{2,})6\b/g, '$1G')        // 6 at end -> G
    .replace(/([a-zA-Z]{2,})5\b/g, '$1S')        // 5 at end -> S
    .replace(/([a-zA-Z]{2,})0\b/g, '$1O')        // 0 at end -> O
    .replace(/([a-zA-Z]{2,})1\b/g, '$1l')        // 1 at end -> l
    
    // Clean up multiple spaces
    .replace(/\s+/g, ' ')
    .trim();
};

// Combine results and select the best one
const combineAndSelectBestResult = (
  results: Array<{ text: string; confidence: number; strategy: string }>
): string => {
  if (results.length === 0) return '';
  
  // Score each result based on multiple factors
  const scoredResults = results.map(result => {
    const textLength = result.text.length;
    const wordCount = result.text.split(/\s+/).filter(word => word.length > 0).length;
    const alphanumericRatio = (result.text.match(/[a-zA-Z0-9]/g) || []).length / Math.max(textLength, 1);
    
    // Calculate composite score
    const lengthScore = Math.min(100, textLength * 2);
    const wordScore = Math.min(100, wordCount * 10);
    const qualityScore = alphanumericRatio * 100;
    const confidenceScore = result.confidence;
    
    const finalScore = (confidenceScore * 0.3) + (qualityScore * 0.3) + (lengthScore * 0.2) + (wordScore * 0.2);
    
    return {
      ...result,
      finalScore,
      metrics: { textLength, wordCount, alphanumericRatio }
    };
  });
  
  // Sort by final score
  scoredResults.sort((a, b) => b.finalScore - a.finalScore);
  
  const bestResult = scoredResults[0];
  console.log(`Selected result from ${bestResult.strategy} (score: ${bestResult.finalScore.toFixed(1)})`);
  console.log(`Metrics: length=${bestResult.metrics.textLength}, words=${bestResult.metrics.wordCount}, quality=${(bestResult.metrics.alphanumericRatio * 100).toFixed(1)}%`);
  
  return bestResult.text;
};

// Enhanced text cleaning
const enhancedTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    
    // Remove obvious OCR artifacts
    .replace(/^[^\w\s\n.,!?;:()\-'"]+$/gm, '')     // Lines with only symbols
    .replace(/^\s*[^\w\s\n.,!?]\s*$/gm, '')       // Single character noise lines
    .replace(/_{4,}/g, '')                         // Long underscores
    .replace(/\.{4,}/g, '...')                     // Excessive dots
    .replace(/-{4,}/g, '---')                      // Excessive dashes
    
    // Clean up spacing
    .replace(/[ \t]{2,}/g, ' ')                    // Multiple spaces
    .replace(/\n{3,}/g, '\n\n')                    // Excessive line breaks
    .replace(/[ \t]+$/gm, '')                      // Trailing spaces
    
    // Remove leading/trailing whitespace
    .trim()
    .replace(/^\n+/, '')
    .replace(/\n+$/, '');
};
