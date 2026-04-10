import Tesseract from 'tesseract.js';
import { supabase } from '@/integrations/supabase/client';
import { validateExtractedText } from '@/utils/textValidation';

const RATE_LIMIT_ERROR = 'Rate limit exceeded. Please wait a moment and try again.';
const CREDITS_ERROR = 'AI credits exhausted. Please add credits and retry.';

export interface OCRExtractionResult {
  text: string;
  rawText: string;
  verifiedText: string;
  hadUltraVerify: boolean;
  correctionsApplied: boolean;
}

interface OCRPreparedImagePayload {
  imageBase64: string;
  segmentBase64List: string[];
  denseTextMode: boolean;
  effectiveHandwritingMode: boolean;
}

interface OCRImageProfile {
  originalWidth: number;
  originalHeight: number;
  whiteRatio: number;
  saturationRatio: number;
  darkRatio: number;
  transitionRatio: number;
}

// Fast + accurate OCR: server first, lightweight local fallback
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void,
  preserveFormatting: boolean = true,
  handwritingMode: boolean = false,
  formattedMode: boolean = false
): Promise<OCRExtractionResult> => {
  console.log('Starting fast OCR extraction for:', file.name, 'preserveFormatting:', preserveFormatting, 'handwritingMode:', handwritingMode);

  onProgress(5);

  let progressInterval: number | null = null;
  let preparedImage: OCRPreparedImagePayload | null = null;

  try {
    preparedImage = await compressImageForOCR(file, { handwritingMode, preserveFormatting });

    const {
      imageBase64,
      segmentBase64List,
      denseTextMode,
      effectiveHandwritingMode,
    } = preparedImage;

    console.log('OCR image profile prepared:', {
      fileName: file.name,
      denseTextMode,
      segmentCount: segmentBase64List.length,
      handwritingMode: effectiveHandwritingMode,
    });

    let progressVal = 12;
    progressInterval = window.setInterval(() => {
      progressVal = Math.min(progressVal + 10, 88);
      onProgress(progressVal);
    }, 220);

    let data: any = null;
    let lastError: any = null;

    // Retry once on transient failures
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = await supabase.functions.invoke('ocr', {
        body: {
          imageBase64,
          segmentBase64List,
          fileName: file.name,
          preserveFormatting,
          handwritingMode: effectiveHandwritingMode,
          formattedMode,
          denseTextMode,
        }
      });

      if (!result.error) {
        data = result.data;
        lastError = null;
        break;
      }

      lastError = result.error;
      const message = `${(result.error as any)?.message || ''} ${(result.error as any)?.context || ''}`;
      if (/429|rate limit/i.test(message)) throw new Error(RATE_LIMIT_ERROR);
      if (/402|payment required|credits/i.test(message)) throw new Error(CREDITS_ERROR);

      if (attempt === 0) {
        console.warn('Server OCR attempt 1 failed, retrying...', result.error);
        await new Promise(r => setTimeout(r, 1000));
      }
    }

    if (lastError) {
      console.error('Server OCR error after retries:', lastError);
      throw new Error('Server OCR failed');
    }

    const text = validateExtractedText(typeof data?.text === 'string' ? data.text.trim() : '');
    const rawText = typeof data?.rawText === 'string' ? data.rawText.trim() : text;
    const verifiedText = validateExtractedText(typeof data?.verifiedText === 'string' ? data.verifiedText.trim() : text);
    const hadUltraVerify = Boolean(data?.hadUltraVerify);
    const correctionsApplied =
      typeof data?.correctionsApplied === 'boolean'
        ? data.correctionsApplied
        : rawText.length > 0 && verifiedText.length > 0 && rawText !== verifiedText;

    if (text.length > 0) {
      onProgress(100);
      return {
        text,
        rawText,
        verifiedText,
        hadUltraVerify,
        correctionsApplied,
      };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message === RATE_LIMIT_ERROR || message === CREDITS_ERROR) {
      throw error;
    }
    console.warn('Server OCR unavailable, using fast local fallback:', error);
  } finally {
    if (progressInterval) {
      clearInterval(progressInterval);
    }
  }

  const fallbackPreparedImage = preparedImage ?? await compressImageForOCR(file, {
    handwritingMode,
    preserveFormatting,
  });

  return quickLocalFallbackOCR(
    file,
    onProgress,
    preserveFormatting,
    fallbackPreparedImage.effectiveHandwritingMode,
    fallbackPreparedImage.denseTextMode,
  );
};

