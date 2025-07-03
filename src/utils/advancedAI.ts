
import { pipeline } from '@huggingface/transformers';

let ocrPipeline: any = null;
let initializationPromise: Promise<any> | null = null;

// Lightweight OCR pipeline for better performance
const initializeOCRPipeline = async () => {
  if (ocrPipeline) return ocrPipeline;
  
  if (initializationPromise) return initializationPromise;
  
  initializationPromise = (async () => {
    try {
      console.log('Initializing lightweight OCR pipeline...');
      // Use a very lightweight model for speed
      ocrPipeline = await pipeline(
        'image-to-text',
        'Xenova/trocr-base-printed',
        { 
          device: 'cpu', // Use CPU for better compatibility
          dtype: 'fp32'
        }
      );
      console.log('OCR pipeline initialized');
    } catch (error) {
      console.log('OCR pipeline initialization failed:', error);
      ocrPipeline = null;
    }
    return ocrPipeline;
  })();
  
  return initializationPromise;
};

// Simplified AI OCR with better text cleaning
export const aiOCRExtraction = async (file: File): Promise<string> => {
  try {
    const pipeline = await initializeOCRPipeline();
    if (!pipeline) {
      return '';
    }

    console.log('Running AI OCR with strict cleaning...');
    
    // Quick extraction with timeout
    const extractionPromise = pipeline(file, {
      max_new_tokens: 256, // Reduced to prevent hallucination
      do_sample: false,
      num_beams: 1 // Single beam for consistency
    });
    
    const timeoutPromise = new Promise<any>((_, reject) => 
      setTimeout(() => reject(new Error('AI OCR timeout')), 8000)
    );
    
    const result = await Promise.race([extractionPromise, timeoutPromise]);
    
    if (result && result.length > 0) {
      let extractedText = result[0]?.generated_text || '';
      
      // Aggressive cleaning to remove AI hallucinations
      extractedText = cleanAIOutput(extractedText);
      
      console.log('AI OCR completed, cleaned length:', extractedText.length);
      return extractedText;
    }
    
    return '';
  } catch (error) {
    console.log('AI OCR failed:', error);
    return '';
  }
};

// Clean AI output to remove hallucinations
const cleanAIOutput = (text: string): string => {
  return text
    // Remove common AI hallucination patterns
    .replace(/^(Here is|This is|The text says|I can see|The image contains).*?:/gi, '')
    .replace(/^(Text:|Content:|Image text:|OCR result:)/gi, '')
    // Remove explanatory text that AI might add
    .replace(/\b(appears to be|seems to|looks like|might be|could be)\b.*$/gim, '')
    // Remove meta descriptions
    .replace(/\b(handwritten|printed|typed|scanned|document|image|photo)\b/gi, '')
    // Clean up formatting
    .replace(/^\s*[-*•]\s*/gm, '') // Remove bullet points
    .replace(/^["']/gm, '') // Remove leading quotes
    .replace(/["']$/gm, '') // Remove trailing quotes
    .trim();
};

// Simplified multi-modal extraction
export const multiModalExtraction = async (file: File): Promise<string> => {
  console.log('Starting focused AI extraction...');
  
  try {
    const aiText = await Promise.race([
      aiOCRExtraction(file),
      new Promise<string>((resolve) => 
        setTimeout(() => resolve(''), 6000) // Shorter timeout
      )
    ]);
    
    if (aiText && aiText.length > 0) {
      console.log('AI extraction completed');
      return aiText;
    }
  } catch (error) {
    console.log('AI extraction failed:', error);
  }
  
  return '';
};
