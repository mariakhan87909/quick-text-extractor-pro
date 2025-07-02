
// Enhanced image preprocessing with advanced algorithms for better OCR
export const preprocessImage = async (file: File, lightProcessing: boolean = false): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      // Smart scaling with optimal resolution for OCR
      const maxSize = lightProcessing ? 2000 : 2500; // Higher resolution for better OCR
      const minSize = 1000; // Ensure minimum quality
      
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
      
      // Apply advanced processing pipeline
      if (lightProcessing) {
        applyLightProcessing(ctx, canvas.width, canvas.height);
      } else {
        applyAdvancedProcessingPipeline(ctx, canvas.width, canvas.height);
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
      }, 'image/png', 0.98); // Higher quality
    };
    
    img.onerror = () => {
      console.log('Image preprocessing failed, using original file');
      resolve(file);
    };
    
    img.src = URL.createObjectURL(file);
  });
};

// Light processing - basic enhancement
const applyLightProcessing = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const enhancedData = basicContrastEnhancement(imageData);
  ctx.putImageData(enhancedData, 0, 0);
};

// Advanced processing pipeline for optimal OCR results
const applyAdvancedProcessingPipeline = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  
  // Multi-stage enhancement pipeline
  let processedData = imageData;
  
  // Stage 1: Noise reduction
  processedData = advancedNoiseReduction(processedData);
  
  // Stage 2: Contrast and brightness optimization
  processedData = intelligentContrastAdjustment(processedData);
  
  // Stage 3: Sharpening for text clarity
  processedData = textSharpening(processedData);
  
  // Stage 4: Final binarization for OCR
  processedData = adaptiveBinarization(processedData);
  
  ctx.putImageData(processedData, 0, 0);
};

// Basic contrast enhancement
const basicContrastEnhancement = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const result = new Uint8ClampedArray(data.length);
  
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Convert to grayscale
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    
    // Apply basic contrast
    const enhanced = gray < 128 ? Math.max(0, gray - 15) : Math.min(255, gray + 15);
    
    result[i] = enhanced;
    result[i + 1] = enhanced;
    result[i + 2] = enhanced;
    result[i + 3] = data[i + 3];
  }
  
  return new ImageData(result, imageData.width, imageData.height);
};

// Advanced noise reduction with edge preservation
const advancedNoiseReduction = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const result = new Uint8ClampedArray(data.length);
  
  // Bilateral filter-like approach for noise reduction while preserving edges
  const sigma_d = 3; // Spatial sigma
  const sigma_r = 30; // Range sigma
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let totalWeight = 0;
      let filteredR = 0, filteredG = 0, filteredB = 0;
      
      const centerIdx = (y * width + x) * 4;
      const centerR = data[centerIdx];
      const centerG = data[centerIdx + 1];
      const centerB = data[centerIdx + 2];
      
      // Sample neighborhood
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          
          if (ny >= 0 && ny < height && nx >= 0 && nx < width) {
            const idx = (ny * width + nx) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            
            // Spatial distance
            const spatialDist = Math.sqrt(dx * dx + dy * dy);
            
            // Color distance
            const colorDist = Math.sqrt(
              Math.pow(r - centerR, 2) + Math.pow(g - centerG, 2) + Math.pow(b - centerB, 2)
            );
            
            // Combined weight
            const weight = Math.exp(-(spatialDist * spatialDist) / (2 * sigma_d * sigma_d)) *
                          Math.exp(-(colorDist * colorDist) / (2 * sigma_r * sigma_r));
            
            filteredR += r * weight;
            filteredG += g * weight;
            filteredB += b * weight;
            totalWeight += weight;
          }
        }
      }
      
      if (totalWeight > 0) {
        result[centerIdx] = Math.round(filteredR / totalWeight);
        result[centerIdx + 1] = Math.round(filteredG / totalWeight);
        result[centerIdx + 2] = Math.round(filteredB / totalWeight);
        result[centerIdx + 3] = data[centerIdx + 3];
      } else {
        result[centerIdx] = data[centerIdx];
        result[centerIdx + 1] = data[centerIdx + 1];
        result[centerIdx + 2] = data[centerIdx + 2];
        result[centerIdx + 3] = data[centerIdx + 3];
      }
    }
  }
  
  return new ImageData(result, width, height);
};

