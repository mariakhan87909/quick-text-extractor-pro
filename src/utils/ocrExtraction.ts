import Tesseract from 'tesseract.js';
import { validateExtractedText } from './textValidation';
import { preprocessImage } from './imageProcessing';

// Simple, accurate OCR without aggressive processing
export const extractTextFromImage = async (
  file: File,
  onProgress: (progress: number) => void
): Promise<string> => {
  console.log('Starting simple OCR extraction for:', file.name);
  
  onProgress(10);
  
  try {
    // Skip preprocessing - use original image
    console.log('Using original image for OCR...');
    onProgress(25);
    
    // Run basic OCR with minimal configuration
    console.log('Running basic OCR...');
    const ocrResult = await runBasicOCR(file, onProgress, 25, 85);
    
    onProgress(90);
    
    // Minimal cleaning - only remove obvious artifacts
    const cleanedText = minimalTextCleaning(ocrResult.text);

    onProgress(100);

    console.log('OCR completed');
    console.log('Raw text length:', ocrResult.text.length);
    console.log('Cleaned text length:', cleanedText.length);
    console.log('Confidence:', ocrResult.confidence);

    if (cleanedText.length === 0) {
      return 'No readable text could be detected in the image. Please ensure the image contains clear, readable text.';
    }

    return cleanedText;
    
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error('Text extraction failed. Please try with a clearer image.');
  }
};

// Enhanced function to remove emojis from text
const removeEmojis = (text: string): string => {
  // More comprehensive emoji regex pattern including all Unicode emoji ranges
  const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1F018}-\u{1F270}]|[\u{238C}-\u{2454}]|[\u{20D0}-\u{20FF}]|[\u{FE00}-\u{FE0F}]|[\u{1F200}-\u{1F2FF}]|[\u{E000}-\u{F8FF}]|[\u{1F004}]|[\u{1F0CF}]|[\u{1F170}-\u{1F251}]|[\u{1F910}-\u{1F96B}]|[\u{1F980}-\u{1F997}]|[\u{1F9C0}-\u{1F9FF}]|[\u{1FA70}-\u{1FAFF}]|[\u{2194}-\u{2199}]|[\u{21A9}-\u{21AA}]|[\u{231A}-\u{231B}]|[\u{2328}]|[\u{23CF}]|[\u{23E9}-\u{23F3}]|[\u{23F8}-\u{23FA}]|[\u{24C2}]|[\u{25AA}-\u{25AB}]|[\u{25B6}]|[\u{25C0}]|[\u{25FB}-\u{25FE}]|[\u{2600}-\u{2604}]|[\u{260E}]|[\u{2611}]|[\u{2614}-\u{2615}]|[\u{2618}]|[\u{261D}]|[\u{2620}]|[\u{2622}-\u{2623}]|[\u{2626}]|[\u{262A}]|[\u{262E}-\u{262F}]|[\u{2638}-\u{263A}]|[\u{2640}]|[\u{2642}]|[\u{2648}-\u{2653}]|[\u{265F}-\u{2660}]|[\u{2663}]|[\u{2665}-\u{2666}]|[\u{2668}]|[\u{267B}]|[\u{267E}-\u{267F}]|[\u{2692}-\u{2697}]|[\u{2699}]|[\u{269B}-\u{269C}]|[\u{26A0}-\u{26A1}]|[\u{26AA}-\u{26AB}]|[\u{26B0}-\u{26B1}]|[\u{26BD}-\u{26BE}]|[\u{26C4}-\u{26C5}]|[\u{26C8}]|[\u{26CE}-\u{26CF}]|[\u{26D1}]|[\u{26D3}-\u{26D4}]|[\u{26E9}-\u{26EA}]|[\u{26F0}-\u{26F5}]|[\u{26F7}-\u{26FA}]|[\u{26FD}]|[\u{2702}]|[\u{2705}]|[\u{2708}-\u{270D}]|[\u{270F}]|[\u{2712}]|[\u{2714}]|[\u{2716}]|[\u{271D}]|[\u{2721}]|[\u{2728}]|[\u{2733}-\u{2734}]|[\u{2744}]|[\u{2747}]|[\u{274C}]|[\u{274E}]|[\u{2753}-\u{2755}]|[\u{2757}]|[\u{2763}-\u{2764}]|[\u{2795}-\u{2797}]|[\u{27A1}]|[\u{27B0}]|[\u{27BF}]|[\u{2934}-\u{2935}]|[\u{2B05}-\u{2B07}]|[\u{2B1B}-\u{2B1C}]|[\u{2B50}]|[\u{2B55}]|[\u{3030}]|[\u{303D}]|[\u{3297}]|[\u{3299}]/gu;
  
  // Additional patterns for complex emojis and skin tone modifiers
  const skinToneModifiers = /[\u{1F3FB}-\u{1F3FF}]/gu;
  const zwjSequences = /[\u{200D}]/gu;
  const variationSelectors = /[\u{FE0E}-\u{FE0F}]/gu;
  
  let cleanedText = text
    .replace(emojiRegex, '')
    .replace(skinToneModifiers, '')
    .replace(zwjSequences, '')
    .replace(variationSelectors, '');
  
  // Don't filter characters - let OCR capture everything
  // cleanedText = cleanedText.replace(/[^\u0000-\u007F\u0080-\u00FF\u0100-\u017F\u0180-\u024F\u1E00-\u1EFF\u2000-\u206F\u20A0-\u20CF\u2100-\u214F\s\n\r\t.,!?;:()\[\]{}"'`~@#$%^&*+=_|\\/<>-]/g, '');
  
  return cleanedText.trim();
};

