import Tesseract from 'tesseract.js';

// Ultra-precise OCR extraction with multiple preprocessing approaches
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting ultra-precise OCR extraction for:', file.name);
  
  onProgress(2);
  
  try {
    // Create multiple preprocessed versions of the image
    console.log('Creating multiple enhanced image versions...');
    const imageVariants = await createImageVariants(file);
    onProgress(15);
    
    // Run comprehensive OCR on all variants
    console.log('Running comprehensive OCR analysis...');
    const allResults = await runComprehensiveOCR(imageVariants, onProgress, 15, 85);
    
    onProgress(90);
    
    // Intelligently merge all results for maximum text capture
    const mergedResult = intelligentResultMerging(allResults);
    
    // Apply final text optimization
    const optimizedText = finalTextOptimization(mergedResult);

    onProgress(100);

    console.log('Ultra-precise OCR completed');
    console.log('Total extracted characters:', optimizedText.length);
    console.log('Total strategies used:', allResults.length);

    if (optimizedText.length === 0) {
      return 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
    }

    return optimizedText;
    
  } catch (error) {
    console.error('Ultra-precise OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }
};

// Create multiple optimized versions of the image for OCR
const createImageVariants = async (file: File): Promise<File[]> => {
  const variants: File[] = [file]; // Include original
  
  const createVariant = (
    scale: number,
    contrast: number,
    brightness: number,
    sharpen: boolean,
    grayscale: boolean
  ): Promise<File> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        ctx.scale(scale, scale);
        ctx.imageSmoothingEnabled = !sharpen;
        
        let filter = `contrast(${contrast}%) brightness(${brightness}%)`;
        if (grayscale) filter += ' saturate(0%)';
        if (sharpen) filter += ' blur(0px)';
        
        ctx.filter = filter;
        ctx.drawImage(img, 0, 0);
        
        // Additional sharpening if requested
        if (sharpen) {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const sharpened = applySharpenFilter(imageData);
          ctx.putImageData(sharpened, 0, 0);
        }
        
        canvas.toBlob((blob) => {
          if (blob) {
            const variant = new File([blob], `variant_${Date.now()}.png`, { type: 'image/png' });
            resolve(variant);
          } else {
            resolve(file);
          }
        }, 'image/png');
      };
      
      img.onerror = () => resolve(file);
      img.src = URL.createObjectURL(file);
    });
  };
  
  try {
    // Create optimized variants for different text scenarios
    const variantPromises = [
      createVariant(3, 200, 120, true, true),   // High contrast, sharp, grayscale
      createVariant(2.5, 180, 110, false, true), // Medium contrast, smooth, grayscale
      createVariant(4, 250, 130, true, false),   // Ultra high contrast, sharp, color
      createVariant(3.5, 160, 105, false, false), // Balanced, smooth, color
      createVariant(2, 300, 140, true, true),    // Extreme contrast, sharp, grayscale
    ];
    
    const generatedVariants = await Promise.all(variantPromises);
    variants.push(...generatedVariants);
    
    console.log(`Created ${variants.length} image variants for OCR`);
    return variants;
    
  } catch (error) {
    console.error('Failed to create image variants:', error);
    return [file]; // Fallback to original only
  }
};

// Apply sharpening filter to image data
const applySharpenFilter = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const output = new ImageData(width, height);
  
  // Sharpening kernel
  const kernel = [
    0, -1, 0,
    -1, 5, -1,
    0, -1, 0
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
        output.data[outputIndex] = Math.min(255, Math.max(0, sum));
      }
      // Copy alpha channel
      const alphaIndex = (y * width + x) * 4 + 3;
      output.data[alphaIndex] = data[alphaIndex];
    }
  }
  
  return output;
};