// Lightweight fallback used only when server OCR is unavailable
const quickLocalFallbackOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  preserveFormatting: boolean,
  handwritingMode: boolean,
  denseTextMode: boolean
): Promise<OCRExtractionResult> => {
  onProgress(22);

  const worker = await Tesseract.createWorker('eng');

  try {
    await worker.setParameters({
      tessedit_pageseg_mode: denseTextMode ? '11' : handwritingMode ? '6' : preserveFormatting ? '1' : '3',
      tessedit_ocr_engine_mode: '1',
      user_defined_dpi: denseTextMode ? '650' : handwritingMode ? '420' : '320',
      preserve_interword_spaces: preserveFormatting || denseTextMode ? '1' : '0'
    } as any);

    onProgress(50);

    const { data } = await worker.recognize(file);
    const rawText = data?.text || '';

    const finalText = preserveFormatting
      ? cleanupTextPreserveLayout(rawText)
      : cleanupText(rawText);

    onProgress(100);

    if (!finalText) {
      const fallback = 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
      return {
        text: fallback,
        rawText: fallback,
        verifiedText: fallback,
        hadUltraVerify: false,
        correctionsApplied: false,
      };
    }

    return {
      text: finalText,
      rawText: finalText,
      verifiedText: finalText,
      hadUltraVerify: false,
      correctionsApplied: false,
    };
  } catch (error) {
    console.error('Fast local fallback OCR failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  } finally {
    await worker.terminate();
  }
};

// Create multiple optimized image variants for better OCR accuracy
const createImageVariants = async (file: File): Promise<File[]> => {
  const variants: File[] = [];
  
  try {
    // Original image
    variants.push(file);
    
    // High contrast black and white
    const bwImage = await createBlackWhiteVariant(file);
    if (bwImage) variants.push(bwImage);
    
    // Enhanced sharpness
    const sharpImage = await createSharpVariant(file);
    if (sharpImage) variants.push(sharpImage);
    
    // Scaled up version
    const scaledImage = await createScaledVariant(file);
    if (scaledImage) variants.push(scaledImage);
    
    console.log(`Created ${variants.length} image variants for OCR`);
    return variants;
    
  } catch (error) {
    console.error('Error creating image variants:', error);
    return [file];
  }
};

// Create ultra-high contrast variant optimized for complex images
const createBlackWhiteVariant = async (file: File): Promise<File | null> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Advanced adaptive thresholding for better text separation
      const threshold = calculateAdaptiveThreshold(data, canvas.width, canvas.height);
      
      for (let i = 0; i < data.length; i += 4) {
        const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
        
        // Use adaptive threshold with local area consideration
        const localThreshold = getLocalThreshold(data, i, canvas.width, canvas.height, threshold);
        const value = gray > localThreshold ? 255 : 0;
        
        data[i] = data[i + 1] = data[i + 2] = value;
      }
      
      ctx.putImageData(imageData, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(new File([blob], `bw_${file.name}`, { type: 'image/png' }));
        } else {
          resolve(null);
        }
      }, 'image/png', 1.0);
    };
    
    img.onerror = () => resolve(null);
    img.src = URL.createObjectURL(file);
  });
};

// Calculate adaptive threshold for better text extraction
const calculateAdaptiveThreshold = (data: Uint8ClampedArray, width: number, height: number): number => {
  let total = 0;
  let count = 0;
  
  for (let i = 0; i < data.length; i += 4) {
    const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    total += gray;
    count++;
  }
  
  return (total / count) * 0.85; // Slightly below average for better text extraction
};