// Basic OCR with minimal configuration
const runBasicOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<{ text: string; confidence: number }> => {
  
  try {
    console.log('Running basic OCR with no preprocessing...');
    onProgress(startProgress + 30);
    
    const worker = await Tesseract.createWorker('eng');
    
    // Absolutely minimal configuration - let Tesseract do its job
    await worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Fully automatic page segmentation
      tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY, // Neural nets LSTM engine only
      preserve_interword_spaces: '1', // Keep spacing
      user_defined_dpi: '300'
      // NO character restrictions, NO corrections, NO dictionaries
    });
    
    onProgress(startProgress + 50);
    
    const { data } = await worker.recognize(file);
    
    await worker.terminate();
    
    const extractedText = data.text || '';
    const confidence = data.confidence || 0;
    
    console.log(`Basic OCR completed - confidence: ${Math.round(confidence)}%, raw length: ${extractedText.length}`);
    
    return { text: extractedText, confidence };
    
  } catch (error) {
    console.error('Basic OCR failed:', error);
    return { text: '', confidence: 0 };
  }
};

// Minimal text cleaning - preserve everything meaningful
const minimalTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    // Only normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    
    // Remove only the most obvious artifacts
    .replace(/_{6,}/g, '') // Very long underscores only
    .replace(/\.{6,}/g, '...') // Very excessive dots only
    
    // Keep all spacing and formatting as-is
    .trim();
};

// Conservative OCR with single strategy to prevent hallucinations
const runConservativeOCR = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<{ text: string; confidence: number }> => {
  
  // Use only the most reliable strategy
  const strategy = {
    name: 'Conservative Mode',
    config: {
      tessedit_pageseg_mode: '3', // Fully automatic page segmentation
      tessedit_ocr_engine_mode: '1', // Neural nets LSTM engine
      preserve_interword_spaces: '1',
      user_defined_dpi: '300',
      // Conservative settings to prevent hallucinations
      tessedit_char_blacklist: '~`@#$%^&*()_+=[]{}|\\:";\'<>?/',
      tessedit_enable_doc_dict: '0', // Disable dictionary to avoid false words
      tessedit_enable_bigram_correction: '0', // Disable auto-correction
      load_system_dawg: '0', // Disable system dictionary
      load_freq_dawg: '0', // Disable frequency dictionary
      load_punc_dawg: '1', // Keep punctuation
      load_number_dawg: '1', // Keep numbers
      tessedit_unrej_any_wd: '0' // Don't accept uncertain words
    }
  };

  try {
    console.log(`Running ${strategy.name}...`);
    onProgress(startProgress + 20);
    
    const result = await performOCRWithConfig(file, strategy.config);
    
    onProgress(endProgress);
    
    if (result.text && result.text.trim().length > 0) {
      console.log(`${strategy.name} - confidence: ${Math.round(result.confidence)}%, length: ${result.text.length}`);
      return {
        text: result.text,
        confidence: result.confidence
      };
    }
    
    return { text: '', confidence: 0 };
    
  } catch (error) {
    console.error(`${strategy.name} failed:`, error);
    return { text: '', confidence: 0 };
  }
};

