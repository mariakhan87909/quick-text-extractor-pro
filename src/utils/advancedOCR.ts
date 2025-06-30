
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
    
    if (result && result.length > 0) {
      return result[0].generated_text || '';
    }
    
    return '';
    
  } catch (error) {
    console.error('Advanced OCR failed:', error);
    return '';
  }
};