// Get local threshold for better character recognition
const getLocalThreshold = (data: Uint8ClampedArray, index: number, width: number, height: number, globalThreshold: number): number => {
  const pixelIndex = Math.floor(index / 4);
  const y = Math.floor(pixelIndex / width);
  const x = pixelIndex % width;
  
  // Sample local area (9x9 window)
  let localSum = 0;
  let localCount = 0;
  
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const ny = y + dy;
      const nx = x + dx;
      
      if (ny >= 0 && ny < height && nx >= 0 && nx < width) {
        const localIndex = (ny * width + nx) * 4;
        const gray = data[localIndex] * 0.299 + data[localIndex + 1] * 0.587 + data[localIndex + 2] * 0.114;
        localSum += gray;
        localCount++;
      }
    }
  }
  
  const localAvg = localCount > 0 ? localSum / localCount : globalThreshold;
  return Math.min(globalThreshold, localAvg * 0.9);
};

// Create ultra-sharpened variant with advanced edge enhancement
const createSharpVariant = async (file: File): Promise<File | null> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // First pass: enhance contrast and remove color distraction
      ctx.filter = 'contrast(300%) brightness(120%) saturate(0%) blur(0px)';
      ctx.drawImage(img, 0, 0);
      
      // Second pass: apply advanced sharpening via manual convolution
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const sharpened = applyAdvancedSharpening(imageData);
      ctx.putImageData(sharpened, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(new File([blob], `sharp_${file.name}`, { type: 'image/png' }));
        } else {
          resolve(null);
        }
      }, 'image/png', 1.0);
    };
    
    img.onerror = () => resolve(null);
    img.src = URL.createObjectURL(file);
  });
};

// Apply advanced sharpening filter for better character recognition
const applyAdvancedSharpening = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const output = new ImageData(width, height);
  
  // Enhanced sharpening kernel for text
  const kernel = [
    0, -1, 0,
    -1, 5, -1,
    0, -1, 0
  ];
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const pixelIndex = ((y + ky) * width + (x + kx)) * 4 + c;
            const kernelIndex = (ky + 1) * 3 + (kx + 1);
            sum += data[pixelIndex] * kernel[kernelIndex];
          }
        }
        
        const outputIndex = (y * width + x) * 4 + c;
        output.data[outputIndex] = Math.min(255, Math.max(0, sum));
      }
      
      const alphaIndex = (y * width + x) * 4 + 3;
      output.data[alphaIndex] = 255;
    }
  }
  
  return output;
};

// Create scaled up variant
const createScaledVariant = async (file: File): Promise<File | null> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      const scale = 2;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(new File([blob], `scaled_${file.name}`, { type: 'image/png' }));
        } else {
          resolve(null);
        }
      }, 'image/png', 1.0);
    };
    
    img.onerror = () => resolve(null);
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