// Run comprehensive OCR on all image variants
const runComprehensiveOCR = async (
  imageVariants: File[],
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; strategy: string; variant: number }>> => {
  
  const strategies = [
    {
      name: 'Ultra-Precise Auto',
      config: {
        tessedit_pageseg_mode: '3',
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '1200',
        tessedit_char_whitelist: '',
        tessedit_enable_doc_dict: '0',
        tessedit_enable_bigram_correction: '1',
        classify_bln_numeric_mode: '0',
        tessedit_make_boxfile: '0'
      }
    },
    {
      name: 'Document Analysis',
      config: {
        tessedit_pageseg_mode: '1',
        tessedit_ocr_engine_mode: '2',
        preserve_interword_spaces: '1',
        user_defined_dpi: '800',
        tessedit_char_whitelist: '',
        load_system_dawg: '1',
        load_freq_dawg: '1'
      }
    },
    {
      name: 'Sparse Text Maximum',
      config: {
        tessedit_pageseg_mode: '11',
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '1000',
        tessedit_char_whitelist: '',
        load_system_dawg: '0',
        load_freq_dawg: '0',
        tessedit_enable_doc_dict: '0'
      }
    },
    {
      name: 'Single Block Maximum',
      config: {
        tessedit_pageseg_mode: '6',
        tessedit_ocr_engine_mode: '2',
        preserve_interword_spaces: '1',
        user_defined_dpi: '600',
        tessedit_char_whitelist: ''
      }
    },
    {
      name: 'Raw Line Maximum',
      config: {
        tessedit_pageseg_mode: '13',
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '900',
        tessedit_char_whitelist: ''
      }
    },
    {
      name: 'Word Spotting',
      config: {
        tessedit_pageseg_mode: '8',
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '700',
        tessedit_char_whitelist: ''
      }
    }
  ];

  const allResults: Array<{ text: string; confidence: number; strategy: string; variant: number }> = [];
  const totalOperations = imageVariants.length * strategies.length;
  const progressStep = (endProgress - startProgress) / totalOperations;
  let currentOperation = 0;

  for (let variantIndex = 0; variantIndex < imageVariants.length; variantIndex++) {
    const variant = imageVariants[variantIndex];
    
    for (let strategyIndex = 0; strategyIndex < strategies.length; strategyIndex++) {
      const strategy = strategies[strategyIndex];
      const currentProgress = startProgress + (currentOperation * progressStep);
      
      try {
        console.log(`Processing variant ${variantIndex + 1}/${imageVariants.length} with ${strategy.name}...`);
        
        const result = await performOCRWithConfig(variant, strategy.config);
        
        if (result.text && result.text.trim().length > 0) {
          const strategyResult = {
            text: result.text,
            confidence: result.confidence,
            strategy: `${strategy.name} (V${variantIndex + 1})`,
            variant: variantIndex
          };
          
          console.log(`${strategy.name} V${variantIndex + 1} - confidence: ${Math.round(result.confidence)}%, chars: ${result.text.length}`);
          allResults.push(strategyResult);
        }
        
        currentOperation++;
        onProgress(currentProgress + progressStep);
        
      } catch (error) {
        console.error(`${strategy.name} on variant ${variantIndex + 1} failed:`, error);
        currentOperation++;
        onProgress(currentProgress + progressStep);
      }
    }
  }

  console.log(`Comprehensive OCR completed: ${allResults.length} successful extractions`);
  return allResults;
};

