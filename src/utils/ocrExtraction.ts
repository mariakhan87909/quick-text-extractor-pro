import Tesseract from 'tesseract.js';

// High-precision OCR with focused image preprocessing and advanced recognition
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting high-precision OCR extraction for:', file.name);
  
  onProgress(Math.round(2));
  
  try {
    // Enhanced preprocessing for better text recognition
    console.log('Applying advanced image preprocessing...');
    const preprocessedImage = await preprocessImageForOCR(file);
    onProgress(Math.round(20));
    
    // Run multiple OCR passes with different configurations
    console.log('Running multi-pass OCR with optimized settings...');
    const ocrResults = await runAdvancedOCR(preprocessedImage, onProgress, 20, 85);
    
    onProgress(Math.round(90));
    
    // Select and optimize the best result
    const finalText = selectBestResult(ocrResults);
    
    onProgress(Math.round(100));

    console.log('High-precision OCR completed');
    console.log('Total extracted characters:', finalText.length);

    if (finalText.length === 0) {
      return 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
    }

    return finalText;
    
  } catch (error) {
    console.error('High-precision OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }
};

// Advanced image preprocessing optimized for text recognition
const preprocessImageForOCR = async (file: File): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      // Scale up for better character recognition (3x original size)
      const scale = 3;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      
      // High-quality scaling with no smoothing for sharp text
      ctx.imageSmoothingEnabled = false;
      ctx.scale(scale, scale);
      
      // Apply optimized filters for text clarity
      ctx.filter = 'contrast(300%) brightness(120%) saturate(0%)';
      ctx.drawImage(img, 0, 0);
      
      // Additional sharpening and noise reduction
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const processed = enhanceTextClarity(imageData);
      ctx.putImageData(processed, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const processedFile = new File([blob], `processed_${file.name}`, { type: 'image/png' });
          resolve(processedFile);
        } else {
          resolve(file);
        }
      }, 'image/png', 1.0);
    };
    
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
};

// Enhanced text clarity processing for better OCR
const enhanceTextClarity = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const output = new ImageData(width, height);
  
  // Advanced sharpening kernel optimized for text
  const kernel = [
    0, -0.5, 0,
    -0.5, 3, -0.5,
    0, -0.5, 0
  ];
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      for (let c = 0; c < 3; c++) { // RGB channels
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const pixelIndex = ((y + ky) * width + (x + kx)) * 4 + c;
            const kernelIndex = (ky + 1) * 3 + (kx + 1);
            sum += data[pixelIndex] * kernel[kernelIndex];
          }
        }
        const outputIndex = (y * width + x) * 4 + c;
        
        // Apply adaptive thresholding for better text contrast
        const pixelValue = Math.min(255, Math.max(0, sum));
        const threshold = 128;
        output.data[outputIndex] = pixelValue > threshold ? 255 : 0;
      }
      // Copy alpha channel
      const alphaIndex = (y * width + x) * 4 + 3;
      output.data[alphaIndex] = 255;
    }
  }
  
  return output;
};

// Run advanced OCR with multiple optimized configurations
const runAdvancedOCR = async (
  processedImage: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; strategy: string }>> => {
  
  const strategies = [
    {
      name: 'Precision Document Mode',
      config: {
        tessedit_pageseg_mode: '1', // Automatic page segmentation with OSD
        tessedit_ocr_engine_mode: '2', // LSTM engine
        preserve_interword_spaces: '1',
        user_defined_dpi: '600',
        tessedit_char_whitelist: '',
        load_system_dawg: '1',
        load_freq_dawg: '1',
        tessedit_enable_doc_dict: '1'
      }
    },
    {
      name: 'High-Accuracy Block Mode',
      config: {
        tessedit_pageseg_mode: '6', // Single uniform block
        tessedit_ocr_engine_mode: '1', // LSTM + Legacy
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_char_whitelist: '',
        tessedit_enable_bigram_correction: '1'
      }
    },
    {
      name: 'Sparse Text Recognition',
      config: {
        tessedit_pageseg_mode: '11', // Sparse text
        tessedit_ocr_engine_mode: '2',
        preserve_interword_spaces: '1',
        user_defined_dpi: '400',
        tessedit_char_whitelist: '',
        load_system_dawg: '0',
        load_freq_dawg: '0'
      }
    }
  ];

  const allResults: Array<{ text: string; confidence: number; strategy: string }> = [];
  const progressStep = (endProgress - startProgress) / strategies.length;
  let currentOperation = 0;

  for (const strategy of strategies) {
    const currentProgress = startProgress + (currentOperation * progressStep);
    
    try {
      console.log(`Running ${strategy.name}...`);
      
      const result = await performOCRWithConfig(processedImage, strategy.config);
      
      if (result.text && result.text.trim().length > 0) {
        const strategyResult = {
          text: result.text,
          confidence: result.confidence,
          strategy: strategy.name
        };
        
        console.log(`${strategy.name} - confidence: ${Math.round(result.confidence)}%, chars: ${result.text.length}`);
        allResults.push(strategyResult);
      }
      
      currentOperation++;
      onProgress(Math.round(currentProgress + progressStep));
      
    } catch (error) {
      console.error(`${strategy.name} failed:`, error);
      currentOperation++;
      onProgress(Math.round(currentProgress + progressStep));
    }
  }

  console.log(`Advanced OCR completed: ${allResults.length} successful extractions`);
  return allResults;
};

