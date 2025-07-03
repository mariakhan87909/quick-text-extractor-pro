
import { pipeline } from '@huggingface/transformers';

let ocrPipeline: any = null;
let visionPipeline: any = null;

// Initialize AI OCR pipeline
const initializeOCRPipeline = async () => {
  if (!ocrPipeline) {
    try {
      console.log('Initializing AI OCR pipeline...');
      ocrPipeline = await pipeline(
        'image-to-text',
        'Xenova/trocr-base-printed',
        { device: 'webgpu' }
      );
      console.log('AI OCR pipeline initialized successfully');
    } catch (error) {
      console.log('WebGPU not available, falling back to CPU:', error);
      try {
        ocrPipeline = await pipeline(
          'image-to-text',
          'Xenova/trocr-base-printed'
        );
        console.log('AI OCR pipeline initialized on CPU');
      } catch (cpuError) {
        console.error('Failed to initialize AI OCR pipeline:', cpuError);
        ocrPipeline = null;
      }
    }
  }
  return ocrPipeline;
};

// Initialize vision pipeline for complex image understanding
const initializeVisionPipeline = async () => {
  if (!visionPipeline) {
    try {
      console.log('Initializing vision understanding pipeline...');
      visionPipeline = await pipeline(
        'image-to-text',
        'Xenova/vit-gpt2-image-captioning',
        { device: 'webgpu' }
      );
      console.log('Vision pipeline initialized successfully');
    } catch (error) {
      console.log('WebGPU not available for vision, falling back to CPU:', error);
      try {
        visionPipeline = await pipeline(
          'image-to-text',
          'Xenova/vit-gpt2-image-captioning'
        );
        console.log('Vision pipeline initialized on CPU');
      } catch (cpuError) {
        console.error('Failed to initialize vision pipeline:', cpuError);
        visionPipeline = null;
      }
    }
  }
  return visionPipeline;
};

// AI-powered OCR extraction
export const aiOCRExtraction = async (file: File): Promise<string> => {
  try {
    const pipeline = await initializeOCRPipeline();
    if (!pipeline) {
      console.log('AI OCR pipeline not available, skipping');
      return '';
    }

    console.log('Running AI-powered OCR extraction...');
    const result = await pipeline(file);
    
    if (result && result.length > 0) {
      const extractedText = result[0]?.generated_text || '';
      console.log('AI OCR extracted text length:', extractedText.length);
      return extractedText;
    }
    
    return '';
  } catch (error) {
    console.error('AI OCR extraction failed:', error);
    return '';
  }
};

// Vision-based text understanding for complex images
export const visionBasedExtraction = async (file: File): Promise<string> => {
  try {
    const pipeline = await initializeVisionPipeline();
    if (!pipeline) {
      console.log('Vision pipeline not available, skipping');
      return '';
    }

    console.log('Running vision-based text extraction...');
    const result = await pipeline(file);
    
    if (result && result.length > 0) {
      const description = result[0]?.generated_text || '';
      console.log('Vision-based description:', description);
      
      // Extract potential text from the description
      const textPatterns = extractTextFromDescription(description);
      return textPatterns;
    }
    
    return '';
  } catch (error) {
    console.error('Vision-based extraction failed:', error);
    return '';
  }
};

// Extract potential text patterns from vision description
const extractTextFromDescription = (description: string): string => {
  // Look for text-related keywords and patterns
  const textIndicators = [
    'text', 'word', 'letter', 'number', 'digit', 'sign', 'label',
    'title', 'heading', 'caption', 'writing', 'printed', 'written'
  ];
  
  const hasTextIndicators = textIndicators.some(indicator => 
    description.toLowerCase().includes(indicator)
  );
  
  if (hasTextIndicators) {
    // Extract quoted text or text after common phrases
    const quotedText = description.match(/"([^"]+)"/g);
    if (quotedText) {
      return quotedText.map(text => text.replace(/"/g, '')).join(' ');
    }
    
    // Look for text after "says", "reads", "shows", etc.
    const textAfterKeywords = description.match(/(?:says|reads|shows|displays|contains)\s+([^.]+)/gi);
    if (textAfterKeywords) {
      return textAfterKeywords.map(match => 
        match.replace(/^(?:says|reads|shows|displays|contains)\s+/i, '')
      ).join(' ');
    }
  }
  
  return '';
};

// Multi-modal AI extraction combining different approaches
export const multiModalExtraction = async (file: File): Promise<string> => {
  console.log('Starting multi-modal AI extraction...');
  
  const results: string[] = [];
  
  // Try AI OCR with timeout
  try {
    const aiOCRPromise = aiOCRExtraction(file);
    const timeoutPromise = new Promise<string>((_, reject) => 
      setTimeout(() => reject(new Error('AI OCR timeout')), 30000)
    );
    
    const aiOCRText = await Promise.race([aiOCRPromise, timeoutPromise]);
    if (aiOCRText && aiOCRText.length > 0) {
      results.push(aiOCRText);
      console.log('AI OCR result added');
    }
  } catch (error) {
    console.log('AI OCR failed or timed out:', error);
  }
  
  // Try vision-based extraction with timeout
  try {
    const visionPromise = visionBasedExtraction(file);
    const timeoutPromise = new Promise<string>((_, reject) => 
      setTimeout(() => reject(new Error('Vision extraction timeout')), 30000)
    );
    
    const visionText = await Promise.race([visionPromise, timeoutPromise]);
    if (visionText && visionText.length > 0) {
      results.push(visionText);
      console.log('Vision-based result added');
    }
  } catch (error) {
    console.log('Vision-based extraction failed or timed out:', error);
  }
  
  // Combine and return best result
  if (results.length === 0) {
    console.log('No AI extraction results available');
    return '';
  }
  
  // Return the longest result or combine if similar
  const bestResult = results.reduce((best, current) => 
    current.length > best.length ? current : best
  );
  
  console.log('Multi-modal extraction completed, best result length:', bestResult.length);
  return bestResult;
};
