// Enhanced image preprocessing with advanced algorithms for better OCR
export const preprocessImage = async (file: File, lightProcessing: boolean = false): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      // Smart scaling with optimal resolution for OCR
      const maxSize = lightProcessing ? 2000 : 2500;
      const minSize = 1000;
      
      const scale = Math.min(
        maxSize / Math.max(img.width, img.height),
        Math.max(minSize / Math.min(img.width, img.height), 1)
      );
      
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      
      // Ultra-high quality scaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Apply enhanced processing for low contrast text
      if (lightProcessing) {
        applyLightContrastEnhancement(ctx, canvas.width, canvas.height);
      } else {
        applyAdvancedLowContrastProcessing(ctx, canvas.width, canvas.height);
      }
      
      canvas.toBlob((blob) => {
        if (blob) {
          const processedFile = new File([blob], `enhanced-${file.name}`, {
            type: 'image/png'
          });
          resolve(processedFile);
        } else {
          resolve(file);
        }
      }, 'image/png', 0.98);
    };
    
    img.onerror = () => {
      console.log('Image preprocessing failed, using original file');
      resolve(file);
    };
    
    img.src = URL.createObjectURL(file);
  });
};

// Light processing with focus on low contrast enhancement
const applyLightContrastEnhancement = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const enhancedData = enhanceContrastForLightText(imageData);
  ctx.putImageData(enhancedData, 0, 0);
};

// Advanced processing specifically for low contrast and light colored text
const applyAdvancedLowContrastProcessing = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  
  // Multi-stage enhancement pipeline optimized for light text
  let processedData = imageData;
  
  // Stage 1: Enhance contrast specifically for light text
  processedData = enhanceContrastForLightText(processedData);
  
  // Stage 2: Advanced histogram equalization
  processedData = adaptiveHistogramEqualization(processedData);
  
  // Stage 3: Gamma correction for better visibility
  processedData = gammaCorrection(processedData, 0.7); // Darken light areas
  
  // Stage 4: Edge enhancement for text boundaries
  processedData = enhanceTextEdges(processedData);
  
  ctx.putImageData(processedData, 0, 0);
};

// Enhanced contrast specifically designed for light/faint text
const enhanceContrastForLightText = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const result = new Uint8ClampedArray(data.length);
  
  // Build histogram to analyze brightness distribution
  const histogram = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    histogram[gray]++;
  }
  
  // Find the dominant brightness range
  let maxCount = 0;
  let dominantBrightness = 128;
  for (let i = 0; i < 256; i++) {
    if (histogram[i] > maxCount) {
      maxCount = histogram[i];
      dominantBrightness = i;
    }
  }
  
  // Aggressive enhancement for light backgrounds
  const isLightBackground = dominantBrightness > 180;
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Convert to grayscale
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    
    let enhanced;
    if (isLightBackground) {
      // For light backgrounds, aggressively darken anything that's not white
      if (gray < 240) {
        // Darken non-white pixels significantly
        enhanced = Math.max(0, gray - 80);
      } else {
        // Keep white pixels white
        enhanced = 255;
      }
    } else {
      // Standard contrast enhancement
      const contrast = 1.8;
      const brightness = -20;
      enhanced = Math.max(0, Math.min(255, contrast * gray + brightness));
    }
    
    result[i] = enhanced;
    result[i + 1] = enhanced;
    result[i + 2] = enhanced;
    result[i + 3] = data[i + 3];
  }
  
  return new ImageData(result, imageData.width, imageData.height);
};

// Adaptive histogram equalization for better local contrast
const adaptiveHistogramEqualization = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const result = new Uint8ClampedArray(data.length);
  
  const tileSize = 64; // Size of local regions
  
  for (let y = 0; y < height; y += tileSize) {
    for (let x = 0; x < width; x += tileSize) {
      const endY = Math.min(y + tileSize, height);
      const endX = Math.min(x + tileSize, width);
      
      // Build local histogram
      const localHistogram = new Array(256).fill(0);
      let pixelCount = 0;
      
      for (let ly = y; ly < endY; ly++) {
        for (let lx = x; lx < endX; lx++) {
          const idx = (ly * width + lx) * 4;
          const gray = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
          localHistogram[gray]++;
          pixelCount++;
        }
      }
      
      // Create cumulative distribution function
      const cdf = new Array(256);
      cdf[0] = localHistogram[0];
      for (let i = 1; i < 256; i++) {
        cdf[i] = cdf[i - 1] + localHistogram[i];
      }
      
      // Apply histogram equalization to this tile
      for (let ly = y; ly < endY; ly++) {
        for (let lx = x; lx < endX; lx++) {
          const idx = (ly * width + lx) * 4;
          const gray = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
          
          // Equalize
          const equalized = Math.round((cdf[gray] / pixelCount) * 255);
          
          result[idx] = equalized;
          result[idx + 1] = equalized;
          result[idx + 2] = equalized;
          result[idx + 3] = data[idx + 3];
        }
      }
    }
  }
  
  return new ImageData(result, width, height);
};

