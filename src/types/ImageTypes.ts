
export interface ImageFile {
  file: File;
  url: string;
  text: string;
  isProcessing: boolean;
  uploadTime: number;
}

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}
