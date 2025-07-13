import Tesseract from 'tesseract.js';

// Ultra-precise OCR with multiple image preprocessing techniques
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting ultra-precise OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Create multiple optimized versions of the image
    console.log('Creating optimized image variants...');
    const imageVariants = await createImageVariants(file);
    onProgress(25);
    
    // Run OCR on each variant with different strategies
    console.log('Running comprehensive OCR analysis...');
    const allResults = await runComprehensiveOCR(imageVariants, onProgress, 25, 90);
    
    onProgress(95);
    
    // Combine and validate results intelligently
    const finalText = combineResults(allResults);
    
    onProgress(100);

    console.log('Ultra-precise OCR completed');
    console.log('Final extracted text length:', finalText.length);

    if (finalText.length === 0) {
      return 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
    }

    return finalText;
    
  } catch (error) {
    console.error('Ultra-precise OCR extraction failed:', error);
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

// Create high contrast black and white variant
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
      
      // Convert to high contrast black and white
      for (let i = 0; i < data.length; i += 4) {
        const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
        const value = gray > 128 ? 255 : 0;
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

// Create sharpened variant
const createSharpVariant = async (file: File): Promise<File | null> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Apply strong sharpening filter
      ctx.filter = 'contrast(200%) brightness(110%) saturate(0%) blur(0px)';
      ctx.drawImage(img, 0, 0);
      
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
      name: 'URL Detection Mode',
      config: {
        tessedit_pageseg_mode: '6', // Single uniform block
        tessedit_ocr_engine_mode: '1', // Neural nets LSTM
        user_defined_dpi: '300',
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789./:?=&-_@#%+',
        preserve_interword_spaces: '1'
      },
      preserveLayout: true,
      isUrlMode: true
    },
    {
      name: 'High DPI Text',
      config: {
        tessedit_pageseg_mode: '1',
        tessedit_ocr_engine_mode: '1',
        user_defined_dpi: '600', // Higher DPI for better dot detection
        preserve_interword_spaces: '1'
      },
      preserveLayout: true
    },
    {
      name: 'Document Structure', 
      config: {
        tessedit_pageseg_mode: '3',
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300'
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
          
          // Apply URL-specific corrections if this is URL mode
          if (strategy.isUrlMode) {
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

  let cleaned = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]{2,}/g, ' ') // Only reduce multiple spaces to single
    .replace(/\n{4,}/g, '\n\n\n') // Allow more line breaks
    .trim();
    
  // Fix common URL extraction issues
  cleaned = fixUrlExtractionIssues(cleaned);
  
  return cleaned;
};

// Fix common URL extraction issues
const fixUrlExtractionIssues = (text: string): string => {
  if (!text) return '';
  
  let fixed = text;
  
  // Fix @ symbols that should be dots in URLs (common OCR mistake)
  fixed = fixed.replace(/WWW@([a-zA-Z0-9-]*[a-zA-Z0-9])\.(com|org|net|edu|gov|co\.uk|in|de|fr|jp|au|br|ca)\b/gi, 'www.$1.$2');
  fixed = fixed.replace(/www@([a-zA-Z0-9-]*[a-zA-Z0-9])\.(com|org|net|edu|gov|co\.uk|in|de|fr|jp|au|br|ca)\b/gi, 'www.$1.$2');
  
  // Fix incomplete domain names (like "inters.com" should be part of longer domain)
  fixed = fixed.replace(/WWW@([a-z]*)\.(com|org|net|edu|gov|co\.uk|in|de|fr|jp|au|br|ca)\b/gi, (match, partial, tld) => {
    // If it's a very short partial, it's likely incomplete OCR
    if (partial.length <= 6) {
      return `www.${partial}${tld}.${tld}`;
    }
    return `www.${partial}.${tld}`;
  });
  
  // Remove unwanted characters before URLs (|, I, l, 1, etc.)
  fixed = fixed.replace(/^[\|\Il1\s]*(?=https?:\/\/)/gm, '');
  fixed = fixed.replace(/^[\|\Il1\s]*(?=www\.)/gm, '');
  fixed = fixed.replace(/^[\|\Il1\s]*(?=[a-zA-Z0-9-]+\.(?:com|org|net|edu|gov|co\.uk|in|de|fr|jp|au|br|ca))/gm, '');
  
  // Remove extra "I" and pipe characters at the beginning of lines with URLs
  fixed = fixed.replace(/^[\|\Il1]+\s*(https?:\/\/)/gm, '$1');
  fixed = fixed.replace(/^[\|\Il1]+\s*(www\.)/gm, '$1');
  fixed = fixed.replace(/^[\|\Il1]+\s*([a-zA-Z0-9-]+\.(?:com|org|net|edu|gov|co\.uk|in|de|fr|jp|au|br|ca))/gm, '$1');
  
  // Clean up pipe characters and unwanted I's throughout the text
  fixed = fixed.replace(/\|\s*(https?:\/\/)/g, '$1');
  fixed = fixed.replace(/\|\s*(www\.)/g, '$1');
  fixed = fixed.replace(/\|\s*([a-zA-Z0-9-]+\.(?:com|org|net|edu|gov|co\.uk|in|de|fr|jp|au|br|ca))/g, '$1');
  
  // Fix missing dots in common domains and file extensions
  fixed = fixed.replace(/\b(www)\s+([a-zA-Z0-9-]+)\s+(com|org|net|edu|gov|co|uk|in|de|fr|jp|au|br|ca)\b/gi, '$1.$2.$3');
  fixed = fixed.replace(/\b([a-zA-Z0-9-]+)\s+(com|org|net|edu|gov|co|uk|in|de|fr|jp|au|br|ca)\b/gi, '$1.$2');
  fixed = fixed.replace(/\b(https?:\/\/[a-zA-Z0-9-]+)\s+([a-zA-Z0-9-]+)\s+(com|org|net|edu|gov|co|uk|in|de|fr|jp|au|br|ca)\b/gi, '$1.$2.$3');
  
  // Fix missing dots in IP addresses
  fixed = fixed.replace(/\b(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\b/g, '$1.$2.$3.$4');
  
  // Fix broken URL protocols
  fixed = fixed.replace(/\bhtps:\/\//g, 'https://');
  fixed = fixed.replace(/\bhtp:\/\//g, 'http://');
  fixed = fixed.replace(/\bhttps?:\s*\/\s*\//g, 'https://');
  
  // Fix common OCR mistakes in URLs
  fixed = fixed.replace(/\b0([a-zA-Z])/g, 'o$1'); // 0 -> o
  
  // Fix email addresses with missing @
  fixed = fixed.replace(/\b([a-zA-Z0-9._-]+)\s+([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g, '$1@$2');
  
  return fixed;
};

