import React, { useState, useRef, useEffect } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import ReviewSection from '@/components/ReviewSection';
import ImageUpload from '@/components/ImageUpload';
import ImageDisplay from '@/components/ImageDisplay';
import CropModal from '@/components/CropModal';
import ProcessingOptions from '@/components/ProcessingOptions';
import BatchControls from '@/components/BatchControls';
import ThemeToggle from '@/components/ThemeToggle';
import { extractTextFromImage } from '@/utils/ocrExtraction';
import { correctRotation, preprocessImage } from '@/utils/imageProcessing';
import { detectTables, tableToCSV } from '@/utils/tableDetection';
import { ImageFile, ProcessingOptions as ProcessingOptionsType } from '@/types/ImageTypes';

const ImageToTextExtractor = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [currentImageForCrop, setCurrentImageForCrop] = useState<ImageFile | null>(null);
  const [showCopyTooltip, setShowCopyTooltip] = useState<boolean>(false);
  const [processingOptions, setProcessingOptions] = useState<ProcessingOptionsType>({
    enhanceImage: true,
    correctRotation: true,
    reduceNoise: true,
    detectTables: false
  });
  const uploadedImageRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const extractText = async (imageId?: string) => {
    const imagesToProcess = imageId ? images.filter(img => img.id === imageId) : images.filter(img => !img.text && !img.isProcessing);
    
    if (imagesToProcess.length === 0) return;

    // Update processing state
    setImages(prev => prev.map(img => 
      imagesToProcess.some(processImg => processImg.id === img.id) 
        ? { ...img, isProcessing: true, text: '' }
        : img
    ));

    for (let i = 0; i < imagesToProcess.length; i++) {
      const image = imagesToProcess[i];
      setProgress((i / imagesToProcess.length) * 100);

      try {
        let fileToProcess = image.file;

        // Apply processing options
        if (processingOptions.correctRotation) {
          fileToProcess = await correctRotation(fileToProcess);
        }

        if (processingOptions.enhanceImage || processingOptions.reduceNoise) {
          fileToProcess = await preprocessImage(fileToProcess);
        }

        const resultText = await extractTextFromImage(fileToProcess, (imgProgress) => {
          const totalProgress = ((i + imgProgress / 100) / imagesToProcess.length) * 100;
          setProgress(totalProgress);
        });

        let finalText = resultText;

        // Detect tables if option is enabled
        if (processingOptions.detectTables && resultText) {
          const tables = detectTables(resultText);
          if (tables.length > 0) {
            const tableInfo = tables.map((table, index) => 
              `\n--- Table ${index + 1} (${table.rows}x${table.cols}) ---\n${tableToCSV(table)}`
            ).join('\n');
            finalText = resultText + '\n\n=== DETECTED TABLES ===' + tableInfo;
          }
        }

        setImages(prev => prev.map(img => 
          img.id === image.id 
            ? { ...img, text: finalText, isProcessing: false }
            : img
        ));

        toast({
          title: "Text extracted successfully",
          description: `${finalText.length} characters extracted from ${image.file.name}`,
          variant: "default"
        });

      } catch (error) {
        console.error('OCR Error:', error);
        
        const errorText = `Text extraction failed for ${image.file.name}. Try using a clearer image with better contrast.`;
        
        setImages(prev => prev.map(img => 
          img.id === image.id 
            ? { ...img, text: errorText, isProcessing: false }
            : img
        ));
        
        toast({
          title: "Extraction failed",
          description: `Failed to process ${image.file.name}`,
          variant: "destructive"
        });
      }
    }

    setProgress(100);
    setTimeout(() => setProgress(0), 2000);
  };

  const addImage = (file: File) => {
    console.log('Adding image:', file.name, 'Size:', file.size, 'Type:', file.type);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 10MB",
        variant: "destructive"
      });
      return;
    }

    try {
      const url = URL.createObjectURL(file);
      const newImage: ImageFile = {
        id: `image-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        url,
        text: '',
        isProcessing: false,
        uploadTime: Date.now()
      };
      
      setImages(prev => [...prev, newImage]);
      setProgress(0);
      
      toast({
        title: "Image uploaded",
        description: `${file.name} ready for extraction`,
        variant: "default"
      });
      
      console.log('Image uploaded successfully:', file.name);
      
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = async (text: string) => {
    if (text) {
      try {
        await navigator.clipboard.writeText(text);
        setShowCopyTooltip(true);
        setTimeout(() => setShowCopyTooltip(false), 2000);
        toast({
          title: "Copied to clipboard",
          variant: "default"
        });
      } catch (error) {
        console.error('Copy failed:', error);
        toast({
          title: "Copy failed",
          variant: "destructive"
        });
      }
    }
  };

  const downloadText = (text: string, filename?: string) => {
    if (text) {
      try {
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || `extracted-text-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Download started",
          variant: "default"
        });
      } catch (error) {
        console.error('Download failed:', error);
        toast({
          title: "Download failed",
          variant: "destructive"
        });
      }
    }
  };

  const removeImage = (imageId: string) => {
    setImages(prev => {
      const imageToRemove = prev.find(img => img.id === imageId);
      if (imageToRemove?.url) {
        URL.revokeObjectURL(imageToRemove.url);
      }
      return prev.filter(img => img.id !== imageId);
    });
  };

  const startOver = () => {
    images.forEach(img => {
      if (img.url) {
        URL.revokeObjectURL(img.url);
      }
    });
    setImages([]);
    setProgress(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCropModal = (image: ImageFile) => {
    setCurrentImageForCrop(image);
    setCropModalOpen(true);
  };

  const closeCropModal = () => {
    setCropModalOpen(false);
    setCurrentImageForCrop(null);
  };

  const handleCropComplete = (croppedFile: File) => {
    if (!currentImageForCrop) return;
    
    if (currentImageForCrop.url) {
      URL.revokeObjectURL(currentImageForCrop.url);
    }
    
    const croppedUrl = URL.createObjectURL(croppedFile);
    setImages(prev => prev.map(img => 
      img.id === currentImageForCrop.id 
        ? { ...img, file: croppedFile, url: croppedUrl, text: '', uploadTime: Date.now() }
        : img
    ));
  };

  const handleTextChange = (imageId: string, text: string) => {
    setImages(prev => prev.map(img => 
      img.id === imageId ? { ...img, text } : img
    ));
  };

  // Auto-scroll to uploaded images
  useEffect(() => {
    if (images.length > 0 && uploadedImageRef.current) {
      uploadedImageRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  }, [images.length]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      images.forEach(img => {
        if (img.url) {
          URL.revokeObjectURL(img.url);
        }
      });
    };
  }, []);

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto space-y-6">
        <ThemeToggle />
        
        {/* Image Upload Section */}
        <ImageUpload onImageSelect={addImage} />

        {/* Processing Options */}
        <ProcessingOptions 
          options={processingOptions}
          onChange={setProcessingOptions}
        />

        {/* Batch Controls */}
        {images.length > 1 && (
          <BatchControls
            images={images}
            onExtractAll={() => extractText()}
            onClearAll={startOver}
            onDownloadAll={() => {
              const allText = images.map((img, index) => 
                `=== Image ${index + 1}: ${img.file.name} ===\n${img.text}\n\n`
              ).join('');
              downloadText(allText, 'batch-extracted-text.txt');
            }}
          />
        )}

        {/* Uploaded Images Display */}
        {images.length > 0 && (
          <div ref={uploadedImageRef} className="space-y-6">
            {images.map((image) => (
              <ImageDisplay
                key={image.id}
                image={image}
                progress={progress}
                showCopyTooltip={showCopyTooltip}
                onExtractText={() => extractText(image.id)}
                onCopyText={copyToClipboard}
                onDownloadText={(text) => downloadText(text, `${image.file.name}-text.txt`)}
                onRemove={() => removeImage(image.id)}
                onOpenCrop={() => openCropModal(image)}
                onTextChange={(text) => handleTextChange(image.id, text)}
              />
            ))}

            {images.some(img => img.text && !img.isProcessing) && (
              <ReviewSection className="mt-6" />
            )}
          </div>
        )}

        {/* Crop Modal */}
        <CropModal
          isOpen={cropModalOpen}
          onClose={closeCropModal}
          image={currentImageForCrop}
          onCropComplete={handleCropComplete}
        />
      </div>
    </TooltipProvider>
  );
};

export default ImageToTextExtractor;
