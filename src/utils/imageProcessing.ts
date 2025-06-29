
// Enhanced image preprocessing with auto-enhancement, rotation correction, and noise reduction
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
      
      // Apply enhanced preprocessing
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const enhancedData = enhanceImage(imageData);
      
      ctx.putImageData(enhancedData, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const processedFile = new File([blob], `enhanced-${file.name}`, {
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

// Enhanced image processing with brightness, contrast, and noise reduction
const enhanceImage = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  
  // Apply noise reduction using a simple blur filter
  const blurred = applyGaussianBlur(data, width, height);
  
  // Auto-adjust brightness and contrast
  const enhanced = autoAdjustBrightnessContrast(blurred);
  
  // Convert to high-contrast grayscale for better OCR
  for (let i = 0; i < enhanced.length; i += 4) {
    const r = enhanced[i];
    const g = enhanced[i + 1];
    const b = enhanced[i + 2];
    
    // Convert to grayscale with better weights
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    
    // Apply adaptive thresholding for better text detection
    let finalGray = gray;
    if (gray < 40) {
      finalGray = 0; // Pure black for dark pixels
    } else if (gray > 215) {
      finalGray = 255; // Pure white for light pixels
    } else {
      // Enhanced mid-tone processing
      finalGray = gray < 128 ? Math.max(0, gray - 20) : Math.min(255, gray + 20);
    }
    
    enhanced[i] = finalGray;
    enhanced[i + 1] = finalGray;
    enhanced[i + 2] = finalGray;
  }
  
  return new ImageData(enhanced, width, height);
};

// Simple Gaussian blur for noise reduction
const applyGaussianBlur = (data: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray => {
  const result = new Uint8ClampedArray(data.length);
  const kernel = [1, 2, 1, 2, 4, 2, 1, 2, 1]; // 3x3 Gaussian kernel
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
    if (cumulative / totalPixels > 0.01 && minVal === 0) {
      minVal = i;
    }
    if (cumulative / totalPixels > 0.99 && maxVal === 255) {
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

// Detect and correct skewed text (basic implementation)
export const correctRotation = async (file: File): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      // Simple rotation correction - in a real app, you'd use more sophisticated algorithms
      // For now, we'll just apply a small correction if needed
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const rotationAngle = detectSkew(imageData);
      
      if (Math.abs(rotationAngle) > 1) {
        // Clear canvas and apply rotation
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotationAngle * Math.PI) / 180);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
      }
      
      canvas.toBlob((blob) => {
        if (blob) {
          const correctedFile = new File([blob], `rotated-${file.name}`, {
            type: 'image/png'
          });
          resolve(correctedFile);
        } else {
          resolve(file);
        }
      }, 'image/png', 0.95);
    };
    
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
};

// Basic skew detection (simplified version)
const detectSkew = (imageData: ImageData): number => {
  // This is a simplified skew detection
  // In a real implementation, you'd use more sophisticated algorithms like Hough transform
  return 0; // Return 0 for now, can be enhanced later
};
