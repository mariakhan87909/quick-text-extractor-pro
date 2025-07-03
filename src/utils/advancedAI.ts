
import { pipeline } from '@huggingface/transformers';

let ocrPipeline: any = null;
let initializationPromise: Promise<any> | null = null;

// Faster OCR pipeline initialization with better fallback
const initializeOCRPipeline = async () => {
  if (ocrPipeline) return ocrPipeline;
  
  if (initializationPromise) return initializationPromise;
  
  initializationPromise = (async () => {
    try {
      console.log('Initializing fast OCR pipeline...');
      // Use a lighter, faster model for better performance
      ocrPipeline = await pipeline(
        'image-to-text',
        'Xenova/trocr-base-printed',
        { 
          device: 'webgpu',
          dtype: 'fp16' // Use half precision for speed
        }
      );
      console.log('Fast OCR pipeline initialized with WebGPU');
    } catch (error) {
      console.log('WebGPU failed, using CPU with optimizations:', error);
      try {
        ocrPipeline = await pipeline(
          'image-to-text',
          'Xenova/trocr-base-printed',
          { dtype: 'fp32' }
        );
        console.log('OCR pipeline initialized on CPU');
      } catch (cpuError) {
        console.error('OCR pipeline initialization failed:', cpuError);
        ocrPipeline = null;
      }
    }
    return ocrPipeline;
  })();
  
  return initializationPromise;
};

// Optimized AI OCR extraction with better performance
export const aiOCRExtraction = async (file: File): Promise<string> => {
  try {
    const pipeline = await initializeOCRPipeline();
    if (!pipeline) {
      console.log('AI OCR not available');
      return '';
    }

    console.log('Running optimized AI OCR...');
    
    // Process with timeout
    const extractionPromise = pipeline(file, {
      max_new_tokens: 512,
      do_sample: false, // Deterministic for consistency
      num_beams: 2 // Reduced beams for speed
    });
    
    const timeoutPromise = new Promise<any>((_, reject) => 
      setTimeout(() => reject(new Error('AI OCR timeout')), 15000)
    );
    
    const result = await Promise.race([extractionPromise, timeoutPromise]);
    
    if (result && result.length > 0) {
      const extractedText = result[0]?.generated_text || '';
      console.log('AI OCR completed, length:', extractedText.length);
      return extractedText;
    }
    
    return '';
  } catch (error) {
    console.log('AI OCR failed:', error);
    return '';
  }
};

// Fast multi-modal extraction with optimized timeouts
export const multiModalExtraction = async (file: File): Promise<string> => {
  console.log('Starting fast multi-modal extraction...');
  
  // Only try AI OCR with shorter timeout for speed
  try {
    const aiOCRPromise = aiOCRExtraction(file);
    const timeoutPromise = new Promise<string>((resolve) => 
      setTimeout(() => resolve(''), 12000) // Reduced timeout
    );
    
    const aiOCRText = await Promise.race([aiOCRPromise, timeoutPromise]);
    if (aiOCRText && aiOCRText.length > 0) {
      console.log('Multi-modal extraction completed');
      return aiOCRText;
    }
  } catch (error) {
    console.log('Multi-modal extraction failed:', error);
  }
  
  return '';
};
