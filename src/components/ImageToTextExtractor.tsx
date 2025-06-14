
import React, { useState, useRef, useEffect } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import ReviewSection from '@/components/ReviewSection';
import ImageUpload from '@/components/ImageUpload';
import ImageDisplay from '@/components/ImageDisplay';
import CropModal from '@/components/CropModal';
import { extractTextFromImage } from '@/utils/ocrExtraction';
import { ImageFile } from '@/types/ImageTypes';

const ImageToTextExtractor = () => {
  const [image, setImage] = useState<ImageFile | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [showCopyTooltip, setShowCopyTooltip] = useState<boolean>(false);
  const uploadedImageRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const extractText = async () => {
    if (!image) return;

    setImage(prev => prev ? { ...prev, isProcessing: true, text: '' } : null);
    setProgress(0);

    try {
      const resultText = await extractTextFromImage(image.file, setProgress);

      setImage(prev => prev ? { 
        ...prev, 
        text: resultText, 
        isProcessing: false 
      } : null);

      toast({
        title: "Text extraction completed",
        description: `Successfully extracted ${resultText.length} characters with high accuracy`,
        variant: "default"
      });

      setTimeout(() => setProgress(0), 2000);

    } catch (error) {
      console.error('OCR Error:', error);
      
      setProgress(0);
      
      const errorText = `Failed to extract text from this image.\n\nTips for better results:\n• Use high-quality, clear images\n• Ensure good contrast between text and background\n• Avoid blurry or low-resolution images\n• Use images with printed (not handwritten) text`;
      
      setImage(prev => prev ? { 
        ...prev, 
        text: errorText, 
        isProcessing: false 
      } : null);
      
      toast({
        title: "Extraction failed",
        description: "OCR processing failed. Please try with a clearer image.",
        variant: "destructive"
      });
    }
  };

  const addImage = (file: File) => {
    console.log('Adding image:', file.name, 'Size:', file.size, 'Type:', file.type);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPG, PNG, GIF, etc.)",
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
      // Clean up previous image
      if (image?.url) {
        URL.revokeObjectURL(image.url);
      }
      
      const url = URL.createObjectURL(file);
      const newImage: ImageFile = {
        file,
        url,
        text: '',
        isProcessing: false,
        uploadTime: Date.now()
      };
      
      setImage(newImage);
      setProgress(0);
      
      toast({
        title: "Image uploaded successfully",
        description: `${file.name} is ready for text extraction`,
        variant: "default"
      });
      
      console.log('Image uploaded successfully:', file.name);
      
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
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
          description: "Text has been copied successfully",
          variant: "default"
        });
      } catch (error) {
        console.error('Copy failed:', error);
        toast({
          title: "Copy failed",
          description: "Unable to copy text to clipboard",
          variant: "destructive"
        });
      }
    }
  };

  const downloadText = (text: string) => {
    if (text) {
      try {
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `extracted-text-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast({
          title: "Download started",
          description: "Text file download has started",
          variant: "default"
        });
      } catch (error) {
        console.error('Download failed:', error);
        toast({
          title: "Download failed",
          description: "Unable to download text file",
          variant: "destructive"
        });
      }
    }
  };

  const startOver = () => {
    if (image?.url) {
      URL.revokeObjectURL(image.url);
    }
    setImage(null);
    setProgress(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCropModal = () => {
    if (!image) return;
    setCropModalOpen(true);
  };

  const closeCropModal = () => {
    setCropModalOpen(false);
  };

  const handleCropComplete = (croppedFile: File) => {
    if (image?.url) {
      URL.revokeObjectURL(image.url);
    }
    
    const croppedUrl = URL.createObjectURL(croppedFile);
    setImage({ 
      file: croppedFile, 
      url: croppedUrl, 
      text: '', 
      isProcessing: false, 
      uploadTime: Date.now() 
    });
  };

  const handleTextChange = (text: string) => {
    setImage(prev => prev ? { ...prev, text } : null);
  };

  // Auto-scroll to uploaded image
  useEffect(() => {
    if (image && uploadedImageRef.current) {
      uploadedImageRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  }, [image]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (image?.url) {
        URL.revokeObjectURL(image.url);
      }
    };
  }, []);

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Image Upload Section */}
        <ImageUpload onImageSelect={addImage} />

        {/* Uploaded Image Display */}
        {image && (
          <div ref={uploadedImageRef} className="space-y-6">
            <ImageDisplay
              image={image}
              progress={progress}
              showCopyTooltip={showCopyTooltip}
              onExtractText={extractText}
              onCopyText={copyToClipboard}
              onDownloadText={downloadText}
              onStartOver={startOver}
              onOpenCrop={openCropModal}
              onTextChange={handleTextChange}
            />

            {image.text && !image.isProcessing && (
              <ReviewSection className="mt-6" />
            )}
          </div>
        )}

        {/* Crop Modal */}
        <CropModal
          isOpen={cropModalOpen}
          onClose={closeCropModal}
          image={image}
          onCropComplete={handleCropComplete}
        />
      </div>
    </TooltipProvider>
  );
};

export default ImageToTextExtractor;
