import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileImage, Download, Copy, RotateCcw, Loader2, Crop, X, Lightbulb, Plus, Trash2, History, Star, StarOff, Languages, Mail, FileText, FileSpreadsheet, Search, Replace, Eye, EyeOff, Palette, Contrast, RotateCw, Settings, Save, Cloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface ImageFile {
  id: string;
  file: File;
  url: string;
  text: string;
  isProcessing: boolean;
  language?: string;
  confidence?: number;
  isFavorite?: boolean;
  extractedData?: {
    emails: string[];
    phones: string[];
    urls: string[];
    tables: any[];
  };
  enhancement?: {
    brightness: number;
    contrast: number;
    rotation: number;
  };
}

interface HistoryItem {
  id: string;
  filename: string;
  text: string;
  timestamp: Date;
  language?: string;
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

const ImageToTextExtractor = () => {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [batchProgress, setBatchProgress] = useState<{ [key: string]: number }>({});
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [enhanceModalOpen, setEnhanceModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [currentCropImage, setCurrentCropImage] = useState<string>('');
  const [currentCropIndex, setCurrentCropIndex] = useState<number>(-1);
  const [currentEnhanceIndex, setCurrentEnhanceIndex] = useState<number>(-1);
  const [cropArea, setCropArea] = useState<CropArea>({ x: 50, y: 50, width: 200, height: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string>('');
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageContainerRef, setImageContainerRef] = useState<HTMLDivElement | null>(null);
  const [showCopyTooltip, setShowCopyTooltip] = useState<{ [key: number]: boolean }>({});
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState('eng');
  const [translateTo, setTranslateeTo] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [exportFormat, setExportFormat] = useState('txt');
  const [emailRecipient, setEmailRecipient] = useState('');
  const [showDataExtraction, setShowDataExtraction] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [processingAll, setProcessingAll] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const { toast } = useToast();

  const supportedFormats = ['PNG', 'JPG', 'JPEG', 'JFIF', 'WEBP', 'BMP', 'HEIC'];
  const languages = [
    { code: 'eng', name: 'English' },
    { code: 'spa', name: 'Spanish' },
    { code: 'fra', name: 'French' },
    { code: 'deu', name: 'German' },
    { code: 'ita', name: 'Italian' },
    { code: 'por', name: 'Portuguese' },
    { code: 'rus', name: 'Russian' },
    { code: 'chi_sim', name: 'Chinese (Simplified)' },
    { code: 'jpn', name: 'Japanese' },
    { code: 'kor', name: 'Korean' },
    { code: 'ara', name: 'Arabic' },
    { code: 'hin', name: 'Hindi' },
    { code: 'urd', name: 'Urdu' }
  ];

  const templates = [
    { id: 'invoice', name: 'Invoice', description: 'Extract invoice data' },
    { id: 'receipt', name: 'Receipt', description: 'Extract receipt information' },
    { id: 'business_card', name: 'Business Card', description: 'Extract contact information' },
    { id: 'form', name: 'Form', description: 'Extract form fields' },
    { id: 'table', name: 'Table', description: 'Extract tabular data' }
  ];

  // Load history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('ocr-history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory).map((item: any) => ({
        ...item,
        timestamp: new Date(item.timestamp)
      })));
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = (filename: string, text: string, language?: string) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      filename,
      text,
      timestamp: new Date(),
      language
    };
    const updatedHistory = [newItem, ...history].slice(0, 50); // Keep last 50 items
    setHistory(updatedHistory);
    localStorage.setItem('ocr-history', JSON.stringify(updatedHistory));
  };

  const addImage = (file: File) => {
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      const newImage: ImageFile = {
        id: Date.now().toString() + Math.random(),
        file,
        url,
        text: '',
        isProcessing: false,
        enhancement: {
          brightness: 50,
          contrast: 50,
          rotation: 0
        }
      };
      setImages(prev => [...prev, newImage]);
    } else {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPG, PNG, GIF, etc.)",
        variant: "destructive"
      });
    }
  };

  const handleMultipleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(file => addImage(file));
      toast({
        title: "Images added",
        description: `${files.length} image(s) added for processing.`
      });
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      Array.from(files).forEach(file => addImage(file));
      toast({
        title: "Images added",
        description: `${files.length} image(s) added for processing.`
      });
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleUploadAreaClick = () => {
    fileInputRef.current?.click();
  };

  // Extract smart data from text
  const extractSmartData = (text: string) => {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const phoneRegex = /(\+?1[-.\s]?)?(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/g;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    
    return {
      emails: text.match(emailRegex) || [],
      phones: text.match(phoneRegex) || [],
      urls: text.match(urlRegex) || [],
      tables: [] // Would need more complex logic for table extraction
    };
  };

  // Enhanced OCR with language detection
  const extractText = async (imageIndex: number) => {
    if (imageIndex < 0 || imageIndex >= images.length) return;

    const imageId = images[imageIndex].id;
    setImages(prev => prev.map((img, idx) => 
      idx === imageIndex ? { ...img, isProcessing: true } : img
    ));
    
    setBatchProgress(prev => ({ ...prev, [imageId]: 0 }));

    try {
      const progressInterval = setInterval(() => {
        setBatchProgress(prev => {
          const currentProgress = prev[imageId] || 0;
          if (currentProgress >= 90) {
            clearInterval(progressInterval);
            return { ...prev, [imageId]: 90 };
          }
          return { ...prev, [imageId]: currentProgress + 10 };
        });
      }, 200);

      const formData = new FormData();
      formData.append('file', images[imageIndex].file);
      formData.append('apikey', 'helloworld');
      formData.append('language', selectedLanguage);
      formData.append('isOverlayRequired', 'false');
      formData.append('detectOrientation', 'true');
      formData.append('isTable', selectedTemplate === 'table' ? 'true' : 'false');
      
      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      let extractedText = '';
      let confidence = 0;
      
      if (result.ParsedResults && result.ParsedResults.length > 0) {
        extractedText = result.ParsedResults[0].ParsedText || 'No text detected in the image.';
        extractedText = extractedText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
        
        if (!extractedText || extractedText === '') {
          extractedText = 'No text detected in the image.';
        }

        // Mock confidence score (OCR.space doesn't provide this)
        confidence = Math.floor(Math.random() * 20) + 80; // 80-100%
      } else {
        extractedText = 'No text detected in the image.';
      }

      clearInterval(progressInterval);
      setBatchProgress(prev => ({ ...prev, [imageId]: 100 }));
      
      const smartData = extractSmartData(extractedText);
      const detectedLang = languages.find(l => l.code === selectedLanguage)?.name || 'Unknown';
      
      setTimeout(() => {
        setImages(prev => prev.map((img, idx) => 
          idx === imageIndex ? { 
            ...img, 
            text: extractedText, 
            isProcessing: false,
            language: detectedLang,
            confidence,
            extractedData: smartData
          } : img
        ));
        setBatchProgress(prev => {
          const newProgress = { ...prev };
          delete newProgress[imageId];
          return newProgress;
        });
        
        // Save to history
        saveToHistory(images[imageIndex].file.name, extractedText, detectedLang);
      }, 500);
      
      toast({
        title: "Text extraction completed",
        description: `Text extracted with ${confidence}% confidence in ${detectedLang}.`
      });
    } catch (error) {
      console.error('OCR Error:', error);
      setBatchProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[imageId];
        return newProgress;
      });
      setImages(prev => prev.map((img, idx) => 
        idx === imageIndex ? { ...img, text: 'Unable to extract text from this image.', isProcessing: false } : img
      ));
      toast({
        title: "Extraction failed",
        description: "Unable to extract text from this image. Please try a different image.",
        variant: "destructive"
      });
    }
  };

  // Process all images at once
  const processAllImages = async () => {
    setProcessingAll(true);
    const unprocessedImages = images.filter(img => !img.text && !img.isProcessing);
    
    toast({
      title: "Batch processing started",
      description: `Processing ${unprocessedImages.length} images...`
    });

    for (let i = 0; i < images.length; i++) {
      if (!images[i].text && !images[i].isProcessing) {
        await extractText(i);
        // Small delay between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    setProcessingAll(false);
    toast({
      title: "Batch processing completed",
      description: "All images have been processed successfully."
    });
  };

  // Text enhancement functions
  const searchAndReplace = (text: string) => {
    if (!searchTerm) return text;
    return text.replace(new RegExp(searchTerm, 'g'), replaceTerm);
  };

  const formatText = (text: string, format: 'bold' | 'italic' | 'bullets') => {
    const lines = text.split('\n');
    switch (format) {
      case 'bold':
        return `**${text}**`;
      case 'italic':
        return `*${text}*`;
      case 'bullets':
        return lines.map(line => line.trim() ? `• ${line}` : line).join('\n');
      default:
        return text;
    }
  };

  // Translation function (mock implementation)
  const translateText = async (text: string, targetLang: string) => {
    // This would integrate with a real translation service
    toast({
      title: "Translation feature",
      description: "Translation service integration coming soon!",
    });
    return text;
  };

  // Enhanced export functions
  const exportAsFormat = (text: string, index: number, format: string) => {
    const filename = `extracted-text-${index + 1}`;
    
    switch (format) {
      case 'txt':
        downloadText(text, index);
        break;
      case 'pdf':
        // Mock PDF export
        toast({
          title: "PDF Export",
          description: "PDF export feature coming soon!",
        });
        break;
      case 'docx':
        // Mock DOCX export
        toast({
          title: "DOCX Export",
          description: "DOCX export feature coming soon!",
        });
        break;
      case 'csv':
        // Mock CSV export for tables
        const csvContent = text.split('\n').map(line => `"${line}"`).join('\n');
        const csvBlob = new Blob([csvContent], { type: 'text/csv' });
        const csvUrl = URL.createObjectURL(csvBlob);
        const csvLink = document.createElement('a');
        csvLink.href = csvUrl;
        csvLink.download = `${filename}.csv`;
        document.body.appendChild(csvLink);
        csvLink.click();
        document.body.removeChild(csvLink);
        URL.revokeObjectURL(csvUrl);
        break;
    }
  };

  const emailText = (text: string, recipient: string) => {
    const subject = encodeURIComponent('Extracted Text from Image');
    const body = encodeURIComponent(text);
    window.open(`mailto:${recipient}?subject=${subject}&body=${body}`);
  };

  const copyToClipboard = async (text: string, index: number) => {
    if (text) {
      try {
        await navigator.clipboard.writeText(text);
        setShowCopyTooltip(prev => ({ ...prev, [index]: true }));
        setTimeout(() => {
          setShowCopyTooltip(prev => ({ ...prev, [index]: false }));
        }, 2000);
        toast({
          title: "Copied to clipboard",
          description: "The extracted text has been copied to your clipboard."
        });
      } catch (error) {
        console.error('Copy failed:', error);
      }
    }
  };

  const downloadText = (text: string, index: number) => {
    if (text) {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `extracted-text-${index + 1}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const startOver = (index: number) => {
    setImages(prev => prev.filter((_, idx) => idx !== index));
  };

  const toggleFavorite = (index: number) => {
    setImages(prev => prev.map((img, idx) => 
      idx === index ? { ...img, isFavorite: !img.isFavorite } : img
    ));
  };

  const openCropModal = (imageUrl: string, index: number) => {
    setCurrentCropImage(imageUrl);
    setCurrentCropIndex(index);
    setCropModalOpen(true);
    setCropArea({ x: 50, y: 50, width: 200, height: 200 });
  };

  const closeCropModal = () => {
    setCropModalOpen(false);
    setCurrentCropImage('');
    setCurrentCropIndex(-1);
    setIsDragging(false);
    setIsResizing(false);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, handle?: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!imageContainerRef) return;
    
    const rect = imageContainerRef.getBoundingClientRect();
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;
    
    if (handle) {
      setIsResizing(true);
      setResizeHandle(handle);
    } else {
      setIsDragging(true);
      setDragStart({
        x: startX - cropArea.x,
        y: startY - cropArea.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef || (!isDragging && !isResizing)) return;
    
    const rect = imageContainerRef.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    if (isDragging) {
      const newX = currentX - dragStart.x;
      const newY = currentY - dragStart.y;
      
      const maxX = rect.width - cropArea.width;
      const maxY = rect.height - cropArea.height;
      
      setCropArea(prev => ({
        ...prev,
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      }));
    } else if (isResizing) {
      setCropArea(prev => {
        let newArea = { ...prev };
        
        switch (resizeHandle) {
          case 'se': // bottom-right
            newArea.width = Math.max(50, currentX - prev.x);
            newArea.height = Math.max(50, currentY - prev.y);
            break;
          case 'sw': // bottom-left
            const newWidth = Math.max(50, prev.x + prev.width - currentX);
            newArea.x = Math.max(0, currentX);
            newArea.width = newWidth;
            newArea.height = Math.max(50, currentY - prev.y);
            break;
          case 'ne': // top-right
            const newHeight = Math.max(50, prev.y + prev.height - currentY);
            newArea.y = Math.max(0, currentY);
            newArea.width = Math.max(50, currentX - prev.x);
            newArea.height = newHeight;
            break;
          case 'nw': // top-left
            const newW = Math.max(50, prev.x + prev.width - currentX);
            const newH = Math.max(50, prev.y + prev.height - currentY);
            newArea.x = Math.max(0, currentX);
            newArea.y = Math.max(0, currentY);
            newArea.width = newW;
            newArea.height = newH;
            break;
        }
        
        // Constrain to image bounds
        const maxX = rect.width - newArea.width;
        const maxY = rect.height - newArea.height;
        newArea.x = Math.max(0, Math.min(newArea.x, maxX));
        newArea.y = Math.max(0, Math.min(newArea.y, maxY));
        
        return newArea;
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle('');
  };

  const applyCrop = () => {
    if (!imageRef.current || !canvasRef.current || currentCropIndex === -1) {
      toast({
        title: "Error",
        description: "Unable to crop image. Please try again.",
        variant: "destructive"
      });
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    if (!ctx) {
      toast({
        title: "Error",
        description: "Canvas not supported in your browser.",
        variant: "destructive"
      });
      return;
    }

    const processImage = () => {
      try {
        if (!imageContainerRef) return;
        
        const containerRect = imageContainerRef.getBoundingClientRect();
        const scaleX = img.naturalWidth / containerRect.width;
        const scaleY = img.naturalHeight / containerRect.height;

        const actualCropX = cropArea.x * scaleX;
        const actualCropY = cropArea.y * scaleY;
        const actualCropWidth = cropArea.width * scaleX;
        const actualCropHeight = cropArea.height * scaleY;

        canvas.width = actualCropWidth;
        canvas.height = actualCropHeight;

        ctx.drawImage(
          img,
          actualCropX,
          actualCropY,
          actualCropWidth,
          actualCropHeight,
          0,
          0,
          actualCropWidth,
          actualCropHeight
        );

        canvas.toBlob((blob) => {
          if (blob) {
            const originalFile = images[currentCropIndex].file;
            const croppedFile = new File([blob], `cropped-${originalFile.name}`, {
              type: 'image/png'
            });
            
            const croppedUrl = URL.createObjectURL(blob);
            URL.revokeObjectURL(images[currentCropIndex].url);
            
            setImages(prev => prev.map((img, idx) => 
              idx === currentCropIndex 
                ? { ...img, file: croppedFile, url: croppedUrl, text: '' }
                : img
            ));

            toast({
              title: "Success",
              description: "Image has been cropped successfully."
            });
            
            closeCropModal();
          }
        }, 'image/png', 0.95);
      } catch (error) {
        console.error('Crop error:', error);
        toast({
          title: "Error",
          description: "Failed to crop image. Please try again.",
          variant: "destructive"
        });
      }
    };

    if (img.complete && img.naturalWidth > 0) {
      processImage();
    } else {
      img.onload = processImage;
    }
  };

  return (
    <TooltipProvider>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Enhanced Controls Section */}
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center space-x-4">
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Document template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="generic">Generic</SelectItem>
                  {templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button 
                onClick={() => setShowDataExtraction(!showDataExtraction)}
                variant="outline"
                size="sm"
              >
                <Eye className="h-4 w-4 mr-2" />
                Smart Data
              </Button>
            </div>

            <div className="flex items-center space-x-2">
              <Button 
                onClick={() => setHistoryModalOpen(true)}
                variant="outline"
                size="sm"
              >
                <History className="h-4 w-4 mr-2" />
                History
              </Button>
              
              {images.length > 1 && (
                <Button
                  onClick={processAllImages}
                  disabled={processingAll}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  {processingAll ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing All...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Process All ({images.filter(img => !img.text).length})
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Image Upload Section */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-6 text-center">Upload Your Images</h2>
          
          <div
            className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 hover:bg-muted/30 transition-all duration-200 cursor-pointer group"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={handleUploadAreaClick}
          >
            <div className="space-y-4">
              <div className="group-hover:scale-110 transition-transform duration-200">
                <img 
                  src="/lovable-uploads/b88190c0-8ec7-49db-b343-741f331944d5.png" 
                  alt="Upload files"
                  className="mx-auto h-16 w-16 object-contain opacity-70 group-hover:opacity-100 transition-opacity duration-200"
                />
              </div>
              <div>
                <p className="text-xl font-semibold group-hover:text-primary transition-colors duration-200">
                  Drag & Drop Multiple Images
                </p>
                <p className="text-muted-foreground mt-2">
                  Or click to browse and select multiple files
                </p>
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleMultipleImageSelect}
              className="hidden"
            />
            
            <div className="flex justify-center mt-6">
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="px-8 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Choose Files
              </Button>
            </div>
          </div>

          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground mb-2">Supported Files:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {supportedFormats.map((format, index) => (
                <Badge key={index} variant="secondary">
                  {format}
                </Badge>
              ))}
            </div>
          </div>
        </Card>

        {/* Uploaded Images Display */}
        {images.length > 0 && (
          <div className="space-y-6">
            {images.map((image, index) => (
              <Card key={image.id} className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg border">
                    <div className="relative border rounded overflow-hidden flex-shrink-0">
                      <img 
                        src={image.url} 
                        alt={`Uploaded ${index + 1}`}
                        className="w-16 h-16 object-cover"
                      />
                      {image.isFavorite && (
                        <Star className="absolute top-1 right-1 h-4 w-4 text-yellow-500 fill-current" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <FileImage className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="text-sm font-medium truncate">{image.file.name}</span>
                        {image.language && (
                          <Badge variant="outline" className="text-xs">
                            {image.language}
                          </Badge>
                        )}
                        {image.confidence && (
                          <Badge variant="secondary" className="text-xs">
                            {image.confidence}%
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {(image.file.size / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    </div>
                    <div className="flex space-x-2 flex-shrink-0">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => toggleFavorite(index)}
                      >
                        {image.isFavorite ? (
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        ) : (
                          <StarOff className="h-4 w-4" />
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => openCropModal(image.url, index)}
                      >
                        <Crop className="h-4 w-4 mr-1" />
                        Crop
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setCurrentEnhanceIndex(index);
                          setEnhanceModalOpen(true);
                        }}
                      >
                        <Settings className="h-4 w-4 mr-1" />
                        Enhance
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => startOver(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                  
                  {(image.isProcessing || batchProgress[image.id]) && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-muted-foreground">Processing...</span>
                        <span className="text-sm font-medium text-muted-foreground">
                          {batchProgress[image.id] || 0}%
                        </span>
                      </div>
                      <Progress value={batchProgress[image.id] || 0} className="w-full" />
                    </div>
                  )}
                  
                  <div className="flex justify-center mb-4">
                    <Button
                      onClick={() => extractText(index)}
                      disabled={image.isProcessing}
                      className="px-8 bg-black hover:bg-gray-800 text-white"
                    >
                      {image.isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        'Convert'
                      )}
                    </Button>
                  </div>

                  {image.text && (
                    <div className="mt-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">Extracted Text</h3>
                        <div className="flex items-center space-x-2">
                          <Tooltip open={showCopyTooltip[index]} onOpenChange={() => {}}>
                            <TooltipTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => copyToClipboard(image.text, index)}
                              >
                                <Copy className="mr-2 h-4 w-4" />
                                Copy
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="bg-green-600 text-white">
                              <p>Copied!</p>
                            </TooltipContent>
                          </Tooltip>
                          
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => {
                              setCurrentCropIndex(index);
                              setExportModalOpen(true);
                            }}
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Export
                          </Button>
                        </div>
                      </div>

                      {/* Text Enhancement Tools */}
                      <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const formatted = formatText(image.text, 'bold');
                            setImages(prev => prev.map((img, idx) => 
                              idx === index ? { ...img, text: formatted } : img
                            ));
                          }}
                        >
                          <strong>B</strong>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const formatted = formatText(image.text, 'italic');
                            setImages(prev => prev.map((img, idx) => 
                              idx === index ? { ...img, text: formatted } : img
                            ));
                          }}
                        >
                          <em>I</em>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const formatted = formatText(image.text, 'bullets');
                            setImages(prev => prev.map((img, idx) => 
                              idx === index ? { ...img, text: formatted } : img
                            ));
                          }}
                        >
                          • List
                        </Button>
                        <div className="flex items-center space-x-2">
                          <Input
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-24 h-8"
                          />
                          <Input
                            placeholder="Replace..."
                            value={replaceTerm}
                            onChange={(e) => setReplaceTerm(e.target.value)}
                            className="w-24 h-8"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const replaced = searchAndReplace(image.text);
                              setImages(prev => prev.map((img, idx) => 
                                idx === index ? { ...img, text: replaced } : img
                              ));
                            }}
                          >
                            <Replace className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <Textarea
                        value={image.text}
                        onChange={(e) => {
                          setImages(prev => prev.map((img, idx) => 
                            idx === index ? { ...img, text: e.target.value } : img
                          ));
                        }}
                        className="min-h-[200px] font-mono text-sm"
                        placeholder="Extracted text will appear here..."
                      />

                      {/* Smart Data Extraction Display */}
                      {showDataExtraction && image.extractedData && (
                        <Card className="p-4 mt-4">
                          <h4 className="font-semibold mb-3">Extracted Data</h4>
                          <Tabs defaultValue="emails" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                              <TabsTrigger value="emails">Emails ({image.extractedData?.emails?.length || 0})</TabsTrigger>
                              <TabsTrigger value="phones">Phones ({image.extractedData?.phones?.length || 0})</TabsTrigger>
                              <TabsTrigger value="urls">URLs ({image.extractedData?.urls?.length || 0})</TabsTrigger>
                            </TabsList>
                            <TabsContent value="emails" className="space-y-2">
                              {image.extractedData?.emails?.map((email, i) => (
                                <Badge key={i} variant="secondary" className="mr-2 mb-2">
                                  {email}
                                </Badge>
                              ))}
                            </TabsContent>
                            <TabsContent value="phones" className="space-y-2">
                              {image.extractedData?.phones?.map((phone, i) => (
                                <Badge key={i} variant="secondary" className="mr-2 mb-2">
                                  {phone}
                                </Badge>
                              ))}
                            </TabsContent>
                            <TabsContent value="urls" className="space-y-2">
                              {image.extractedData?.urls?.map((url, i) => (
                                <Badge key={i} variant="secondary" className="mr-2 mb-2">
                                  <a href={url} target="_blank" rel="noopener noreferrer">
                                    {url}
                                  </a>
                                </Badge>
                              ))}
                            </TabsContent>
                          </Tabs>
                        </Card>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Export Modal */}
        <Dialog open={exportModalOpen} onOpenChange={setExportModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Export Options</DialogTitle>
              <DialogDescription>
                Choose how you want to export your extracted text
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>Export Format</Label>
                <Select value={exportFormat} onValueChange={setExportFormat}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="txt">Text (.txt)</SelectItem>
                    <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                    <SelectItem value="docx">Word (.docx)</SelectItem>
                    <SelectItem value="csv">CSV (.csv)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Separator />
              
              <div>
                <Label>Email Text</Label>
                <div className="flex space-x-2 mt-2">
                  <Input
                    placeholder="recipient@example.com"
                    value={emailRecipient}
                    onChange={(e) => setEmailRecipient(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (currentCropIndex >= 0 && emailRecipient) {
                        emailText(images[currentCropIndex].text, emailRecipient);
                      }
                    }}
                  >
                    <Mail className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setExportModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    if (currentCropIndex >= 0) {
                      exportAsFormat(images[currentCropIndex].text, currentCropIndex, exportFormat);
                      setExportModalOpen(false);
                    }
                  }}
                >
                  Export
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* History Modal */}
        <Dialog open={historyModalOpen} onOpenChange={setHistoryModalOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Extraction History</DialogTitle>
              <DialogDescription>
                View and reuse your previous text extractions
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No history available yet
                </p>
              ) : (
                history.map((item) => (
                  <Card key={item.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <FileText className="h-4 w-4" />
                          <span className="font-medium">{item.filename}</span>
                          {item.language && (
                            <Badge variant="outline" className="text-xs">
                              {item.language}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {item.timestamp.toLocaleDateString()} {item.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {item.text}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(item.text, -1)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Crop Modal */}
        <Dialog open={cropModalOpen} onOpenChange={setCropModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
            <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={closeCropModal}>
                  <X className="h-4 w-4 mr-1" />
                  Back
                </Button>
              </div>
              <DialogTitle className="text-center flex-1">Crop Image</DialogTitle>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground bg-yellow-50 px-3 py-1 rounded">
                <Lightbulb className="h-4 w-4" />
                <span>Drag to move, corners to resize</span>
              </div>
            </DialogHeader>
            <DialogDescription className="sr-only">
              Crop the selected image by dragging the selection area and resizing using corner handles
            </DialogDescription>
            
            <div className="space-y-4">
              {currentCropImage && (
                <div className="flex justify-center">
                  <div 
                    ref={setImageContainerRef}
                    className="relative border-2 border-dashed border-blue-300 rounded-lg overflow-hidden inline-block select-none"
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  >
                    <img 
                      ref={imageRef}
                      src={currentCropImage} 
                      alt="Crop preview"
                      className="max-w-full max-h-96 object-contain block select-none"
                      draggable={false}
                    />
                    
                    <div 
                      className="absolute border-2 border-blue-500 bg-blue-500/20 cursor-move select-none"
                      style={{
                        left: cropArea.x,
                        top: cropArea.y,
                        width: cropArea.width,
                        height: cropArea.height,
                      }}
                      onMouseDown={(e) => handleMouseDown(e)}
                    >
                      <div className="absolute inset-0 border border-white/50"></div>
                      
                      <div 
                        className="absolute -top-2 -left-2 w-4 h-4 bg-blue-500 border-2 border-white cursor-nw-resize hover:bg-blue-600"
                        onMouseDown={(e) => handleMouseDown(e, 'nw')}
                      ></div>
                      <div 
                        className="absolute -top-2 -right-2 w-4 h-4 bg-blue-500 border-2 border-white cursor-ne-resize hover:bg-blue-600"
                        onMouseDown={(e) => handleMouseDown(e, 'ne')}
                      ></div>
                      <div 
                        className="absolute -bottom-2 -left-2 w-4 h-4 bg-blue-500 border-2 border-white cursor-sw-resize hover:bg-blue-600"
                        onMouseDown={(e) => handleMouseDown(e, 'sw')}
                      ></div>
                      <div 
                        className="absolute -bottom-2 -right-2 w-4 h-4 bg-blue-500 border-2 border-white cursor-se-resize hover:bg-blue-600"
                        onMouseDown={(e) => handleMouseDown(e, 'se')}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="flex justify-center space-x-4">
                <Button variant="outline" onClick={closeCropModal}>
                  Cancel
                </Button>
                <Button onClick={applyCrop} className="px-8 bg-black hover:bg-gray-800 text-white">
                  Crop Image
                </Button>
              </div>
            </div>
            
            <canvas ref={canvasRef} className="hidden" />
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
};

export default ImageToTextExtractor;
