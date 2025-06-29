
// Enhanced image preprocessing with light and heavy options
export const preprocessImage = async (file: File, lightProcessing: boolean = false): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      // Smart scaling - don't upscale small images too much
      const maxSize = lightProcessing ? 1600 : 2000;
      const minSize = 800;
      const scale = Math.min(
        maxSize / Math.max(img.width, img.height),
        Math.max(minSize / Math.min(img.width, img.height), 1)
      );
      
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      
      // High quality scaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Apply processing based on mode
      if (lightProcessing) {
        applyLightProcessing(ctx, canvas.width, canvas.height);
      } else {
        applyHeavyProcessing(ctx, canvas.width, canvas.height);
      }
      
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

// Light processing - just basic contrast enhancement
const applyLightProcessing = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  
  // Simple contrast enhancement
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Convert to grayscale
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    
    // Simple contrast boost
    const enhanced = gray < 128 ? Math.max(0, gray - 10) : Math.min(255, gray + 10);
    
    data[i] = enhanced;
    data[i + 1] = enhanced;
    data[i + 2] = enhanced;
  }
  
  ctx.putImageData(imageData, 0, 0);
};

// Heavy processing - full enhancement pipeline
const applyHeavyProcessing = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const enhancedData = enhanceImage(imageData);
  ctx.putImageData(enhancedData, 0, 0);
};

// Enhanced image processing with brightness, contrast, and noise reduction
const enhanceImage = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  
  // Apply light noise reduction
  const blurred = applyLightBlur(data, width, height);
  
  // Auto-adjust brightness and contrast
  const enhanced = autoAdjustBrightnessContrast(blurred);
  
  // Convert to high-contrast grayscale for better OCR
  for (let i = 0; i < enhanced.length; i += 4) {
    const r = enhanced[i];
    const g = enhanced[i + 1];
    const b = enhanced[i + 2];
    
    // Convert to grayscale with better weights
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    
    // Apply moderate thresholding
    let finalGray = gray;
    if (gray < 50) {
      finalGray = Math.max(0, gray - 15);
    } else if (gray > 200) {
      finalGray = Math.min(255, gray + 15);
    } else {
      // Preserve mid-tones better
      finalGray = gray < 128 ? Math.max(0, gray - 5) : Math.min(255, gray + 5);
    }
    
    enhanced[i] = finalGray;
    enhanced[i + 1] = finalGray;
    enhanced[i + 2] = finalGray;
  }
  
  return new ImageData(enhanced, width, height);
};

// Light blur for noise reduction
const applyLightBlur = (data: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray => {
  const result = new Uint8ClampedArray(data.length);
  const kernel = [1, 1, 1, 1, 2, 1, 1, 1, 1]; // Lighter 3x3 kernel
  const kernelSize = 3;
  const half = Math.floor(kernelSize / 2);
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      let kernelSum = 0;
      
      for (let ky = 0; ky < kernelSize; ky++) {
        for (let kx = 0; kx < kernelSize; kx++) {
          const py = y + ky - half;
          const px = x + kx - half;
          
          if (py >= 0 && py < height && px >= 0 && px < width) {
            const idx = (py * width + px) * 4;
            const weight = kernel[ky * kernelSize + kx];
            
            r += data[idx] * weight;
            g += data[idx + 1] * weight;
            b += data[idx + 2] * weight;
            a += data[idx + 3] * weight;
            kernelSum += weight;
          }
        }
      }
      
      const idx = (y * width + x) * 4;
      result[idx] = r / kernelSum;
      result[idx + 1] = g / kernelSum;
      result[idx + 2] = b / kernelSum;
      result[idx + 3] = a / kernelSum;
    }
  }
  
  return result;
};

// Auto-adjust brightness and contrast
const autoAdjustBrightnessContrast = (data: Uint8ClampedArray): Uint8ClampedArray => {
  const result = new Uint8ClampedArray(data.length);
  
  // Calculate histogram
  const histogram = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    histogram[gray]++;
  }
  
  // Find percentiles for auto-adjustment
  const totalPixels = data.length / 4;
  let cumulative = 0;
  let minVal = 0, maxVal = 255;
  
  for (let i = 0; i < 256; i++) {
    cumulative += histogram[i];
    if (cumulative / totalPixels > 0.02 && minVal === 0) {
      minVal = i;
    }
    if (cumulative / totalPixels > 0.98 && maxVal === 255) {
      maxVal = i;
      break;
    }
  }
  
  // Apply contrast stretch
  const range = maxVal - minVal;
  if (range > 0) {
    for (let i = 0; i < data.length; i += 4) {
      result[i] = Math.max(0, Math.min(255, ((data[i] - minVal) * 255) / range));
      result[i + 1] = Math.max(0, Math.min(255, ((data[i + 1] - minVal) * 255) / range));
      result[i + 2] = Math.max(0, Math.min(255, ((data[i + 2] - minVal) * 255) / range));
      result[i + 3] = data[i + 3];
    }
  } else {
    return data;
  }
  
  return result;
};

// Detect and correct skewed text (improved implementation)
export const correctRotation = async (file: File): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      // Simple rotation correction
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const rotationAngle = detectSkew(imageData);
      
      if (Math.abs(rotationAngle) > 0.5) {
        // Clear canvas and apply rotation
        const newCanvas = document.createElement('canvas');
        const newCtx = newCanvas.getContext('2d')!;
        
        // Calculate new dimensions after rotation
        const radians = (rotationAngle * Math.PI) / 180;
        const cos = Math.abs(Math.cos(radians));
        const sin = Math.abs(Math.sin(radians));
        
        newCanvas.width = Math.ceil(img.width * cos + img.height * sin);
        newCanvas.height = Math.ceil(img.width * sin + img.height * cos);
        
        newCtx.fillStyle = 'white';
        newCtx.fillRect(0, 0, newCanvas.width, newCanvas.height);
        
        newCtx.translate(newCanvas.width / 2, newCanvas.height / 2);
        newCtx.rotate(radians);
        newCtx.drawImage(img, -img.width / 2, -img.height / 2);
        
        newCanvas.toBlob((blob) => {
          if (blob) {
            const correctedFile = new File([blob], `rotated-${file.name}`, {
              type: 'image/png'
            });
            resolve(correctedFile);
          } else {
            resolve(file);
          }
        }, 'image/png', 0.95);
      } else {
        resolve(file);
      }
    };
    
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
};

// Improved skew detection
const detectSkew = (imageData: ImageData): number => {
  // This is still a simplified version - a full implementation would use
  // Hough transform or projection profiles
  return 0; // Return 0 for now
};