// Conservative text cleaning - minimal processing to preserve accuracy
const conservativeTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    // Only normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    
    // Remove only obvious artifacts
    .replace(/^[^\w\s\n.,!?;:()\-'"]+$/gm, '') // Lines with only symbols
    .replace(/_{4,}/g, '') // Long underscores
    .replace(/\.{4,}/g, '...') // Excessive dots
    
    // Minimal space cleanup
    .replace(/[ \t]{3,}/g, ' ') // Only excessive spaces
    .replace(/[ \t]+$/gm, '') // Trailing spaces
    
    .trim();
};

// Strict validation to prevent hallucinated text
const strictTextValidation = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  const lines = text.split('\n').map(line => line.trim());
  
  const validLines = lines.filter(line => {
    // Keep empty lines for structure
    if (line.length === 0) return true;
    
    // Remove lines that are mostly non-alphanumeric (likely artifacts)
    const alphanumericCount = (line.match(/[a-zA-Z0-9]/g) || []).length;
    const totalCount = line.length;
    const alphanumericRatio = alphanumericCount / totalCount;
    
    // Strict threshold - require at least 50% alphanumeric content
    if (alphanumericRatio < 0.5 && totalCount > 2) {
      return false;
    }
    
    // Remove lines with repeated characters (artifacts)
    if (/^(.)\1{3,}$/.test(line)) return false;
    
    // Remove lines that are just random symbols
    if (/^[^\w\s]{2,}$/.test(line) && !/[.,!?;:()\-'"]/.test(line)) {
      return false;
    }
    
    return true;
  });

  return validLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n') // Max 2 consecutive newlines
    .trim();
};

// Optimized OCR strategies for better speed and accuracy
const runMultipleOCRStrategies = async (
  file: File,
  onProgress: (progress: number) => void,
  startProgress: number,
  endProgress: number
): Promise<Array<{ text: string; confidence: number; strategy: string }>> => {
  
  // Expanded strategies for complete text capture
  const strategies = [
    {
      name: 'Auto-Detection Mode',
      config: {
        tessedit_pageseg_mode: '3', // Fully automatic page segmentation
        tessedit_ocr_engine_mode: '1', // Neural nets LSTM engine
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_enable_doc_dict: '1',
        tessedit_enable_bigram_correction: '1',
        load_system_dawg: '1',
        load_freq_dawg: '1',
        load_punc_dawg: '1',
        load_number_dawg: '1'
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
        user_defined_dpi: '300',
        tessedit_enable_dict_correction: '1'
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
    }
  ];

  const results: Array<{ text: string; confidence: number; strategy: string }> = [];
  const progressStep = (endProgress - startProgress) / strategies.length;

  // Run strategies in parallel for better speed
  const strategyPromises = strategies.map(async (strategy, index) => {
    const currentProgress = startProgress + ((index + 1) * progressStep);
    
    try {
      console.log(`Running ${strategy.name}...`);
      const result = await performOCRWithConfig(file, strategy.config);
      
      if (result.text && result.text.trim().length > 0) {
        // Apply enhanced character corrections
        const correctedText = applyEnhancedCorrections(result.text);
        
        const strategyResult = {
          text: correctedText,
          confidence: result.confidence,
          strategy: strategy.name
        };
        
        console.log(`${strategy.name} - confidence: ${Math.round(result.confidence)}%, length: ${correctedText.length}`);
        onProgress(currentProgress);
        return strategyResult;
      }
      
      onProgress(currentProgress);
      return null;
      
    } catch (error) {
      console.error(`${strategy.name} failed:`, error);
      onProgress(currentProgress);
      return null;
    }
  });

  // Wait for all strategies to complete
  const strategyResults = await Promise.all(strategyPromises);
  
  // Filter out null results
  strategyResults.forEach(result => {
    if (result) results.push(result);
  });

  return results;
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

// Enhanced character corrections with better accuracy
const applyEnhancedCorrections = (text: string): string => {
  return text
    // Fix common OCR character mistakes
    .replace(/\b([Tt])0\b/g, 'to')           // T0 -> to
    .replace(/\b([Tt])he\b/g, 'the')         // Ensure 'the' is lowercase
    .replace(/\b([Ff])0r\b/g, 'for')         // f0r -> for
    .replace(/\b([Aa])nd\b/g, 'and')         // Fix 'and' variations
    .replace(/\b([Oo])f\b/g, 'of')           // 0f -> of
    .replace(/\b([Ii])n\b/g, 'in')           // 1n -> in
    .replace(/\b([Ii])s\b/g, 'is')           // 1s -> is
    .replace(/\b([Ii])t\b/g, 'it')           // 1t -> it
    .replace(/\b([Ww])1th\b/g, '$1ith')      // w1th -> with
    .replace(/\b([Bb])ank\b/g, 'Bank')       // Fix Bank specifically
    .replace(/\b([Uu])BL\b/g, 'UBL')         // Fix UBL specifically
    
    // Enhanced digit-letter confusion fixes
    .replace(/([a-zA-Z])6([a-zA-Z])/g, '$1G$2')  // G as 6
    .replace(/([a-zA-Z])5([a-zA-Z])/g, '$1S$2')  // S as 5
    .replace(/([a-zA-Z])0([a-zA-Z])/g, '$1O$2')  // O as 0
    .replace(/([a-zA-Z])1([a-zA-Z])/g, '$1l$2')  // l as 1
    .replace(/([a-zA-Z])8([a-zA-Z])/g, '$1B$2')  // B as 8
    .replace(/([a-zA-Z])2([a-zA-Z])/g, '$1Z$2')  // Z as 2
    .replace(/([a-zA-Z])7([a-zA-Z])/g, '$1T$2')  // T as 7
    .replace(/([a-zA-Z])3([a-zA-Z])/g, '$1E$2')  // E as 3
    
    // Fix at word boundaries
    .replace(/\b6([a-zA-Z]{2,})/g, 'G$1')        // 6 at start -> G
    .replace(/\b5([a-zA-Z]{2,})/g, 'S$1')        // 5 at start -> S
    .replace(/\b0([a-zA-Z]{2,})/g, 'O$1')        // 0 at start -> O
    .replace(/\b1([a-zA-Z]{2,})/g, 'I$1')        // 1 at start -> I
    .replace(/([a-zA-Z]{2,})6\b/g, '$1G')        // 6 at end -> G
    .replace(/([a-zA-Z]{2,})5\b/g, '$1S')        // 5 at end -> S
    .replace(/([a-zA-Z]{2,})0\b/g, '$1O')        // 0 at end -> O
    .replace(/([a-zA-Z]{2,})1\b/g, '$1I')        // 1 at end -> I
    
    // Fix common word patterns
    .replace(/\bth3\b/g, 'the')                  // th3 -> the
    .replace(/\ban6\b/g, 'and')                  // an6 -> and
    .replace(/\b0n\b/g, 'on')                    // 0n -> on
    .replace(/\by0u\b/g, 'you')                  // y0u -> you
    .replace(/\bc0m\b/g, 'com')                  // c0m -> com
    .replace(/\bn0t\b/g, 'not')                  // n0t -> not
    .replace(/\bb3\b/g, 'be')                    // b3 -> be
    .replace(/\bh3\b/g, 'he')                    // h3 -> he
    .replace(/\bw3\b/g, 'we')                    // w3 -> we
    
    // Clean up multiple spaces but preserve intentional spacing
    .replace(/[ \t]{3,}/g, '  ')                 // Reduce excessive spaces to double
    .replace(/([.!?])\s+([A-Z])/g, '$1\n$2')     // Add line breaks after sentences if followed by capital
    .trim();
};

// Keep original function for backward compatibility
const applySmartCorrections = applyEnhancedCorrections;

// Enhanced result combination with better scoring algorithm
const combineAndSelectBestResult = (
  results: Array<{ text: string; confidence: number; strategy: string }>
): string => {
  if (results.length === 0) return '';
  
  // Enhanced scoring with multiple quality metrics
  const scoredResults = results.map(result => {
    const textLength = result.text.length;
    const wordCount = result.text.split(/\s+/).filter(word => word.length > 0).length;
    const lineCount = result.text.split('\n').filter(line => line.trim().length > 0).length;
    
    // Quality metrics
    const alphanumericRatio = (result.text.match(/[a-zA-Z0-9]/g) || []).length / Math.max(textLength, 1);
    const punctuationRatio = (result.text.match(/[.,!?;:()]/g) || []).length / Math.max(textLength, 1);
    const spaceRatio = (result.text.match(/\s/g) || []).length / Math.max(textLength, 1);
    const uppercaseRatio = (result.text.match(/[A-Z]/g) || []).length / Math.max(textLength, 1);
    
    // Calculate composite scores
    const lengthScore = Math.min(100, Math.sqrt(textLength) * 8); // Favor longer texts but with diminishing returns
    const wordScore = Math.min(100, wordCount * 12); // More weight on word count
    const lineScore = lineCount > 1 ? Math.min(50, lineCount * 8) : 0; // Bonus for multi-line text
    
    // Quality score based on text characteristics
    const qualityScore = (
      alphanumericRatio * 60 + // Main content
      Math.min(punctuationRatio * 200, 20) + // Reasonable punctuation
      Math.min(spaceRatio * 300, 30) + // Good spacing
      Math.min(uppercaseRatio * 100, 15) // Some capitals
    );
    
    // Confidence weight (OCR confidence is important but not everything)
    const confidenceScore = result.confidence * 0.8;
    
    // Strategy bonus (High-Accuracy Mode gets slight preference)
    const strategyBonus = result.strategy === 'High-Accuracy Mode' ? 5 : 0;
    
    // Calculate final score with weighted components
    const finalScore = (
      confidenceScore * 0.25 +    // 25% confidence
      qualityScore * 0.35 +       // 35% text quality  
      lengthScore * 0.15 +        // 15% length
      wordScore * 0.20 +          // 20% word count
      lineScore * 0.05 +          // 5% line bonus
      strategyBonus               // Small strategy bonus
    );
    
    return {
      ...result,
      finalScore,
      metrics: { 
        textLength, 
        wordCount, 
        lineCount,
        alphanumericRatio: Math.round(alphanumericRatio * 100),
        qualityScore: Math.round(qualityScore),
        confidenceScore: Math.round(confidenceScore)
      }
    };
  });
  
  // Sort by final score
  scoredResults.sort((a, b) => b.finalScore - a.finalScore);
  
  const bestResult = scoredResults[0];
  console.log(`✓ Selected: ${bestResult.strategy} (score: ${bestResult.finalScore.toFixed(1)})`);
  console.log(`  Metrics: ${bestResult.metrics.textLength} chars, ${bestResult.metrics.wordCount} words, ${bestResult.metrics.lineCount} lines`);
  console.log(`  Quality: ${bestResult.metrics.alphanumericRatio}% text, OCR: ${bestResult.metrics.confidenceScore}%`);
  
  return bestResult.text;
};

// Enhanced text cleaning - preserve original line structure
const enhancedTextCleaning = (text: string): string => {
  if (!text || text.trim().length === 0) return '';

  return text
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    
    // Remove obvious OCR artifacts but preserve line structure
    .replace(/^[^\w\s\n.,!?;:()\-'"]+$/gm, '')     // Lines with only symbols
    .replace(/^\s*[^\w\s\n.,!?]\s*$/gm, '')       // Single character noise lines
    .replace(/_{4,}/g, '')                         // Long underscores
    .replace(/\.{4,}/g, '...')                     // Excessive dots
    .replace(/-{4,}/g, '---')                      // Excessive dashes
    
    // Clean up spacing but preserve line breaks
    .replace(/[ \t]{2,}/g, ' ')                    // Multiple spaces
    .replace(/\n{4,}/g, '\n\n\n')                  // Only reduce excessive line breaks (4+ to 3)
    .replace(/[ \t]+$/gm, '')                      // Trailing spaces
    
    // Remove leading/trailing whitespace but preserve internal structure
    .trim();
};
