
import { pipeline } from '@huggingface/transformers';

// Enhanced OCR using Hugging Face transformers as fallback
export const enhancedTextExtraction = async (imageFile: File): Promise<string> => {
  try {
    console.log('Attempting advanced OCR with Hugging Face transformers...');
    
    // Create image-to-text pipeline
    const captioner = await pipeline('image-to-text', 'Salesforce/blip-image-captioning-base');
    
    // Convert file to image URL
    const imageUrl = URL.createObjectURL(imageFile);
    
    // Generate caption/description of the image content
    const result = await captioner(imageUrl);
    
    // Clean up the URL
    URL.revokeObjectURL(imageUrl);
    
    // Handle different output formats - the result is typically an array of objects
    if (result && Array.isArray(result) && result.length > 0) {
      // Access the first result and use type assertion for the generated_text property
      const firstResult = result[0] as any;
      return firstResult?.generated_text || firstResult?.text || String(firstResult) || '';
    } else if (result && typeof result === 'object') {
      // Handle single object result
      const singleResult = result as any;
      return singleResult?.generated_text || singleResult?.text || String(result) || '';
    } else if (typeof result === 'string') {
      return result;
    }
    
    return '';
    
  } catch (error) {
    console.error('Advanced OCR failed:', error);
    return '';
  }
};
