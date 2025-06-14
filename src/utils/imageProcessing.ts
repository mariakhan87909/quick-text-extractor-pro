// Conservative image preprocessing to avoid artifacts
export const preprocessImage = async (file: File): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      // Conservative scaling - don't upscale too much to avoid creating artifacts
      const maxSize = 1920;
      const scale = Math.min(maxSize / img.width, maxSize / img.height, 1.5);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      
      // Use smooth scaling for better quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Apply minimal preprocessing to avoid creating false text
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Very conservative contrast adjustment
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Convert to grayscale
        const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        
        // Only apply minimal enhancement - avoid creating artifacts
        let enhanced = gray;
        if (gray < 30) {
          enhanced = 0; // Pure black for very dark pixels
        } else if (gray > 225) {
          enhanced = 255; // Pure white for very light pixels
        } else {
          // Keep mid-tones mostly unchanged to avoid false text
          enhanced = gray;
        }
        
        data[i] = enhanced;
        data[i + 1] = enhanced;
        data[i + 2] = enhanced;
      }
      
      ctx.putImageData(imageData, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const processedFile = new File([blob], `processed-${file.name}`, {
            type: 'image/png'
          });
          resolve(processedFile);
        } else {
          resolve(file);
        }
      }, 'image/png', 0.95);
    };
    
    img.onerror = () => {
      console.log('Image preprocessing failed, using original file');
      resolve(file);
    };
    
    img.src = URL.createObjectURL(file);
  });
};
