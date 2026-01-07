import { pipeline, env } from '@huggingface/transformers';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import Tesseract, { PSM, OEM } from 'tesseract.js';

// Configure transformers.js for optimal performance
env.allowLocalModels = false;
env.useBrowserCache = true;

interface OCRResult {
  text: string;
  confidence: number;
  source: string;
  boundingBoxes?: Array<{
    text: string;
    bbox: { x: number; y: number; width: number; height: number };
    confidence: number;
  }>;
}

interface AdvancedOCROptions {
  onProgress?: (progress: number) => void;
  enableVisionModel?: boolean;
  enableTensorFlow?: boolean;
  enableMultiScale?: boolean;
}

// Advanced OCR Engine with multiple extraction strategies
export class AdvancedOCREngine {
  private visionPipeline: any = null;
  private captionPipeline: any = null;
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  constructor() {
    // Don't auto-initialize - lazy load on first use for better performance
  }

  private async initializeModels() {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      try {
        console.log('Initializing advanced OCR models...');
        
        // Initialize TensorFlow backend
        await tf.ready();
        console.log('TensorFlow.js initialized');

        // Initialize vision models - lazy, only when needed
        await Promise.all([
          this.initializeVisionModel(),
          this.initializeCaptionModel()
        ]);

        this.initialized = true;
        console.log('Advanced OCR models initialized successfully');
      } catch (error) {
        console.error('Failed to initialize advanced models:', error);
      }
    })();

    return this.initPromise;
  }

  private async initializeVisionModel() {
    try {
      this.visionPipeline = await pipeline(
        'image-to-text',
        'Xenova/vit-gpt2-image-captioning',
        { device: 'webgpu' }
      );
    } catch (error) {
      console.log('Vision model initialization failed, falling back to CPU');
      try {
        this.visionPipeline = await pipeline(
          'image-to-text',
          'Xenova/trocr-base-printed',
          { device: 'cpu' }
        );
      } catch (e) {
        console.error('All vision models failed to initialize:', e);
      }
    }
  }

  private async initializeCaptionModel() {
    try {
      this.captionPipeline = await pipeline(
        'image-to-text',
        'Xenova/blip-image-captioning-base',
        { device: 'webgpu' }
      );
    } catch (error) {
      console.log('Caption model initialization failed');
    }
  }

  // Main extraction method using all available techniques
  async extractText(file: File, options: AdvancedOCROptions = {}): Promise<string> {
    const { onProgress = () => {} } = options;
    
    // Lazy initialization - only init models when actually extracting
    await this.initializeModels();
    
    console.log('Starting advanced multi-modal text extraction...');
    onProgress(5);

    try {
      // 1. Advanced image preprocessing
      const preprocessedImages = await this.advancedImagePreprocessing(file);
      onProgress(15);

      // 2. Run multiple OCR strategies in parallel
      const ocrPromises = [
        this.runTesseractOCR(preprocessedImages),
        this.runVisionModelOCR(file),
        this.runTensorFlowOCR(preprocessedImages[0])
      ];

      onProgress(25);
      
      const results = await Promise.allSettled(ocrPromises);
      onProgress(70);

      // 3. Combine and validate results
      const validResults = results
        .filter((result): result is PromiseFulfilledResult<OCRResult> => 
          result.status === 'fulfilled' && result.value.text.length > 0
        )
        .map(result => result.value);

      onProgress(85);

      // 4. Advanced text fusion and cleaning
      const finalText = await this.intelligentTextFusion(validResults);
      onProgress(95);

      // 5. Final validation and enhancement
      const enhancedText = await this.enhanceTextWithContext(finalText, file);
      onProgress(100);

      console.log('Advanced OCR completed successfully');
      return enhancedText || validResults[0]?.text || 'No text could be extracted from the image.';

    } catch (error) {
      console.error('Advanced OCR extraction failed:', error);
      throw new Error('Advanced text extraction failed. Please try with a clearer image.');
    }
  }

  // Advanced image preprocessing using multiple techniques
  private async advancedImagePreprocessing(file: File): Promise<File[]> {
    console.log('Starting advanced image preprocessing...');
    
    const variants: File[] = [];
    
    try {
      const originalCanvas = await this.fileToCanvas(file);
      variants.push(file);

      // Create enhanced variants
      const enhancedVariants = await Promise.all([
        this.createSuperResolutionVariant(originalCanvas),
        this.createContrastEnhancedVariant(originalCanvas),
        this.createDenoiseVariant(originalCanvas),
        this.createSharpnessEnhancedVariant(originalCanvas),
        this.createGrayscaleOptimizedVariant(originalCanvas)
      ]);

      variants.push(...enhancedVariants.filter(Boolean) as File[]);
      
      console.log(`Created ${variants.length} preprocessed variants`);
      return variants;
    } catch (error) {
      console.error('Image preprocessing failed:', error);
      return [file];
    }
  }

  // TensorFlow.js based OCR
  private async runTensorFlowOCR(file: File): Promise<OCRResult> {
    try {
      console.log('Running TensorFlow OCR...');
      
      const canvas = await this.fileToCanvas(file);
      const tensor = tf.browser.fromPixels(canvas);
      
      // Apply TensorFlow image enhancements
      const enhanced = await this.applyTensorFlowEnhancements(tensor);
      
      // Convert back to canvas for Tesseract
      const enhancedCanvas = document.createElement('canvas');
      const ctx = enhancedCanvas.getContext('2d')!;
      enhancedCanvas.width = enhanced.shape[1];
      enhancedCanvas.height = enhanced.shape[0];
      
      await tf.browser.toPixels(enhanced, enhancedCanvas);
      
      // Run Tesseract on enhanced image
      const blob = await this.canvasToBlob(enhancedCanvas);
      const enhancedFile = new File([blob], 'tf_enhanced.png', { type: 'image/png' });
      
      const worker = await Tesseract.createWorker('eng');
      await worker.setParameters({
        tessedit_pageseg_mode: PSM.AUTO_OSD,
        tessedit_ocr_engine_mode: OEM.LSTM_ONLY,
        user_defined_dpi: '600'
      });
      
      const { data } = await worker.recognize(enhancedFile);
      await worker.terminate();
      
      // Cleanup tensors
      tensor.dispose();
      enhanced.dispose();
      
      return {
        text: data.text || '',
        confidence: data.confidence || 0,
        source: 'TensorFlow Enhanced OCR'
      };
    } catch (error) {
      console.error('TensorFlow OCR failed:', error);
      return { text: '', confidence: 0, source: 'TensorFlow OCR (Failed)' };
    }
  }

  // Vision model based OCR
  private async runVisionModelOCR(file: File): Promise<OCRResult> {
    try {
      if (!this.visionPipeline) {
        await this.initializeVisionModel();
      }
      
      if (!this.visionPipeline) {
        return { text: '', confidence: 0, source: 'Vision Model (Not Available)' };
      }

      console.log('Running vision model OCR...');
      
      const result = await this.visionPipeline(file, {
        max_new_tokens: 512,
        do_sample: false,
        num_beams: 3
      });

      let extractedText = '';
      if (result && result.length > 0) {
        extractedText = result[0]?.generated_text || '';
        // Clean AI hallucinations
        extractedText = this.cleanVisionModelOutput(extractedText);
      }

      return {
        text: extractedText,
        confidence: 85, // Vision models typically have good confidence
        source: 'Vision Language Model'
      };
    } catch (error) {
      console.error('Vision model OCR failed:', error);
      return { text: '', confidence: 0, source: 'Vision Model (Failed)' };
    }
  }

  // Enhanced Tesseract OCR with multiple strategies
  private async runTesseractOCR(files: File[]): Promise<OCRResult> {
    try {
      console.log('Running enhanced Tesseract OCR...');
      
      const strategies = [
        {
          name: 'Ultra Precision',
          config: {
            tessedit_pageseg_mode: PSM.AUTO_OSD,
            tessedit_ocr_engine_mode: OEM.LSTM_ONLY,
            user_defined_dpi: '900',
            preserve_interword_spaces: '1'
          }
        },
        {
          name: 'Document Structure',
          config: {
            tessedit_pageseg_mode: PSM.AUTO,
            tessedit_ocr_engine_mode: OEM.LSTM_ONLY,
            user_defined_dpi: '600'
          }
        },
        {
          name: 'Single Block',
          config: {
            tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
            tessedit_ocr_engine_mode: OEM.LSTM_ONLY,
            user_defined_dpi: '450'
          }
        }
      ];

      const results: Array<{ text: string; confidence: number }> = [];

      for (const file of files.slice(0, 3)) { // Limit to first 3 variants
        for (const strategy of strategies) {
          try {
            const worker = await Tesseract.createWorker('eng');
            await worker.setParameters(strategy.config);
            
            const { data } = await worker.recognize(file);
            await worker.terminate();
            
            if (data.text && data.text.trim().length > 0) {
              results.push({
                text: data.text,
                confidence: data.confidence || 0
              });
            }
          } catch (error) {
            console.error(`Tesseract strategy ${strategy.name} failed:`, error);
          }
        }
      }

      // Find best result
      const bestResult = results.reduce((best, current) => 
        current.confidence > best.confidence ? current : best,
        { text: '', confidence: 0 }
      );

      return {
        text: bestResult.text,
        confidence: bestResult.confidence,
        source: 'Enhanced Tesseract OCR'
      };
    } catch (error) {
      console.error('Tesseract OCR failed:', error);
      return { text: '', confidence: 0, source: 'Tesseract OCR (Failed)' };
    }
  }

  // Intelligent text fusion from multiple sources
  private async intelligentTextFusion(results: OCRResult[]): Promise<string> {
    if (results.length === 0) return '';
    
    console.log(`Fusing ${results.length} OCR results intelligently...`);
    
    // Sort by confidence and text length
    const sortedResults = results.sort((a, b) => {
      const scoreA = a.confidence * Math.log(a.text.length + 1);
      const scoreB = b.confidence * Math.log(b.text.length + 1);
      return scoreB - scoreA;
    });

    // Use the best result as base
    let fusedText = sortedResults[0].text;

    // Apply advanced text corrections
    fusedText = this.applyAdvancedTextCorrections(fusedText);
    
    // Cross-validate with other results for corrections
    if (sortedResults.length > 1) {
      fusedText = this.crossValidateText(fusedText, sortedResults.slice(1));
    }

    return fusedText;
  }

  // Advanced text corrections
  private applyAdvancedTextCorrections(text: string): string {
    let corrected = text;

    // Fix URL patterns (improved from original)
    corrected = corrected.replace(/\b(www|WWW)[@\s]+([a-zA-Z0-9.-]+)\b/g, 'www.$2');
    corrected = corrected.replace(/\b([a-zA-Z0-9-]+)[@\s]+(com|org|net|edu|gov|info|biz)\b/gi, '$1.$2');
    
    // Fix email patterns
    corrected = corrected.replace(/\b([a-zA-Z0-9._-]+)[@\s]+([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g, '$1@$2');
    
    // Fix phone numbers
    corrected = corrected.replace(/\b(\d{3})[\s-]?(\d{3})[\s-]?(\d{4})\b/g, '$1-$2-$3');
    
    // Fix common OCR character mistakes
    corrected = corrected.replace(/\b0([a-zA-Z])/g, 'o$1');
    corrected = corrected.replace(/\b([a-zA-Z])0\b/g, '$1o');
    corrected = corrected.replace(/\b5([a-zA-Z])/g, 's$1');
    corrected = corrected.replace(/\b1([a-zA-Z])/g, 'l$1');
    
    // Clean up spacing
    corrected = corrected.replace(/\s{2,}/g, ' ').trim();
    
    return corrected;
  }

  // Cross-validate text with other results
  private crossValidateText(baseText: string, otherResults: OCRResult[]): string {
    let validated = baseText;
    
    // Look for common patterns across results to fix mistakes
    for (const result of otherResults) {
      if (result.confidence > 50) {
        // Cross-validate URLs, emails, and other patterns
        const urlMatches = result.text.match(/\b(https?:\/\/|www\.)[^\s]+/gi) || [];
        const emailMatches = result.text.match(/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/gi) || [];
        
        // Replace with higher confidence matches
        urlMatches.forEach(url => {
          if (!validated.includes(url) && url.length > 5) {
            validated += ` ${url}`;
          }
        });
        
        emailMatches.forEach(email => {
          if (!validated.includes(email)) {
            validated += ` ${email}`;
          }
        });
      }
    }
    
    return validated;
  }

  // Helper methods for image processing
  private async fileToCanvas(file: File): Promise<HTMLCanvasElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        resolve(canvas);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  private async canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png', 1.0);
    });
  }

  private async applyTensorFlowEnhancements(tensor: tf.Tensor3D): Promise<tf.Tensor3D> {
    // Apply image enhancements using TensorFlow operations
    let enhanced = tensor as tf.Tensor3D;
    
    try {
      // Normalize
      enhanced = tf.div(enhanced, 255.0) as tf.Tensor3D;
      
      // Increase contrast
      const mean = tf.mean(enhanced);
      enhanced = tf.add(tf.mul(tf.sub(enhanced, mean), 1.5), mean) as tf.Tensor3D;
      
      // Apply sharpening filter using depthwise convolution across RGB channels
      // Kernel shape must be [filterHeight, filterWidth, inChannels, channelMultiplier]
      const baseKernelValues = [
        0, -1, 0,
        -1, 5, -1,
        0, -1, 0
      ];
      const baseKernel = tf.tensor4d(baseKernelValues, [3, 3, 1, 1], 'float32');
      const inChannels = enhanced.shape[2]; // expect 3 (RGB)
      const depthwiseKernel = tf.tile(baseKernel, [1, 1, inChannels, 1]); // [3,3,3,1]
      
      const expanded = enhanced.expandDims(0) as tf.Tensor4D; // [1,H,W,C]
      const convolved = tf.depthwiseConv2d(expanded, depthwiseKernel, [1, 1], 'same') as tf.Tensor4D;
      enhanced = convolved.squeeze([0]) as tf.Tensor3D;
      
      // Clamp values
      enhanced = tf.clipByValue(enhanced, 0, 1) as tf.Tensor3D;
      
      // Convert back to 0-255 range
      enhanced = tf.mul(enhanced, 255) as tf.Tensor3D;
      
      // Cleanup intermediate tensors
      expanded.dispose();
      convolved.dispose();
      baseKernel.dispose();
      depthwiseKernel.dispose();
      mean.dispose();
      
      return enhanced;
    } catch (e) {
      console.warn('TensorFlow enhancement fallback used:', e);
      // In case of any failure, return the original tensor scaled back
      return tf.mul(enhanced, 1) as tf.Tensor3D;
    }
  }

  // Image variant creation methods
  private async createSuperResolutionVariant(canvas: HTMLCanvasElement): Promise<File | null> {
    try {
      const ctx = canvas.getContext('2d')!;
      const scaledCanvas = document.createElement('canvas');
      const scaledCtx = scaledCanvas.getContext('2d')!;
      
      scaledCanvas.width = canvas.width * 2;
      scaledCanvas.height = canvas.height * 2;
      
      scaledCtx.imageSmoothingEnabled = false;
      scaledCtx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);
      
      const blob = await this.canvasToBlob(scaledCanvas);
      return new File([blob], 'super_res.png', { type: 'image/png' });
    } catch (error) {
      return null;
    }
  }

  private async createContrastEnhancedVariant(canvas: HTMLCanvasElement): Promise<File | null> {
    try {
      const enhancedCanvas = document.createElement('canvas');
      const ctx = enhancedCanvas.getContext('2d')!;
      enhancedCanvas.width = canvas.width;
      enhancedCanvas.height = canvas.height;
      
      ctx.filter = 'contrast(200%) brightness(110%)';
      ctx.drawImage(canvas, 0, 0);
      
      const blob = await this.canvasToBlob(enhancedCanvas);
      return new File([blob], 'contrast_enhanced.png', { type: 'image/png' });
    } catch (error) {
      return null;
    }
  }

  private async createDenoiseVariant(canvas: HTMLCanvasElement): Promise<File | null> {
    try {
      const denoiseCanvas = document.createElement('canvas');
      const ctx = denoiseCanvas.getContext('2d')!;
      denoiseCanvas.width = canvas.width;
      denoiseCanvas.height = canvas.height;
      
      ctx.filter = 'blur(0.5px)';
      ctx.drawImage(canvas, 0, 0);
      ctx.filter = 'none';
      
      const blob = await this.canvasToBlob(denoiseCanvas);
      return new File([blob], 'denoised.png', { type: 'image/png' });
    } catch (error) {
      return null;
    }
  }

  private async createSharpnessEnhancedVariant(canvas: HTMLCanvasElement): Promise<File | null> {
    try {
      const sharpCanvas = document.createElement('canvas');
      const ctx = sharpCanvas.getContext('2d')!;
      sharpCanvas.width = canvas.width;
      sharpCanvas.height = canvas.height;
      
      // Apply multiple enhancement filters
      ctx.filter = 'contrast(150%) brightness(105%) saturate(0%)';
      ctx.drawImage(canvas, 0, 0);
      
      const blob = await this.canvasToBlob(sharpCanvas);
      return new File([blob], 'sharpened.png', { type: 'image/png' });
    } catch (error) {
      return null;
    }
  }

  private async createGrayscaleOptimizedVariant(canvas: HTMLCanvasElement): Promise<File | null> {
    try {
      const grayCanvas = document.createElement('canvas');
      const ctx = grayCanvas.getContext('2d')!;
      grayCanvas.width = canvas.width;
      grayCanvas.height = canvas.height;
      
      ctx.filter = 'grayscale(100%) contrast(180%) brightness(110%)';
      ctx.drawImage(canvas, 0, 0);
      
      const blob = await this.canvasToBlob(grayCanvas);
      return new File([blob], 'grayscale_optimized.png', { type: 'image/png' });
    } catch (error) {
      return null;
    }
  }

  private cleanVisionModelOutput(text: string): string {
    return text
      .replace(/^(Here is|This is|The text says|I can see|The image contains).*?:/gi, '')
      .replace(/^(Text:|Content:|Image text:|OCR result:)/gi, '')
      .replace(/\b(appears to be|seems to|looks like|might be|could be)\b.*$/gim, '')
      .replace(/\b(handwritten|printed|typed|scanned|document|image|photo)\b/gi, '')
      .replace(/^\s*[-*•]\s*/gm, '')
      .replace(/^["']/gm, '')
      .replace(/["']$/gm, '')
      .trim();
  }

  private async enhanceTextWithContext(text: string, file: File): Promise<string> {
    // Use caption model to understand image context
    if (this.captionPipeline && text.length > 10) {
      try {
        const caption = await this.captionPipeline(file);
        if (caption && caption[0]?.generated_text) {
          const context = caption[0].generated_text.toLowerCase();
          
          // If it's clearly a business card or document, apply specific corrections
          if (context.includes('business') || context.includes('card') || context.includes('document')) {
            text = this.applyBusinessCardCorrections(text);
          }
        }
      } catch (error) {
        console.log('Context enhancement failed:', error);
      }
    }
    
    return text;
  }

  private applyBusinessCardCorrections(text: string): string {
    let corrected = text;
    
    // Business card specific patterns
    corrected = corrected.replace(/\b(CEO|CTO|CFO|VP|President|Manager|Director)\s*[@|]\s*/gi, '$1 ');
    corrected = corrected.replace(/\b(Phone|Tel|Mobile|Cell)\s*[:@|]\s*/gi, '$1: ');
    corrected = corrected.replace(/\b(Email|E-mail)\s*[:@|]\s*/gi, '$1: ');
    corrected = corrected.replace(/\b(www)\s*[@|]\s*/gi, 'www.');
    
    return corrected;
  }
}

// Singleton instance
export const advancedOCREngine = new AdvancedOCREngine();