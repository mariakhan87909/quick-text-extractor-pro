import heic2any from "heic2any";

// PDF.js types
interface PDFDocumentProxy {
  numPages: number;
  getPage(pageNumber: number): Promise<PDFPageProxy>;
}

interface PDFPageProxy {
  getViewport(params: { scale: number }): { width: number; height: number };
  render(params: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }): { promise: Promise<void> };
}

// Dynamically load PDF.js from CDN to avoid top-level await build issues
const loadPdfJs = async (): Promise<any> => {
  // Check if already loaded
  if ((window as any).pdfjsLib) {
    return (window as any).pdfjsLib;
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs";
    script.type = "module";
    
    // For module scripts, we need a different approach
    const moduleScript = document.createElement("script");
    moduleScript.type = "module";
    moduleScript.textContent = `
      import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs';
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs';
      window.pdfjsLib = pdfjsLib;
      window.dispatchEvent(new Event('pdfjs-loaded'));
    `;
    
    const onLoad = () => {
      window.removeEventListener("pdfjs-loaded", onLoad);
      resolve((window as any).pdfjsLib);
    };
    
    window.addEventListener("pdfjs-loaded", onLoad);
    
    document.head.appendChild(moduleScript);
    
    // Timeout fallback
    setTimeout(() => {
      if (!(window as any).pdfjsLib) {
        reject(new Error("Failed to load PDF.js"));
      }
    }, 10000);
  });
};


/**
 * Check if a file is HEIC/HEIF format
 */
export const isHeicFile = (file: File): boolean => {
  const fileName = file.name.toLowerCase();
  const mimeType = file.type.toLowerCase();
  
  return (
    fileName.endsWith('.heic') ||
    fileName.endsWith('.heif') ||
    mimeType === 'image/heic' ||
    mimeType === 'image/heif'
  );
};

/**
 * Check if a file is a PDF
 */
export const isPdfFile = (file: File): boolean => {
  const fileName = file.name.toLowerCase();
  const mimeType = file.type.toLowerCase();
  
  return fileName.endsWith('.pdf') || mimeType === 'application/pdf';
};

/**
 * Convert HEIC/HEIF to JPEG
 */
export const convertHeicToJpeg = async (file: File): Promise<File> => {
  try {
    const blob = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.9
    });
    
    // heic2any can return an array or single blob
    const resultBlob = Array.isArray(blob) ? blob[0] : blob;
    
    const newFileName = file.name.replace(/\.(heic|heif)$/i, '.jpg');
    return new File([resultBlob], newFileName, { type: 'image/jpeg' });
  } catch (error) {
    console.error('HEIC conversion error:', error);
    throw new Error('Failed to convert HEIC/HEIF image. Please try a different format.');
  }
};

/**
 * Convert a single PDF page to an image
 */
const renderPdfPageToImage = async (
  page: any,
  scale: number = 2
): Promise<Blob> => {
  const viewport = page.getViewport({ scale });
  
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  
  if (!context) {
    throw new Error('Could not get canvas context');
  }
  
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  
  await page.render({
    canvasContext: context,
    viewport: viewport
  }).promise;
  
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to convert PDF page to image'));
        }
      },
      'image/jpeg',
      0.92
    );
  });
};

/**
 * Convert PDF to array of image files (one per page)
 */
export const convertPdfToImages = async (
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<File[]> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfjsLib = await loadPdfJs();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    const totalPages = pdf.numPages;
    const images: File[] = [];
    
    // Limit to first 20 pages to prevent memory issues
    const maxPages = Math.min(totalPages, 20);
    
    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      if (onProgress) {
        onProgress(pageNum, maxPages);
      }
      
      const page = await pdf.getPage(pageNum);
      const imageBlob = await renderPdfPageToImage(page);
      
      const baseName = file.name.replace(/\.pdf$/i, '');
      const imageName = `${baseName}_page${pageNum}.jpg`;
      const imageFile = new File([imageBlob], imageName, { type: 'image/jpeg' });
      
      images.push(imageFile);
    }
    
    return images;
  } catch (error) {
    console.error('PDF conversion error:', error);
    throw new Error('Failed to convert PDF. Please make sure the file is a valid PDF.');
  }
};

/**
 * Process a file - convert if needed (HEIC, PDF) or return as-is
 */
export const processUploadedFile = async (
  file: File,
  onProgress?: (message: string) => void
): Promise<{ files: File[]; wasConverted: boolean; conversionType?: 'heic' | 'pdf' }> => {
  // Handle HEIC/HEIF files
  if (isHeicFile(file)) {
    if (onProgress) onProgress('Converting HEIC to JPEG...');
    const convertedFile = await convertHeicToJpeg(file);
    return { files: [convertedFile], wasConverted: true, conversionType: 'heic' };
  }
  
  // Handle PDF files
  if (isPdfFile(file)) {
    if (onProgress) onProgress('Converting PDF pages to images...');
    const imageFiles = await convertPdfToImages(file, (current, total) => {
      if (onProgress) onProgress(`Converting PDF page ${current}/${total}...`);
    });
    return { files: imageFiles, wasConverted: true, conversionType: 'pdf' };
  }
  
  // Return as-is for regular images
  return { files: [file], wasConverted: false };
};

/**
 * Check content type from URL response to determine if it's a PDF
 */
export const isPdfContentType = (contentType: string | null): boolean => {
  return contentType?.toLowerCase().includes('application/pdf') || false;
};

/**
 * Supported file extensions for display
 */
export const SUPPORTED_FORMATS = ['PNG', 'JPG', 'JPEG', 'WEBP', 'GIF', 'JFIF', 'HEIC', 'HEIF', 'PDF'];

/**
 * Accept string for file input
 */
export const FILE_ACCEPT = 'image/*,.heic,.heif,.pdf,application/pdf';