// Select the best OCR result based on confidence and text quality
const selectBestResult = (
  results: Array<{ text: string; confidence: number; strategy: string }>
): string => {
  if (results.length === 0) return '';
  
  console.log(`Selecting best result from ${results.length} OCR attempts...`);
  
  // Score each result based on multiple factors
  const scoredResults = results.map(result => {
    const text = result.text.trim();
    
    // Basic scoring factors
    let score = result.confidence * 0.4; // Base confidence weight
    
    // Text quality indicators
    const hasLetters = /[a-zA-Z]/.test(text);
    const hasNumbers = /[0-9]/.test(text);
    const hasSymbols = /[!@#$%^&*(),.?":{}|<>]/.test(text);
    const hasSpaces = /\s/.test(text);
    
    // Penalize results with too many special characters (OCR noise)
    const specialCharRatio = (text.match(/[^a-zA-Z0-9\s.,!?]/g) || []).length / text.length;
    if (specialCharRatio > 0.3) score *= 0.5;
    
    // Reward balanced text with letters and reasonable length
    if (hasLetters && text.length > 10) score += 10;
    if (hasNumbers && hasLetters) score += 5;
    if (hasSpaces && text.split(' ').length > 2) score += 8;
    
    // Penalize very short results unless high confidence
    if (text.length < 5 && result.confidence < 80) score *= 0.3;
    
    // Reward results that look like proper text structure
    const words = text.split(/\s+/).filter(word => word.length > 0);
    const avgWordLength = words.reduce((sum, word) => sum + word.length, 0) / words.length;
    if (avgWordLength > 2 && avgWordLength < 12) score += 5;
    
    return {
      ...result,
      score: score,
      wordCount: words.length,
      avgWordLength: avgWordLength
    };
  });
  
  // Sort by score and select the best
  scoredResults.sort((a, b) => b.score - a.score);
  
  const bestResult = scoredResults[0];
  console.log(`Best result: ${bestResult.strategy} (score: ${bestResult.score.toFixed(1)}, confidence: ${bestResult.confidence}%)`);
  
  // Apply final optimizations to the best result
  return optimizeText(bestResult.text);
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

// Optimize and clean the extracted text
const optimizeText = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  let optimized = text
    // Normalize line endings and clean whitespace
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    
    // Fix common OCR character recognition errors
    .replace(/(?<=[a-z])1(?=[a-z])/gi, 'l') // 1 between letters -> l
    .replace(/(?<=[a-z])0(?=[a-z])/gi, 'o') // 0 between letters -> o
    .replace(/(?<=\s|^)1(?=\s|$)/g, 'I') // standalone 1 -> I
    .replace(/(?<=\s|^)0(?=\s|$)/g, 'O') // standalone 0 -> O
    .replace(/\|(?=[a-zA-Z])/g, 'I') // | before letters -> I
    .replace(/(?<=[a-z])\|(?=\s|$)/gi, 'l') // | after letters -> l
    
    // Fix punctuation spacing
    .replace(/\s+([,.!?;:)])/g, '$1')
    .replace(/([,.!?;:])\s*(?=[A-Z])/g, '$1 ')
    .replace(/([(])\s+/g, '$1')
    
    // Fix URLs and emails that may have been broken
    .replace(/([a-zA-Z0-9._%+-]+)\s*@\s*([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '$1@$2')
    .replace(/(https?:\/\/)\s*/gi, '$1')
    .replace(/(\w+)\s*\.\s*(com|org|net|edu|gov|co\.uk|io)/gi, '$1.$2')
    
    .trim();

  // Capitalize sentence beginnings
  optimized = optimized.replace(/(^|[.!?]\s+)([a-z])/g, (match, prefix, letter) => {
    return prefix + letter.toUpperCase();
  });

  return optimized;
};

