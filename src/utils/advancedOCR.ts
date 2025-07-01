
import { pipeline, PipelineType } from '@huggingface/transformers';

// Enhanced OCR using multiple AI models as fallback
export const enhancedTextExtraction = async (imageFile: File): Promise<string> => {
  try {
    console.log('Attempting advanced AI OCR extraction...');
    
    // Try multiple model approaches with proper typing
    const modelOptions = [
      {
        task: 'image-to-text' as PipelineType,
        model: 'nlpconnect/vit-gpt2-image-captioning',
        name: 'Vision Transformer + GPT-2'
      },
      {
        task: 'image-to-text' as PipelineType,
        model: 'microsoft/trocr-base-printed', 
        name: 'TrOCR Base'
      }
    ];

    for (const option of modelOptions) {
      try {
        console.log(`Trying ${option.name}...`);
        
        // Create pipeline for the specific model
        const processor = await pipeline(option.task, option.model, {
          device: 'webgpu' // Use WebGPU for better performance if available
        });
        
        // Convert file to image URL
        const imageUrl = URL.createObjectURL(imageFile);
        
        // Process the image
        const result = await processor(imageUrl);
        
        // Clean up the URL
        URL.revokeObjectURL(imageUrl);
        
        // Handle different output formats
        let extractedText = '';
        if (result && Array.isArray(result) && result.length > 0) {
          const firstResult = result[0] as any;
          extractedText = firstResult?.generated_text || firstResult?.text || String(firstResult) || '';
        } else if (result && typeof result === 'object') {
          const singleResult = result as any;
          extractedText = singleResult?.generated_text || singleResult?.text || String(result) || '';
        } else if (typeof result === 'string') {
          extractedText = result;
        }

        if (extractedText && extractedText.length > 20) {
          console.log(`Success with ${option.name}, extracted ${extractedText.length} characters`);
          return extractedText;
        }
        
      } catch (modelError) {
        console.log(`${option.name} failed:`, modelError);
        continue; // Try next model
      }
    }
    
    console.log('All AI models failed, returning empty result');
    return '';
    
  } catch (error) {
    console.error('Complete AI OCR extraction failed:', error);
    return '';
  }
};

// Fallback OCR using canvas-based text detection
export const canvasBasedTextExtraction = async (imageFile: File): Promise<string> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      // Get image data for analysis
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Simple edge detection for text regions
      const textRegions = detectTextRegions(imageData);
      
      if (textRegions.length > 0) {
        resolve('Text regions detected but extraction requires additional processing');
      } else {
        resolve('');
      }
    };
    
    img.onerror = () => resolve('');
    img.src = URL.createObjectURL(imageFile);
  });
};

// Simple text region detection
const detectTextRegions = (imageData: ImageData): Array<{x: number, y: number, width: number, height: number}> => {
  // This is a simplified implementation
  // A full implementation would use more sophisticated computer vision techniques
  const regions: Array<{x: number, y: number, width: number, height: number}> = [];
  
  // Basic edge detection to find potential text areas
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  
  // Simple horizontal edge detection
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
      
      const leftIdx = (y * width + (x - 1)) * 4;
      const rightIdx = (y * width + (x + 1)) * 4;
      const leftGray = (data[leftIdx] + data[leftIdx + 1] + data[leftIdx + 2]) / 3;
      const rightGray = (data[rightIdx] + data[rightIdx + 1] + data[rightIdx + 2]) / 3;
      
      const edgeStrength = Math.abs(leftGray - rightGray);
      
      if (edgeStrength > 50) {
        // Found potential edge - this is where text might be
        regions.push({x, y, width: 1, height: 1});
      }
    }
  }
  
  return regions;
};