// Gamma correction to adjust brightness
const gammaCorrection = (imageData: ImageData, gamma: number): ImageData => {
  const data = imageData.data;
  const result = new Uint8ClampedArray(data.length);
  
  // Pre-compute gamma correction lookup table
  const gammaLUT = new Array(256);
  for (let i = 0; i < 256; i++) {
    gammaLUT[i] = Math.pow(i / 255, gamma) * 255;
  }
  
  for (let i = 0; i < data.length; i += 4) {
    result[i] = gammaLUT[data[i]];
    result[i + 1] = gammaLUT[data[i + 1]];
    result[i + 2] = gammaLUT[data[i + 2]];
    result[i + 3] = data[i + 3];
  }
  
  return new ImageData(result, imageData.width, imageData.height);
};

// Enhanced edge detection specifically for text
const enhanceTextEdges = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const result = new Uint8ClampedArray(data.length);
  
  // Sobel edge detection kernels
  const sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let gx = 0, gy = 0;
      
      // Apply Sobel operators
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * width + (x + kx)) * 4;
          const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          
          const kernelIdx = (ky + 1) * 3 + (kx + 1);
          gx += gray * sobelX[kernelIdx];
          gy += gray * sobelY[kernelIdx];
        }
      }
      
      // Calculate edge magnitude
      const magnitude = Math.sqrt(gx * gx + gy * gy);
      
      // Original pixel
      const originalIdx = (y * width + x) * 4;
      const originalGray = (data[originalIdx] + data[originalIdx + 1] + data[originalIdx + 2]) / 3;
      
      // Enhance edges while preserving original brightness
      const enhanced = Math.min(255, originalGray + magnitude * 0.3);
      
      result[originalIdx] = enhanced;
      result[originalIdx + 1] = enhanced;
      result[originalIdx + 2] = enhanced;
      result[originalIdx + 3] = data[originalIdx + 3];
    }
  }
  
  // Copy edges without processing
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (y === 0 || y === height - 1 || x === 0 || x === width - 1) {
        const idx = (y * width + x) * 4;
        for (let c = 0; c < 4; c++) {
          result[idx + c] = data[idx + c];
        }
      }
    }
  }
  
  return new ImageData(result, width, height);
};

// Improved rotation correction with better skew detection
export const correctRotation = async (file: File): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      // Enhanced skew detection
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const rotationAngle = detectSkewAdvanced(imageData);
      
      if (Math.abs(rotationAngle) > 0.3) { // More sensitive threshold
        console.log(`Correcting rotation by ${rotationAngle.toFixed(2)} degrees`);
        
        // Create new canvas for rotation
        const newCanvas = document.createElement('canvas');
        const newCtx = newCanvas.getContext('2d')!;
        
        // Calculate new dimensions
        const radians = (rotationAngle * Math.PI) / 180;
        const cos = Math.abs(Math.cos(radians));
        const sin = Math.abs(Math.sin(radians));
        
        newCanvas.width = Math.ceil(img.width * cos + img.height * sin);
        newCanvas.height = Math.ceil(img.width * sin + img.height * cos);
        
        // Fill with white background
        newCtx.fillStyle = 'white';
        newCtx.fillRect(0, 0, newCanvas.width, newCanvas.height);
        
        // Apply rotation
        newCtx.translate(newCanvas.width / 2, newCanvas.height / 2);
        newCtx.rotate(radians);
        newCtx.drawImage(img, -img.width / 2, -img.height / 2);
        
        newCanvas.toBlob((blob) => {
          if (blob) {
            const correctedFile = new File([blob], `corrected-${file.name}`, {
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

// Advanced skew detection using projection profiles
const detectSkewAdvanced = (imageData: ImageData): number => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  
  // Convert to grayscale and binarize
  const binaryData = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    binaryData[i / 4] = gray < 128 ? 0 : 1;
  }
  
  let maxVariance = 0;
  let bestAngle = 0;
  
  // Test angles from -10 to +10 degrees
  for (let angle = -10; angle <= 10; angle += 0.5) {
    const variance = calculateProjectionVariance(binaryData, width, height, angle);
    if (variance > maxVariance) {
      maxVariance = variance;
      bestAngle = angle;
    }
  }
  
  return bestAngle;
};

// Calculate projection variance for a given angle
const calculateProjectionVariance = (binaryData: Uint8Array, width: number, height: number, angle: number): number => {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  
  const projections: number[] = [];
  const projectionLength = Math.ceil(width * Math.abs(cos) + height * Math.abs(sin));
  
  for (let p = 0; p < projectionLength; p++) {
    projections[p] = 0;
  }
  
  // Calculate horizontal projections at the given angle
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (binaryData[idx] === 0) { // Black pixel
        const projX = x * cos + y * sin;
        const projIndex = Math.round(projX + projectionLength / 2);
        if (projIndex >= 0 && projIndex < projectionLength) {
          projections[projIndex]++;
        }
      }
    }
  }
  
  // Calculate variance of projections
  const mean = projections.reduce((sum, val) => sum + val, 0) / projections.length;
  const variance = projections.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / projections.length;
  
  return variance;
};