// Intelligent contrast adjustment based on histogram analysis
const intelligentContrastAdjustment = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const result = new Uint8ClampedArray(data.length);
  
  // Build histogram
  const histogram = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    histogram[gray]++;
  }
  
  // Find optimal stretch points (1% and 99% percentiles)
  const totalPixels = data.length / 4;
  let cumulative = 0;
  let minVal = 0, maxVal = 255;
  
  for (let i = 0; i < 256; i++) {
    cumulative += histogram[i];
    const percentile = cumulative / totalPixels;
    
    if (percentile >= 0.01 && minVal === 0) {
      minVal = i;
    }
    if (percentile >= 0.99 && maxVal === 255) {
      maxVal = i;
      break;
    }
  }
  
  // Apply contrast stretch with gamma correction
  const range = maxVal - minVal;
  const gamma = 1.2; // Slight gamma correction for better text contrast
  
  if (range > 0) {
    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        let normalized = (data[i + c] - minVal) / range;
        normalized = Math.pow(Math.max(0, Math.min(1, normalized)), 1 / gamma);
        result[i + c] = Math.round(normalized * 255);
      }
      result[i + 3] = data[i + 3];
    }
  } else {
    return imageData;
  }
  
  return new ImageData(result, imageData.width, imageData.height);
};

// Text-specific sharpening filter
const textSharpening = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const result = new Uint8ClampedArray(data.length);
  
  // Unsharp mask for text enhancement
  const kernel = [
    0, -0.5, 0,
    -0.5, 3, -0.5,
    0, -0.5, 0
  ];
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const idx = ((y + ky) * width + (x + kx)) * 4 + c;
            const weight = kernel[(ky + 1) * 3 + (kx + 1)];
            sum += data[idx] * weight;
          }
        }
        
        const outputIdx = (y * width + x) * 4 + c;
        result[outputIdx] = Math.max(0, Math.min(255, Math.round(sum)));
      }
      
      const alphaIdx = (y * width + x) * 4 + 3;
      result[alphaIdx] = data[alphaIdx];
    }
  }
  
  // Copy edges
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

// Adaptive binarization for optimal OCR
const adaptiveBinarization = (imageData: ImageData): ImageData => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const result = new Uint8ClampedArray(data.length);
  
  // Calculate local thresholds using Otsu's method in blocks
  const blockSize = 32;
  
  for (let y = 0; y < height; y += blockSize) {
    for (let x = 0; x < width; x += blockSize) {
      const endY = Math.min(y + blockSize, height);
      const endX = Math.min(x + blockSize, width);
      
      // Calculate histogram for this block
      const blockHistogram = new Array(256).fill(0);
      let pixelCount = 0;
      
      for (let by = y; by < endY; by++) {
        for (let bx = x; bx < endX; bx++) {
          const idx = (by * width + bx) * 4;
          const gray = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
          blockHistogram[gray]++;
          pixelCount++;
        }
      }
      
      // Find optimal threshold using Otsu's method
      let threshold = otsuThreshold(blockHistogram, pixelCount);
      
      // Apply threshold to block
      for (let by = y; by < endY; by++) {
        for (let bx = x; bx < endX; bx++) {
          const idx = (by * width + bx) * 4;
          const gray = Math.round(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
          
          const binaryValue = gray > threshold ? 255 : 0;
          
          result[idx] = binaryValue;
          result[idx + 1] = binaryValue;
          result[idx + 2] = binaryValue;
          result[idx + 3] = data[idx + 3];
        }
      }
    }
  }
  
  return new ImageData(result, width, height);
};

// Otsu's thresholding algorithm
const otsuThreshold = (histogram: number[], pixelCount: number): number => {
  let sum = 0;
  for (let i = 0; i < 256; i++) {
    sum += i * histogram[i];
  }
  
  let sumB = 0;
  let wB = 0;
  let wF = 0;
  let maxVariance = 0;
  let threshold = 0;
  
  for (let i = 0; i < 256; i++) {
    wB += histogram[i];
    if (wB === 0) continue;
    
    wF = pixelCount - wB;
    if (wF === 0) break;
    
    sumB += i * histogram[i];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    
    const betweenVariance = wB * wF * Math.pow(mB - mF, 2);
    
    if (betweenVariance > maxVariance) {
      maxVariance = betweenVariance;
      threshold = i;
    }
  }
  
  return threshold;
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