// Run layout-preserving OCR on image variants
const runComprehensiveOCR = async (
  imageVariants: File[],
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; source: string; preserveLayout?: boolean; isUrlMode?: boolean }>> => {
  
  const strategies = [
    {
      name: 'Ultra High DPI Complex',
      config: {
        tessedit_pageseg_mode: '1', // Auto page segmentation with OSD
        tessedit_ocr_engine_mode: '1', // Neural nets LSTM
        user_defined_dpi: '900', // Very high DPI for complex images
        preserve_interword_spaces: '1',
        tessedit_char_blacklist: '|',
        language_model_penalty_non_freq_dict_word: '0.1',
        language_model_penalty_non_dict_word: '0.15'
      },
      preserveLayout: true,
      isUrlMode: false
    },
    {
      name: 'URL Detection Mode',
      config: {
        tessedit_pageseg_mode: '6', // Single uniform block
        tessedit_ocr_engine_mode: '1', // Neural nets LSTM
        user_defined_dpi: '450',
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789./:?=&-_@#%+()',
        preserve_interword_spaces: '1',
        tessedit_char_blacklist: '|Il1'
      },
      preserveLayout: true,
      isUrlMode: true
    },
    {
      name: 'Document Structure Enhanced',
      config: {
        tessedit_pageseg_mode: '3', // Fully automatic page segmentation
        tessedit_ocr_engine_mode: '1',
        user_defined_dpi: '600',
        preserve_interword_spaces: '1',
        tessedit_char_blacklist: '|',
        textord_debug_tabfind: '0',
        textord_tablefind_good_width: '5'
      },
      preserveLayout: true
    },
    {
      name: 'Character Recognition Focus',
      config: {
        tessedit_pageseg_mode: '8', // Single word
        tessedit_ocr_engine_mode: '1',
        user_defined_dpi: '750',
        preserve_interword_spaces: '1',
        tessedit_char_blacklist: '|',
        classify_bln_numeric_mode: '1'
      },
      preserveLayout: true
    }
  ];

  const allResults: Array<{ text: string; confidence: number; source: string; preserveLayout?: boolean; isUrlMode?: boolean }> = [];
  const totalOperations = imageVariants.length * strategies.length;
  const progressStep = (endProgress - startProgress) / totalOperations;
  let currentOperation = 0;

  for (let i = 0; i < imageVariants.length; i++) {
    const variant = imageVariants[i];
    const variantName = variant.name;
    
    for (const strategy of strategies) {
      const currentProgress = startProgress + (currentOperation * progressStep);
      
      try {
        const result = await performOCRWithConfig(variant, strategy.config, strategy.preserveLayout);
        
        if (result.text && result.text.trim().length > 0) {
          let processedText = result.text;
          
          // Apply URL-specific corrections only when text actually looks like a URL/email
          if (strategy.isUrlMode && /(?:https?:\/\/|www\.|@[a-zA-Z0-9.-]+|\.(?:com|org|net|edu|gov|info|biz)\b)/i.test(processedText)) {
            processedText = fixUrlExtractionIssues(processedText);
          }
          
          allResults.push({
            text: processedText,
            confidence: result.confidence,
            source: `${variantName} - ${strategy.name}`,
            preserveLayout: strategy.preserveLayout
          });
          
          console.log(`${variantName} ${strategy.name}: ${result.confidence}% confidence, ${processedText.length} chars`);
        }
        
      } catch (error) {
        console.error(`OCR failed for ${variantName} ${strategy.name}:`, error);
      }
      
      currentOperation++;
      onProgress(Math.round(currentProgress + progressStep));
    }
  }

  console.log(`Comprehensive OCR completed: ${allResults.length} successful extractions`);
  return allResults;
};

// Intelligently combine multiple OCR results with layout preservation
const combineResults = (
  results: Array<{ text: string; confidence: number; source: string; preserveLayout?: boolean; isUrlMode?: boolean }>
): string => {
  if (results.length === 0) return '';
  
  console.log(`Combining ${results.length} OCR results...`);
  
  // Prioritize layout-preserving results
  const layoutResults = results.filter(r => r.preserveLayout && r.text.trim().length > 0);
  const regularResults = results.filter(r => !r.preserveLayout && r.text.trim().length > 0);
  
  const sortedResults = [...layoutResults, ...regularResults]
    .sort((a, b) => {
      // Boost score for layout preservation
      const layoutBoostA = a.preserveLayout ? 1.5 : 1;
      const layoutBoostB = b.preserveLayout ? 1.5 : 1;
      
      const scoreA = a.text.length * (a.confidence / 100) * layoutBoostA;
      const scoreB = b.text.length * (b.confidence / 100) * layoutBoostB;
      return scoreB - scoreA;
    });
  
  if (sortedResults.length === 0) return '';
  
  // Use the best result as base
  const bestResult = sortedResults[0];
  console.log(`Best result from ${bestResult.source}: ${bestResult.confidence}% confidence, ${bestResult.text.length} chars, Layout: ${bestResult.preserveLayout}`);
  
  // Apply minimal cleanup for layout preservation
  return bestResult.preserveLayout ? cleanupTextPreserveLayout(bestResult.text) : cleanupText(bestResult.text);
};