// Intelligently merge all OCR results for maximum text capture
const intelligentResultMerging = (
  results: Array<{ text: string; confidence: number; strategy: string; variant: number }>
): string => {
  if (results.length === 0) return '';
  
  console.log(`Merging ${results.length} OCR results...`);
  
  // Group results by similarity and merge intelligently
  const textSections = new Map<string, { texts: string[], confidence: number, frequency: number }>();
  
  // Split each result into lines and analyze
  results.forEach(result => {
    const lines = result.text.split('\n').map(line => line.trim()).filter(line => line.length > 2);
    
    lines.forEach(line => {
      const normalizedLine = line.toLowerCase().replace(/[^\w\s]/g, '');
      
      // Find if this line is similar to any existing line
      let foundSimilar = false;
      for (const [key, data] of textSections) {
        const normalizedKey = key.toLowerCase().replace(/[^\w\s]/g, '');
        const similarity = levenshteinSimilarity(normalizedLine, normalizedKey);
        
        if (similarity > 0.7) { // Similar enough to be the same line
          data.texts.push(line);
          data.confidence = Math.max(data.confidence, result.confidence);
          data.frequency++;
          foundSimilar = true;
          break;
        }
      }
      
      if (!foundSimilar) {
        textSections.set(line, {
          texts: [line],
          confidence: result.confidence,
          frequency: 1
        });
      }
    });
  });
  
  // Select the best version of each text section
  const finalLines: string[] = [];
  
  for (const [originalLine, data] of textSections) {
    // Choose the most frequent and highest confidence version
    const bestText = data.texts
      .sort((a, b) => {
        // Prefer longer text with more characters
        const lengthDiff = b.length - a.length;
        if (Math.abs(lengthDiff) > 5) return lengthDiff;
        
        // If lengths are similar, prefer the one that appears more often
        const aCount = data.texts.filter(t => t === a).length;
        const bCount = data.texts.filter(t => t === b).length;
        return bCount - aCount;
      })[0];
    
    finalLines.push(bestText);
  }
  
  // Sort lines by their original appearance order and confidence
  const sortedLines = finalLines
    .map(line => {
      const section = textSections.get(line) || textSections.get(Array.from(textSections.keys()).find(key => 
        textSections.get(key)?.texts.includes(line)
      ) || '');
      return {
        text: line,
        confidence: section?.confidence || 0,
        frequency: section?.frequency || 0
      };
    })
    .sort((a, b) => {
      // Sort by confidence and frequency
      const scoreA = a.confidence * 0.7 + a.frequency * 30;
      const scoreB = b.confidence * 0.7 + b.frequency * 30;
      return scoreB - scoreA;
    })
    .map(item => item.text);
  
  const mergedText = sortedLines.join('\n');
  console.log(`✓ Merged into ${sortedLines.length} unique lines, ${mergedText.length} total characters`);
  
  return mergedText;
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

// Final text optimization to fix OCR errors while preserving all content
const finalTextOptimization = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  let optimized = text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    
    // Fix common OCR character mistakes contextually
    .replace(/(?<=[a-z])1(?=[a-z])/gi, 'l') // 1 between letters -> l
    .replace(/(?<=[a-z])0(?=[a-z])/gi, 'o') // 0 between letters -> o
    .replace(/(?<=\s)1(?=\s|$)/g, 'I') // standalone 1 -> I
    .replace(/(?<=\s)0(?=\s|$)/g, 'O') // standalone 0 -> O
    .replace(/\|(?=[a-z])/gi, 'I') // | before letters -> I
    .replace(/(?<=[a-z])\|/gi, 'l') // | after letters -> l
    
    // Fix spacing around punctuation
    .replace(/\s+([,.!?;:])/g, '$1') // Remove space before punctuation
    .replace(/([,.!?;:])\s*(?=[A-Z])/g, '$1 ') // Ensure space after punctuation before capitals
    
    // Fix broken words (common OCR issue)
    .replace(/\b(\w)\s+(\w)\b/g, (match, char1, char2) => {
      // Only join single characters if they form common word patterns
      if (char1.toLowerCase() === 'i' && /[ntsmf]/.test(char2.toLowerCase())) {
        return char1 + char2; // "i n" -> "in", "i t" -> "it", etc.
      }
      return match;
    })
    
    // Clean up excessive whitespace while preserving intentional formatting
    .replace(/[ \t]{2,}/g, ' ') // Multiple spaces -> single space
    .replace(/\n{3,}/g, '\n\n') // Excessive line breaks -> double line break
    
    // Preserve URLs, emails, and special formatting
    .replace(/([a-zA-Z0-9._%+-]+)\s*@\s*([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '$1@$2') // Fix broken emails
    .replace(/(https?:\/\/)\s+/gi, '$1') // Fix broken URLs
    .replace(/(\w)\s*\.\s*(\w)/g, '$1.$2') // Fix broken domains/extensions
    
    .trim();

  // Final pass: ensure proper capitalization at sentence starts
  optimized = optimized.replace(/(^|[.!?]\s+)([a-z])/g, (match, prefix, letter) => {
    return prefix + letter.toUpperCase();
  });

  return optimized;
};

// Calculate similarity between two strings for duplicate detection
const levenshteinSimilarity = (str1: string, str2: string): number => {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const distance = levenshteinDistance(longer, shorter);
  return (longer.length - distance) / longer.length;
};

const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  
  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + cost
      );
    }
  }
  
  return matrix[str2.length][str1.length];
};
