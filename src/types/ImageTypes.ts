
export interface ImageFile {
  id: string;
  file: File;
  url: string;
  text: string;
  rawText?: string;
  ultraVerifiedText?: string;
  hadUltraVerify?: boolean;
  correctionsApplied?: boolean;
  needsReview?: boolean;
  isProcessing: boolean;
  uploadTime: number;
  enhanced?: boolean;
  rotationCorrected?: boolean;
}

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ProcessingOptions {
  enhanceImage: boolean;
  correctRotation: boolean;
  reduceNoise: boolean;
  detectTables: boolean;
}