// Perform OCR with specific configuration and layout options
const performOCRWithConfig = async (
  file: File,
  config: Record<string, string>,
  preserveLayout: boolean = false
): Promise<{ text: string; confidence: number }> => {
  const worker = await Tesseract.createWorker('eng');
  
  try {
    await worker.setParameters(config);
    
    const { data } = await worker.recognize(file);
    
    let extractedText = '';
    let confidence = 0;
    
    if (preserveLayout && data.blocks) {
      // Extract text while preserving spatial layout
      extractedText = extractLayoutPreservedText(data);
      confidence = data.confidence || 0;
    } else {
      extractedText = data.text || '';
      confidence = data.confidence || 0;
    }
    
    await worker.terminate();
    return { text: extractedText, confidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('OCR with config failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Extract text preserving layout structure from Tesseract data
const extractLayoutPreservedText = (data: any): string => {
  if (!data.blocks || data.blocks.length === 0) {
    return data.text || '';
  }

  let result = '';
  
  // Sort blocks by position (top to bottom, left to right)
  const sortedBlocks = data.blocks
    .filter((block: any) => block.text && block.text.trim())
    .sort((a: any, b: any) => {
      const yDiff = a.bbox.y0 - b.bbox.y0;
      if (Math.abs(yDiff) > 10) return yDiff; // Different lines
      return a.bbox.x0 - b.bbox.x0; // Same line, left to right
    });

  let lastY = -1;
  
  for (const block of sortedBlocks) {
    const currentY = block.bbox.y0;
    
    // Add line break for new lines (with some tolerance)
    if (lastY !== -1 && Math.abs(currentY - lastY) > 10) {
      result += '\n';
    }
    
    // Add the text with appropriate spacing
    const blockText = block.text.trim();
    if (blockText) {
      if (result && !result.endsWith('\n') && !result.endsWith(' ')) {
        result += ' ';
      }
      result += blockText;
    }
    
    lastY = currentY;
  }
  
  return result;
};

// Clean up extracted text with minimal changes
const cleanupText = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\s+|\s+$/gm, '')
    .trim();
};

// Clean up text while preserving layout structure
const cleanupTextPreserveLayout = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
};

// Advanced text post-processing with character recognition fixes
const fixUrlExtractionIssues = (text: string): string => {
  if (!text) return '';
  
  let fixed = text;
  
  // 1. REMOVE UNWANTED ARTIFACTS FIRST
  // Remove pipe characters and extra "I" that appear as OCR artifacts
  fixed = fixed.replace(/^\|+\s*/gm, ''); // Remove pipes at start of lines
  fixed = fixed.replace(/^[I|l1]+\s*/gm, ''); // Remove I/l/1 artifacts at start
  fixed = fixed.replace(/\|\s*/g, ' '); // Replace remaining pipes with space
  
  // 2. FIX @ SYMBOL CONFUSION IN URLS/DOMAINS (most critical fix)
  // Handle duplicate www with @: www@www.domain.com -> www.domain.com
  fixed = fixed.replace(/\b(www|WWW)@(www|WWW)\.([a-zA-Z0-9.-]+)\b/gi, 'www.$3');
  
  // Handle all variations: WWW@domain.com, www@domain, WWW@domain
  fixed = fixed.replace(/\b(WWW|www)@([a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*(?:\.[a-zA-Z]{2,})?)\b/gi, 'www.$2');
  fixed = fixed.replace(/\b(WWW|www)@([a-zA-Z0-9-]+)\b/gi, 'www.$2.com'); // Add .com if missing
  
  // Fix standalone domains with @ instead of dot: domain@com -> domain.com
  fixed = fixed.replace(/\b([a-zA-Z0-9-]+)@(com|org|net|edu|gov|info|biz|co\.uk|co\.in|de|fr|jp|au|br|ca)\b/gi, '$1.$2');
  
  // Fix emails where @ became space or other character (preserve real emails)
  const emailPattern = /\b([a-zA-Z0-9._-]+)[@\s]+([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;
  fixed = fixed.replace(emailPattern, (match, user, domain) => {
    // Only fix if it's not already a proper email format
    if (match.includes('@') && !match.includes(' ')) return match;
    return `${user}@${domain}`;
  });
  
  // 3. FIX MISSING DOTS IN DOMAINS
  // Handle spaced domains: "domain com" -> "domain.com"
  fixed = fixed.replace(/\b([a-zA-Z0-9-]+)\s+(com|org|net|edu|gov|info|biz|co\.uk|co\.in|de|fr|jp|au|br|ca)\b/gi, '$1.$2');
  
  // Handle three-part domains: "sub domain com" -> "sub.domain.com"
  fixed = fixed.replace(/\b(www|mail|ftp|shop|blog|news)\s+([a-zA-Z0-9-]+)\s+(com|org|net|edu|gov|info|biz|co\.uk|co\.in|de|fr|jp|au|br|ca)\b/gi, '$1.$2.$3');
  
  // Fix URLs with missing dots: "https://domain com" -> "https://domain.com"
  fixed = fixed.replace(/\b(https?:\/\/[a-zA-Z0-9-]+)\s+([a-zA-Z0-9-]+)\s+(com|org|net|edu|gov|info|biz|co\.uk|co\.in|de|fr|jp|au|br|ca)\b/gi, '$1.$2.$3');
  
  // 4. FIX INCOMPLETE URLS
  // Add missing www: "domain.com" -> "www.domain.com" (only if it looks like a complete domain)
  fixed = fixed.replace(/\b(?<!www\.)([a-zA-Z0-9-]{3,})\.(com|org|net|edu|gov|info|biz|co\.uk|co\.in|de|fr|jp|au|br|ca)\b/gi, (match, domain, tld) => {
    // Don't add www to email addresses or if it already has a subdomain
    if (domain.includes('@') || match.includes('@')) return match;
    return `www.${domain}.${tld}`;
  });
  
  // 5. FIX BROKEN PROTOCOLS
  fixed = fixed.replace(/\bhtps:\/\//g, 'https://');
  fixed = fixed.replace(/\bhtp:\/\//g, 'http://');
  fixed = fixed.replace(/\bhttps?:\s*\/\s*\//g, 'https://');
  
  // 6. FIX CHARACTER RECOGNITION ERRORS
  // Common OCR mistakes for digits/letters
  fixed = fixed.replace(/\b0([a-zA-Z])/g, 'o$1'); // 0 confused with o
  fixed = fixed.replace(/\b([a-zA-Z])0\b/g, '$1o'); // trailing 0 -> o
  fixed = fixed.replace(/\b5([a-zA-Z])/g, 's$1'); // 5 confused with s
  fixed = fixed.replace(/\b1([a-zA-Z])/g, 'l$1'); // 1 confused with l
  
  // Fix common number/letter confusion in domains
  fixed = fixed.replace(/\.c0m\b/gi, '.com');
  fixed = fixed.replace(/\.0rg\b/gi, '.org');
  fixed = fixed.replace(/\.n3t\b/gi, '.net');
  
  // 7. FIX IP ADDRESSES
  fixed = fixed.replace(/\b(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\b/g, '$1.$2.$3.$4');
  
  // 8. CLEAN UP WHITESPACE
  fixed = fixed.replace(/\s{2,}/g, ' '); // Multiple spaces to single
  fixed = fixed.replace(/\n\s+/g, '\n'); // Remove leading spaces on new lines
  fixed = fixed.trim();
  
  return fixed;
}

const buildOCRImageProfile = (img: HTMLImageElement): OCRImageProfile => {
  const sampleCanvas = document.createElement('canvas');
  const sampleContext = sampleCanvas.getContext('2d');

  if (!sampleContext) {
    return {
      originalWidth: img.width,
      originalHeight: img.height,
      whiteRatio: 0,
      saturationRatio: 0,
      darkRatio: 1,
      transitionRatio: 0,
    };
  }

  const maxSampleSide = 240;
  const scale = Math.min(1, maxSampleSide / Math.max(img.width, img.height));

  sampleCanvas.width = Math.max(1, Math.round(img.width * scale));
  sampleCanvas.height = Math.max(1, Math.round(img.height * scale));
  sampleContext.drawImage(img, 0, 0, sampleCanvas.width, sampleCanvas.height);

  const { data } = sampleContext.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height);
  const totalPixels = Math.max(1, data.length / 4);

  let whitePixels = 0;
  let saturatedPixels = 0;
  let darkPixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];
    const brightness = (red + green + blue) / 3;
    const saturation = Math.max(red, green, blue) - Math.min(red, green, blue);

    if (brightness >= 242) whitePixels += 1;
    if (saturation >= 36) saturatedPixels += 1;
    if (brightness <= 125) darkPixels += 1;
  }

  let transitionAccumulator = 0;

  for (let y = 0; y < sampleCanvas.height; y++) {
    let transitions = 0;
    let previousInkState: boolean | null = null;

    for (let x = 0; x < sampleCanvas.width; x++) {
      const pixelIndex = (y * sampleCanvas.width + x) * 4;
      const brightness = (data[pixelIndex] + data[pixelIndex + 1] + data[pixelIndex + 2]) / 3;
      const currentInkState = brightness <= 190;

      if (previousInkState !== null && currentInkState !== previousInkState) {
        transitions += 1;
      }

      previousInkState = currentInkState;
    }

    transitionAccumulator += transitions / Math.max(1, sampleCanvas.width - 1);
  }

  return {
    originalWidth: img.width,
    originalHeight: img.height,
    whiteRatio: whitePixels / totalPixels,
    saturationRatio: saturatedPixels / totalPixels,
    darkRatio: darkPixels / totalPixels,
    transitionRatio: transitionAccumulator / Math.max(1, sampleCanvas.height),
  };
};

const shouldUseDenseTextMode = (profile: OCRImageProfile, preserveFormatting: boolean): boolean => {
  if (!preserveFormatting) return false;

  const longestSide = Math.max(profile.originalWidth, profile.originalHeight);
  const totalArea = profile.originalWidth * profile.originalHeight;
  const largeCapture = longestSide >= 1400 || totalArea >= 1_000_000;
  const documentLikeBackground = profile.whiteRatio >= 0.42 && profile.saturationRatio <= 0.18;
  const screenshotPalette = profile.whiteRatio >= 0.58 && profile.saturationRatio <= 0.1;
  const finePrintedText = profile.darkRatio <= 0.08;
  const denseGlyphTransitions = profile.transitionRatio >= 0.075;
  const screenshotShape =
    profile.originalHeight >= profile.originalWidth * 1.05 || profile.originalWidth >= 1000;

  return largeCapture && screenshotShape && (screenshotPalette || documentLikeBackground) && (finePrintedText || denseGlyphTransitions);
};

const renderImageForOCR = (
  img: HTMLImageElement,
  options: { handwritingMode: boolean; denseTextMode: boolean }
): { canvas: HTMLCanvasElement; isSmallImage: boolean } | null => {
  const { handwritingMode, denseTextMode } = options;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return null;

  let { width, height } = img;
  const originalLongest = Math.max(width, height);
  const isSmallImage = originalLongest <= 1200;

  const minReadableSide = denseTextMode ? 2200 : handwritingMode ? 1280 : 900;
  const maxSide = denseTextMode ? 3000 : handwritingMode ? 2200 : 1728;

  if (originalLongest < minReadableSide) {
    const upscale = minReadableSide / originalLongest;
    width = Math.round(width * upscale);
    height = Math.round(height * upscale);
  }

  if (Math.max(width, height) > maxSide) {
    const downscale = maxSide / Math.max(width, height);
    width = Math.round(width * downscale);
    height = Math.round(height * downscale);
  }

  canvas.width = width;
  canvas.height = height;
  ctx.imageSmoothingEnabled = !handwritingMode;
  ctx.imageSmoothingQuality = denseTextMode ? 'high' : handwritingMode ? 'medium' : 'high';
  ctx.filter = denseTextMode
    ? 'contrast(132%) brightness(104%) saturate(92%)'
    : handwritingMode
      ? 'contrast(108%) brightness(102%)'
      : 'contrast(106%) brightness(103%)';
  ctx.drawImage(img, 0, 0, width, height);
  ctx.filter = 'none';

  return { canvas, isSmallImage };
};

const createDenseTextSegments = (canvas: HTMLCanvasElement): string[] => {
  if (canvas.height <= canvas.width * 1.1) return [];

  const segmentCount = canvas.height >= 2400 ? 3 : 2;
  const segmentHeight = Math.ceil(canvas.height / segmentCount);
  const overlap = Math.min(140, Math.max(72, Math.round(segmentHeight * 0.08)));
  const segments: string[] = [];

  for (let index = 0; index < segmentCount; index++) {
    const startY = Math.max(0, index * segmentHeight - (index === 0 ? 0 : overlap));
    const endY = Math.min(
      canvas.height,
      (index + 1) * segmentHeight + (index === segmentCount - 1 ? 0 : overlap)
    );
    const currentHeight = Math.max(1, endY - startY);
    const segmentCanvas = document.createElement('canvas');
    const segmentContext = segmentCanvas.getContext('2d');

    if (!segmentContext) continue;

    segmentCanvas.width = canvas.width;
    segmentCanvas.height = currentHeight;
    segmentContext.drawImage(
      canvas,
      0,
      startY,
      canvas.width,
      currentHeight,
      0,
      0,
      segmentCanvas.width,
      segmentCanvas.height
    );

    segments.push(segmentCanvas.toDataURL('image/png'));
  }

  return segments;
};

const getOCRCanvasOutput = (
  canvas: HTMLCanvasElement,
  options: { handwritingMode: boolean; denseTextMode: boolean; isSmallImage: boolean }
): string => {
  const { handwritingMode, denseTextMode, isSmallImage } = options;

  return handwritingMode || denseTextMode || isSmallImage
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.84);
};

// Prepare image before sending to server for OCR (fast for screenshots, sharp for handwriting)
const compressImageForOCR = (
  file: File,
  options: { handwritingMode?: boolean; preserveFormatting?: boolean } = {}
): Promise<OCRPreparedImagePayload> => {
  const { handwritingMode = false, preserveFormatting = true } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const profile = buildOCRImageProfile(img);
      const denseTextMode = shouldUseDenseTextMode(profile, preserveFormatting);
      const effectiveHandwritingMode = handwritingMode && !denseTextMode;
      const renderedImage = renderImageForOCR(img, {
        handwritingMode: effectiveHandwritingMode,
        denseTextMode,
      });

      if (!renderedImage) {
        const reader = new FileReader();
        reader.onload = () => resolve({
          imageBase64: reader.result as string,
          segmentBase64List: [],
          denseTextMode: false,
          effectiveHandwritingMode: handwritingMode,
        });
        reader.onerror = reject;
        reader.readAsDataURL(file);
        URL.revokeObjectURL(img.src);
        return;
      }

      const imageBase64 = getOCRCanvasOutput(renderedImage.canvas, {
        handwritingMode: effectiveHandwritingMode,
        denseTextMode,
        isSmallImage: renderedImage.isSmallImage,
      });
      const segmentBase64List = denseTextMode ? createDenseTextSegments(renderedImage.canvas) : [];

      URL.revokeObjectURL(img.src);
      resolve({
        imageBase64,
        segmentBase64List,
        denseTextMode,
        effectiveHandwritingMode,
      });
    };

    img.onerror = () => {
      const reader = new FileReader();
      reader.onload = () => resolve({
        imageBase64: reader.result as string,
        segmentBase64List: [],
        denseTextMode: false,
        effectiveHandwritingMode: handwritingMode,
      });
      reader.onerror = reject;
      reader.readAsDataURL(file);
      URL.revokeObjectURL(img.src);
    };

    img.src = URL.createObjectURL(file);
  });
};
