import Tesseract from 'tesseract.js';
import { advancedOCREngine } from './advancedOCREngine';
import { supabase } from '@/integrations/supabase/client';

// Ultra-precise OCR with multiple advanced extraction engines + server OCR
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void,
  preserveFormatting: boolean = true,
  handwritingMode: boolean = false,
  formattedMode: boolean = false
): Promise<string> => {
  console.log('Starting ultra-precise advanced OCR extraction for:', file.name, 'preserveFormatting:', preserveFormatting, 'handwritingMode:', handwritingMode);
  
  onProgress(5);
  
  // 1) Try server-side OCR via Lovable AI (Gemini Vision)
  try {
    // Convert file to compressed data URL for faster upload
    const imageBase64 = await compressImageForOCR(file);

    // Smooth progress animation while waiting
    let progressVal = 10;
    const interval = setInterval(() => {
      progressVal = Math.min(progressVal + 8, 85);
      onProgress(progressVal);
    }, 300);

    const { data, error } = await supabase.functions.invoke('ocr', {
      body: { imageBase64, fileName: file.name, preserveFormatting, handwritingMode, formattedMode }
    });

    clearInterval(interval);

    if (error) {
      console.error('Server OCR error:', error);
      const msg = (error as any)?.message || 'Server OCR failed';
      if (/429/.test(msg)) throw new Error('Rate limit exceeded. Please wait a moment and try again.');
      if (/402/.test(msg)) throw new Error('AI credits exhausted. Please add credits and retry.');
      // Continue to fallback
    } else if (data?.text && typeof data.text === 'string' && data.text.trim().length > 0) {
      onProgress(100);
      return data.text.trim();
    }
  } catch (e) {
    console.warn('Server OCR failed, falling back to client OCR:', e);
  }
  
  // 2) Advanced client OCR engine as fallback
  try {
    console.log('Using advanced OCR engine with multiple extraction methods...');
    const advancedResult = await advancedOCREngine.extractText(file, {
      onProgress: (progress) => onProgress(Math.min(progress * 0.8, 80)) // Scale to 80%
    });
    
    onProgress(85);
    
    if (advancedResult && advancedResult.length > 10 && !advancedResult.includes('No text could be extracted')) {
      console.log('Advanced OCR successful, extracted text length:', advancedResult.length);
      onProgress(100);
      return advancedResult;
    }
  } catch (error) {
    console.error('Advanced OCR extraction failed, using fallback:', error);
  }

  // 3) Fallback to comprehensive Tesseract strategies
  return await fallbackComprehensiveOCR(file, onProgress, 5, 100);
};

// Fallback comprehensive OCR (original method)
const fallbackComprehensiveOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<string> => {
  onProgress(startProgress + 5);
  
  try {
    // Create multiple optimized versions of the image
    console.log('Creating optimized image variants...');
    const imageVariants = await createImageVariants(file);
    onProgress(startProgress + 15); // Slower initial progress
    
    // Add delay based on image size for realism
    const imageSize = file.size / (1024 * 1024); // MB
    const baseDelay = Math.min(imageSize * 150, 800); // Reduced delay
    await new Promise(resolve => setTimeout(resolve, baseDelay));
    
    // Run OCR on each variant with different strategies
    console.log('Running comprehensive OCR analysis...');
    const progressRange = endProgress - startProgress - 30;
    const allResults = await runComprehensiveOCR(imageVariants, 
      (progress) => onProgress(startProgress + 15 + (progress / 100) * progressRange), 
      0, 100);
    
    onProgress(endProgress - 10);
    
    // Add processing delay based on extracted text length
    console.log('Combining and validating results...');
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Combine and validate results intelligently
    const finalText = combineResults(allResults);
    
    onProgress(endProgress);

    console.log('Fallback OCR completed');
    console.log('Final extracted text length:', finalText.length);

    if (finalText.length === 0) {
      return 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
    }

    return finalText;
    
  } catch (error) {
    console.error('Fallback OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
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

// Prepare image before sending to server for OCR (accuracy-first)
const compressImageForOCR = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
        URL.revokeObjectURL(img.src);
        return;
      }

      let { width, height } = img;
      const longestSide = Math.max(width, height);

      // Upscale very small images so thin letters stay readable
      const minReadableSide = 1800;
      if (longestSide < minReadableSide) {
        const upscale = minReadableSide / longestSide;
        width = Math.round(width * upscale);
        height = Math.round(height * upscale);
      }

      // Keep payload bounded for stable latency
      const maxSide = 2560;
      if (Math.max(width, height) > maxSide) {
        const downscale = maxSide / Math.max(width, height);
        width = Math.round(width * downscale);
        height = Math.round(height * downscale);
      }

      canvas.width = width;
      canvas.height = height;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.filter = 'contrast(108%) brightness(104%)';
      ctx.drawImage(img, 0, 0, width, height);
      ctx.filter = 'none';

      // Preserve more character detail than previous aggressive compression
      const output = file.type === 'image/png'
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', 0.94);

      URL.revokeObjectURL(img.src);
      resolve(output);
    };

    img.onerror = () => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
      URL.revokeObjectURL(img.src);
    };

    img.src = URL.createObjectURL(file);
  });
};
