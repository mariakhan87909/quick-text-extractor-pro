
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
  
  // Enhanced OCR settings for better accuracy
  await worker.setParameters({
    tessedit_pageseg_mode: Tesseract.PSM.AUTO_OSD, // Auto-detect orientation and script
    tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
    tessedit_char_whitelist: '', // Allow all characters
    preserve_interword_spaces: '1',
    user_defined_dpi: '300',
    // Better confidence and quality settings
    tessedit_min_confidence_threshold: '20', // Lower threshold for more text
    tessedit_write_images: '0',
    textord_really_old_xheight: '1',
    textord_min_xheight: '10',
    // Improve word recognition
    classify_enable_learning: '1',
    classify_enable_adaptive_matcher: '1',
  });

  onProgress(25);

  try {
    // First attempt with original image
    console.log('Attempting OCR with original image...');
    const { data: { text: originalText, confidence: originalConfidence } } = await worker.recognize(file);
    console.log('Original image OCR confidence:', originalConfidence);
    
    onProgress(50);

    // Second attempt with lightly preprocessed image (only if confidence is very low)
    let preprocessedText = '';
    let preprocessedConfidence = 0;
    
    if (originalConfidence < 60) {
      console.log('Original confidence low, trying lightly preprocessed image...');
      const processedFile = await preprocessImage(file, true); // Light preprocessing
      const { data: { text: procText, confidence: procConfidence } } = await worker.recognize(processedFile);
      preprocessedText = procText;
      preprocessedConfidence = procConfidence;
      console.log('Preprocessed image OCR confidence:', procConfidence);
    }

    onProgress(70);

    // Third attempt with heavily preprocessed image (only if both above failed)
    let heavyProcessedText = '';
    let heavyProcessedConfidence = 0;
    
    if (originalConfidence < 40 && preprocessedConfidence < 50) {
      console.log('Both attempts low confidence, trying heavy preprocessing...');
      const heavyProcessedFile = await preprocessImage(file, false); // Heavy preprocessing
      const { data: { text: heavyText, confidence: heavyConfidence } } = await worker.recognize(heavyProcessedFile);
      heavyProcessedText = heavyText;
      heavyProcessedConfidence = heavyConfidence;
      console.log('Heavy preprocessed image OCR confidence:', heavyConfidence);
    }

    await worker.terminate();
    onProgress(85);

    // Choose the best result
    let finalText = originalText;
    let bestConfidence = originalConfidence;
    
    if (preprocessedConfidence > bestConfidence) {
      finalText = preprocessedText;
      bestConfidence = preprocessedConfidence;
      console.log('Using preprocessed result (confidence:', preprocessedConfidence, ')');
    }
    
    if (heavyProcessedConfidence > bestConfidence) {
      finalText = heavyProcessedText;
      bestConfidence = heavyProcessedConfidence;
      console.log('Using heavy preprocessed result (confidence:', heavyProcessedConfidence, ')');
    } else {
      console.log('Using best result with confidence:', bestConfidence);
    }

    onProgress(90);

    // Validate and clean the text with minimal processing
    const validatedText = validateExtractedText(finalText);
    
    // Very light cleaning to preserve text structure
    const cleanedText = validatedText
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n{4,}/g, '\n\n\n') // Max 3 consecutive newlines
      .replace(/[ \t]+/g, ' ') // Normalize spaces and tabs
      .trim();

    onProgress(100);

    console.log('Final extracted text length:', cleanedText.length);
    console.log('Final confidence:', bestConfidence);

    return cleanedText || 'No clear text detected in the image. Try using a higher quality image with better contrast.';
    
  } catch (error) {
    console.error('OCR extraction failed:', error);
    await worker.terminate();
    throw error;
  }
};
