import React, { useState, useCallback, useRef } from 'react';
import { Upload, Download, RefreshCw, X, FileText, Loader2 } from 'lucide-react';
import pdfIcon from '@/assets/pdf-to-text-icon-new.png';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';

interface WordResult {
  name: string;
  blob: Blob;
  size: number;
  pageCount: number;
}

const PdfToWordConverter: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [result, setResult] = useState<WordResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertToWord = useCallback(async (file: File) => {
    setIsConverting(true);
    setProgress(0);
    setFileName(file.name);
    setFileSize(file.size);
    setResult(null);

    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;

      setProgress(10);

      // Extract text from all pages
      const pageTexts: string[] = [];
      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (pageText) pageTexts.push(pageText);
        setProgress(10 + Math.round((pageNum / totalPages) * 60));
      }

      if (pageTexts.length === 0) {
        toast({ title: 'No Text Found', description: 'This PDF does not contain extractable text. Try a different file.', variant: 'destructive' });
        setIsConverting(false);
        return;
      }

      setProgress(75);

      // Build DOCX
      const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import('docx');

      const children: any[] = [];

      pageTexts.forEach((text, idx) => {
        if (idx > 0) {
          children.push(new Paragraph({ children: [] })); // spacer
        }
        // Split text into paragraphs by double spaces or long gaps
        const paragraphs = text.split(/(?:\.\s{2,}|\n\n|\r\n\r\n)/).filter(Boolean);
        paragraphs.forEach((para) => {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: para.trim(), font: 'Arial', size: 24 })],
              spacing: { after: 200 },
            })
          );
        });
      });

      const doc = new Document({
        sections: [{
          properties: {
            page: {
              size: { width: 12240, height: 15840 },
              margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
            },
          },
          children,
        }],
      });

      setProgress(90);

      const buffer = await Packer.toBlob(doc);
      const baseName = file.name.replace(/\.pdf$/i, '');

      setResult({
        name: `${baseName}.docx`,
        blob: buffer,
        size: buffer.size,
        pageCount: totalPages,
      });

      setProgress(100);
      toast({ title: 'Conversion Complete!', description: `${totalPages} page${totalPages > 1 ? 's' : ''} converted to Word.` });
    } catch (error) {
      console.error('PDF to Word conversion error:', error);
      toast({ title: 'Conversion Failed', description: 'Could not convert the PDF. Please try another file.', variant: 'destructive' });
    } finally {
      setIsConverting(false);
    }
  }, []);

  const handleFile = useCallback((file: File) => {
    if (file.type !== 'application/pdf') {
      toast({ title: 'Invalid File', description: 'Please upload a PDF file.', variant: 'destructive' });
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      toast({ title: 'File Too Large', description: 'Maximum file size is 50MB.', variant: 'destructive' });
      return;
    }
    convertToWord(file);
  }, [convertToWord]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    if (e.target) e.target.value = '';
  }, [handleFile]);

  const downloadResult = useCallback(() => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.name;
    a.click();
    URL.revokeObjectURL(url);
  }, [result]);

  const startOver = useCallback(() => {
    setResult(null);
    setFileName('');
    setFileSize(0);
    setProgress(0);
  }, []);

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Result view
  if (result) {
    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-0">
        <div className="bg-background border border-border rounded-2xl p-4 sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl font-bold text-foreground">Result</h3>
            <div className="flex items-center gap-2 sm:gap-3">
              <Button onClick={startOver} variant="outline" size="sm" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">Start Over</span>
              </Button>
            </div>
          </div>

          {/* Result Card */}
          <div className="flex items-center gap-3 sm:gap-4 border border-border rounded-xl p-3 sm:p-4 bg-background">
            {/* DOCX Icon */}
            <div className="shrink-0 w-10 h-12 sm:w-11 sm:h-14 rounded-lg border border-border bg-muted/30 flex items-center justify-center relative">
              <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 text-[7px] font-bold text-blue-600 bg-white px-0.5 rounded">DOCX</span>
            </div>
            {/* File Name */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{result.name}</p>
              <p className="text-xs text-muted-foreground">{result.pageCount} page{result.pageCount > 1 ? 's' : ''}</p>
            </div>
            {/* Status */}
            <span className="text-sm text-blue-500 font-medium shrink-0 hidden sm:inline">Finished</span>
            {/* Size */}
            <span className="text-xs sm:text-sm text-muted-foreground shrink-0">DOCX / {formatSize(result.size)}</span>
            {/* Download */}
            <Button onClick={downloadResult} variant="outline" size="sm" className="shrink-0">
              <Download className="h-4 w-4 lg:hidden" />
              <span className="hidden lg:inline">Download</span>
            </Button>
          </div>

          {/* Privacy */}
          <p className="text-xs text-muted-foreground mt-4 italic">
            *Your privacy is protected! No data is transmitted or stored.
          </p>
        </div>
      </div>
    );
  }

  // Converting - progress
  if (isConverting) {
    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-4 lg:px-0">
        <div className="bg-muted/30 border border-border rounded-xl p-3 sm:p-4 lg:p-5">
          <div className="flex items-center gap-2 sm:gap-3 mb-3">
            <div className="shrink-0 w-8 h-8 sm:w-10 sm:h-10 bg-white border border-border rounded-lg flex items-center justify-center">
              <svg className="w-4 h-5 sm:w-5 sm:h-6" viewBox="0 0 20 24" fill="none">
                <path d="M12 0H2C0.9 0 0 0.9 0 2v20c0 1.1 0.9 2 2 2h16c1.1 0 2-0.9 2-2V8l-8-8z" fill="#E8E8E8"/>
                <path d="M12 0v8h8L12 0z" fill="#BDBDBD"/>
                <rect x="2" y="14" width="8" height="4" rx="1" fill="#E53935"/>
                <text x="6" y="17.2" fill="white" fontSize="3.5" fontWeight="bold" textAnchor="middle">PDF</text>
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-foreground truncate">{fileName}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">{formatSize(fileSize)}</p>
            </div>
            <div className="shrink-0 text-[10px] sm:text-xs text-muted-foreground font-medium">
              Converting...
            </div>
          </div>
          <Progress value={progress} className="h-1.5 sm:h-2" />
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-2 italic">
            *Your privacy is protected! No data is transmitted or stored.
          </p>
        </div>
      </div>
    );
  }

  // Upload box
  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 lg:px-0">
      <div
        className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 lg:p-12 text-center transition-all duration-200 cursor-pointer ${
          isDragging
            ? 'border-blue-500 bg-blue-50/50 scale-[1.01]'
            : 'border-blue-400 hover:border-blue-500 hover:bg-accent/30'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={handleFileInput} />
        <div className="flex flex-col items-center gap-3 sm:gap-4">
          <img src={pdfIcon} alt="PDF to Word" className="h-16 sm:h-20 w-auto" />
          <div>
            <p className="text-base sm:text-lg lg:text-xl font-semibold text-foreground mb-1">
              Drop, Upload or Paste PDF
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Supported format: PDF • Max 50MB
            </p>
          </div>
          <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white gap-2 px-6">
            <Upload className="h-4 w-4" />
            Browse
          </Button>
          <p className="text-[10px] sm:text-xs text-muted-foreground italic">
            *Your privacy is protected! No data is transmitted or stored.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PdfToWordConverter;
