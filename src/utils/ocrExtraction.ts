import Tesseract from 'tesseract.js';

// Thorough OCR extraction with multiple strategies for complete text capture
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting thorough OCR extraction for:', file.name);
  
  onProgress(5);
  
  try {
    // Run multiple OCR strategies to capture all text
    console.log('Running multiple OCR strategies for complete text capture...');
    const results = await runMultipleOCRStrategies(file, onProgress, 10, 90);
    
    onProgress(95);
    
    // Select the best result that captured the most text
    const bestResult = selectBestResult(results);
    
    // Clean text minimally to preserve URLs and special content
    const cleanedText = preservativeTextCleaning(bestResult);

    onProgress(100);

    console.log('OCR completed with thorough extraction');
    console.log('Best result length:', bestResult.length);
    console.log('Final text length:', cleanedText.length);

    if (cleanedText.length === 0) {
      return 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }
};

// Run multiple OCR strategies to capture all text thoroughly
const runMultipleOCRStrategies = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; strategy: string }>> => {
  
  const strategies = [
    {
      name: 'Auto-Detection (Slow)',
      config: {
        tessedit_pageseg_mode: '3', // Fully automatic page segmentation
        tessedit_ocr_engine_mode: '1', // Neural nets LSTM engine
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_enable_doc_dict: '1',
        tessedit_enable_bigram_correction: '0', // Disable to prevent hallucinations
      }
    },
    {
      name: 'Single-Block Mode',
      config: {
        tessedit_pageseg_mode: '6', // Uniform block of text
        tessedit_ocr_engine_mode: '2', // Legacy + LSTM engines
        preserve_interword_spaces: '1',
        user_defined_dpi: '300'
      }
    },
    {
      name: 'Sparse-Text Mode', 
      config: {
        tessedit_pageseg_mode: '11', // Find as much text as possible
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300'
      }
    },
    {
      name: 'Raw-Line Mode',
      config: {
        tessedit_pageseg_mode: '13', // Raw line, treat as single text line
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300'
      }
    },
    {
      name: 'Text Detection Mode',
      config: {
        tessedit_pageseg_mode: '12', // Sparse text with OSD
        tessedit_ocr_engine_mode: '1',
        preserve_interword_spaces: '1',
        user_defined_dpi: '300'
      }
    }
  ];

  const results: Array<{ text: string; confidence: number; strategy: string }> = [];
  const progressStep = (endProgress - startProgress) / strategies.length;

  // Run strategies sequentially to be more thorough and slow
  for (let i = 0; i < strategies.length; i++) {
    const strategy = strategies[i];
    const currentProgress = startProgress + (i * progressStep);
    
    try {
      console.log(`Running ${strategy.name} (${i + 1}/${strategies.length})...`);
      
      // Add delay to slow down processing for thoroughness
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const result = await performOCRWithConfig(file, strategy.config);
      
      if (result.text && result.text.trim().length > 0) {
        const strategyResult = {
          text: result.text,
          confidence: result.confidence,
          strategy: strategy.name
        };
        
        console.log(`${strategy.name} - confidence: ${Math.round(result.confidence)}%, length: ${result.text.length}`);
        results.push(strategyResult);
      }
      
      onProgress(currentProgress + progressStep);
      
    } catch (error) {
      console.error(`${strategy.name} failed:`, error);
      onProgress(currentProgress + progressStep);
    }
  }

  return results;
};

// Select the best result with most comprehensive text
const selectBestResult = (
  results: Array<{ text: string; confidence: number; strategy: string }>
): string => {
  if (results.length === 0) return '';
  
  // Score results based on text length and quality indicators
  const scoredResults = results.map(result => {
    const textLength = result.text.length;
    const wordCount = result.text.split(/\s+/).filter(word => word.length > 0).length;
    const urlCount = (result.text.match(/https?:\/\/[^\s]+/g) || []).length;
    const emailCount = (result.text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).length;
    const lineCount = result.text.split('\n').filter(line => line.trim().length > 0).length;
    
    // Heavily favor results with more content, URLs, and emails
    const score = (textLength * 2) + (wordCount * 10) + (urlCount * 100) + (emailCount * 50) + (lineCount * 5) + (result.confidence * 0.5);
    
    return {
      ...result,
      score,
      metrics: { textLength, wordCount, urlCount, emailCount, lineCount }
    };
  });
  
  // Sort by score and select the best
  scoredResults.sort((a, b) => b.score - a.score);
  
  const bestResult = scoredResults[0];
  console.log(`✓ Selected: ${bestResult.strategy} (score: ${bestResult.score.toFixed(1)})`);
  console.log(`  Text: ${bestResult.metrics.textLength} chars, ${bestResult.metrics.wordCount} words, ${bestResult.metrics.lineCount} lines`);
  console.log(`  URLs: ${bestResult.metrics.urlCount}, Emails: ${bestResult.metrics.emailCount}`);
  
  return bestResult.text;
};

// Perform OCR with specific configuration
const performOCRWithConfig = async (
  file: File,
  config: Record<string, string>
): Promise<{ text: string; confidence: number }> => {
  const worker = await Tesseract.createWorker('eng');
  
  try {
    await worker.setParameters(config);
    
    const { data } = await worker.recognize(file);
    
    const extractedText = data.text || '';
    const confidence = data.confidence || 0;
    
    await worker.terminate();
    return { text: extractedText, confidence };
    
  } catch (error) {
    await worker.terminate();
    console.error('OCR with config failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Preservative text cleaning - keep URLs and special content intact
const preservativeTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    // Only normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    
    // Remove only obvious artifacts while preserving URLs and special content
    .replace(/_{6,}/g, '') // Very long underscores only
    .replace(/\.{6,}/g, '...') // Very excessive dots only
    
    // Clean up excessive spacing but preserve structure
    .replace(/[ \t]{4,}/g, ' ') // Only reduce very excessive spaces (4+ to 1)
    .replace(/\n{5,}/g, '\n\n\n\n') // Limit excessive line breaks (5+ to 4)
    
    // Keep all URLs, emails, and special characters intact
    .trim();
};
