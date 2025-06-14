
import Tesseract from 'tesseract.js';
import { preprocessImage } from './imageProcessing';
import { validateExtractedText } from './textValidation';

// Precise OCR with conservative settings
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting precise OCR extraction for:', file.name);
  
  onProgress(10);
  const worker = await Tesseract.createWorker('eng');
  
  // Conservative OCR settings to minimize false positives
  await worker.setParameters({
    tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Let Tesseract detect layout
    tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
    tessedit_char_whitelist: '', // Don't restrict characters but rely on confidence
    preserve_interword_spaces: '1',
    user_defined_dpi: '300',
    // Conservative confidence settings
    tessedit_min_confidence_threshold: '30', // Higher threshold for better accuracy
  });

  onProgress(25);

  // First attempt with original image
  console.log('Attempting OCR with original image...');
  const { data: { text: originalText, confidence: originalConfidence } } = await worker.recognize(file);
  console.log('Original image OCR confidence:', originalConfidence);
  
  onProgress(50);

  // Second attempt with preprocessed image only if original confidence is low
  let preprocessedText = '';
  let preprocessedConfidence = 0;
  
  if (originalConfidence < 70) {
    console.log('Original confidence low, trying preprocessed image...');
    const processedFile = await preprocessImage(file);
    const { data: { text: procText, confidence: procConfidence } } = await worker.recognize(processedFile);
    preprocessedText = procText;
    preprocessedConfidence = procConfidence;
    console.log('Preprocessed image OCR confidence:', procConfidence);
  }

  await worker.terminate();
  onProgress(80);

  // Choose the result with higher confidence
  let finalText = '';
  if (preprocessedConfidence > originalConfidence && preprocessedConfidence > 50) {
    finalText = preprocessedText;
    console.log('Using preprocessed result (higher confidence)');
  } else {
    finalText = originalText;
    console.log('Using original result');
  }

  onProgress(90);

  // Step 3: Validate and clean the text
  const validatedText = validateExtractedText(finalText);
  
  // Final cleaning while preserving structure
  const cleanedText = validatedText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n') // Max 2 consecutive newlines
    .replace(/[ \t]+/g, ' ') // Normalize spaces and tabs
    .trim();

  onProgress(100);

  return cleanedText || 'No clear text detected in the image. Try using a higher quality image with better contrast.';
};
