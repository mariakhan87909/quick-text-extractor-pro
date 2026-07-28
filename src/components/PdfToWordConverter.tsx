import React, { useState, useCallback, useRef } from 'react';
import { Upload, Download, RefreshCw, FileText, X } from 'lucide-react';
import pdfIcon from '@/assets/pdf-to-text-icon-new.png';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import ShareGateModal from '@/components/ShareGateModal';

interface WordResult {
  name: string;
  blob: Blob;
  size: number;
}

type ConvertMode = 'standard' | 'advanced';

const getConvertCount = () => parseInt(localStorage.getItem('pdf2word_count') || '0', 10);
const hasShared = () => localStorage.getItem('pdf2word_shared') === 'true';
const incrementCount = () => {
  const c = getConvertCount() + 1;
  localStorage.setItem('pdf2word_count', c.toString());
};

const formatSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const PdfToWordConverter: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [result, setResult] = useState<WordResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mode, setMode] = useState<ConvertMode>('standard');
  const [showShareModal, setShowShareModal] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertToWord = useCallback(async (file: File, convertMode: ConvertMode) => {
    setIsConverting(true);
    setProgress(5);
    setResult(null);

    let currentProgress = 5;
    const progressInterval = setInterval(() => {
      currentProgress += Math.random() * 3 + 0.5;
      if (currentProgress > 85) currentProgress = 85 + Math.random() * 0.3;
      if (currentProgress > 90) { clearInterval(progressInterval); return; }
      setProgress(Math.round(currentProgress));
    }, 400);

    try {
      const formData = new FormData();
      formData.append('file', file, file.name);
      formData.append('mode', convertMode);
      formData.append('async', '1');

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      let response = await fetch(`${supabaseUrl}/functions/v1/pdf-to-word`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${anonKey}` },
        body: formData,
      });

      if (response.status === 202) {
        const { taskId } = await response.json();
        if (!taskId) throw new Error('Conversion started but no task ID was returned.');

        for (let attempt = 0; attempt < 80; attempt += 1) {
          await new Promise((resolve) => setTimeout(resolve, 3000));
          currentProgress = Math.min(98, Math.max(currentProgress, 85) + 0.7);
          setProgress(Math.round(currentProgress));

          response = await fetch(`${supabaseUrl}/functions/v1/pdf-to-word?taskId=${encodeURIComponent(taskId)}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${anonKey}` },
          });

          if (response.status !== 202) break;
        }

        if (response.status === 202) {
          throw new Error('Conversion is still processing. Please try a smaller PDF or use Standard mode.');
        }
      }

      clearInterval(progressInterval);
      setProgress(92);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Conversion failed' }));
        throw new Error(errorData.error || 'Conversion failed');
      }

      setProgress(95);
      const blob = await response.blob();
      const baseName = file.name.replace(/\.pdf$/i, '');
      setProgress(100);

      setResult({ name: `${baseName}.docx`, blob, size: blob.size });
      toast({ title: 'Conversion Complete!', description: 'Your PDF has been converted to Word.' });
    } catch (error) {
      clearInterval(progressInterval);
      console.error('PDF to Word conversion error:', error);
      toast({
        title: 'Conversion Failed',
        description: error instanceof Error ? error.message : 'Could not convert the PDF. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsConverting(false);
    }
  }, []);

  const acceptFile = useCallback((file: File) => {
    setSelectedFile(file);
    setFileName(file.name);
    setFileSize(file.size);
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
    if (getConvertCount() >= 2 && !hasShared()) {
      setPendingFile(file);
      setShowShareModal(true);
      return;
    }
    acceptFile(file);
  }, [acceptFile]);

  const handleShareComplete = useCallback(() => {
    setShowShareModal(false);
    if (pendingFile) {
      acceptFile(pendingFile);
      setPendingFile(null);
    }
  }, [pendingFile, acceptFile]);

  const handleConvert = useCallback(() => {
    if (selectedFile) {
      incrementCount();
      convertToWord(selectedFile, mode);
    }
  }, [selectedFile, mode, convertToWord]);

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
    setSelectedFile(null);
    setFileName('');
    setFileSize(0);
    setProgress(0);
    setMode('standard');
  }, []);

  const renderContent = () => {
    // Result view
    if (result) {
      return (
        <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-0">
          <div className="bg-background border border-border rounded-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h3 className="text-lg sm:text-xl font-bold text-foreground">Result</h3>
              <Button onClick={startOver} variant="outline" size="sm" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">Start Over</span>
              </Button>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 border border-border rounded-xl p-3 sm:p-4 bg-background">
              <div className="shrink-0 w-10 h-12 sm:w-11 sm:h-14 rounded-lg border border-border bg-muted/30 flex items-center justify-center relative">
                <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 text-[7px] font-bold text-blue-600 bg-white px-0.5 rounded">DOCX</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{result.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">DOCX / {formatSize(result.size)}</p>
              </div>
              <div className="flex-1 flex justify-center shrink-0">
                <span className="text-sm text-blue-500 font-semibold">Finished</span>
              </div>
              <Button onClick={downloadResult} className="shrink-0 bg-foreground hover:bg-foreground/90 text-background gap-2 px-5 sm:px-6 py-2.5 font-semibold rounded-xl">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Download</span>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-4 italic">
              *Your privacy is protected! Files are processed securely and not stored.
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
              <div className="shrink-0 text-xs sm:text-sm font-semibold text-primary">{progress}%</div>
            </div>
            <Progress value={progress} className="h-1.5 sm:h-2 flex-1" />
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-2 italic">
              *Your file is being converted securely.
            </p>
          </div>
        </div>
      );
    }

    // File selected — mode selection
    if (selectedFile) {
      return (
        <div className="max-w-3xl mx-auto px-3 sm:px-4 lg:px-0">
          <div className="bg-muted/20 border border-border rounded-2xl p-4 sm:p-6 lg:p-8">
            <div className="flex items-center gap-3 mb-5 bg-background border border-border rounded-xl p-3">
              <div className="shrink-0 w-9 h-11 bg-white border border-border rounded-lg flex items-center justify-center">
                <svg className="w-4 h-5" viewBox="0 0 20 24" fill="none">
                  <path d="M12 0H2C0.9 0 0 0.9 0 2v20c0 1.1 0.9 2 2 2h16c1.1 0 2-0.9 2-2V8l-8-8z" fill="#E8E8E8"/>
                  <path d="M12 0v8h8L12 0z" fill="#BDBDBD"/>
                  <rect x="2" y="14" width="8" height="4" rx="1" fill="#E53935"/>
                  <text x="6" y="17.2" fill="white" fontSize="3.5" fontWeight="bold" textAnchor="middle">PDF</text>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{fileName}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">{formatSize(fileSize)}</p>
              </div>
              <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8 text-muted-foreground hover:text-foreground" onClick={startOver}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-sm sm:text-base font-semibold text-foreground text-center mb-3">Select convert mode</p>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                onClick={() => setMode('standard')}
                className={`text-left rounded-xl border-2 p-3 sm:p-4 transition-all ${
                  mode === 'standard'
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                    : 'border-border bg-background hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    mode === 'standard' ? 'border-blue-500' : 'border-muted-foreground/40'
                  }`}>
                    {mode === 'standard' && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-semibold text-foreground">Standard</p>
                    <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Fast and common for most documents.</p>
                  </div>
                </div>
              </button>
              <button
                onClick={() => setMode('advanced')}
                className={`text-left rounded-xl border-2 p-3 sm:p-4 transition-all ${
                  mode === 'advanced'
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                    : 'border-border bg-background hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    mode === 'advanced' ? 'border-blue-500' : 'border-muted-foreground/40'
                  }`}>
                    {mode === 'advanced' && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-semibold text-foreground">Advanced</p>
                    <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">Enable OCR to recognize text from scans.</p>
                  </div>
                </div>
              </button>
            </div>

            <div className="flex flex-col items-center gap-3">
              <Button
                onClick={handleConvert}
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 sm:px-14 py-5 sm:py-6 text-base sm:text-lg font-semibold rounded-full"
              >
                Convert
              </Button>
              <p className="text-[10px] sm:text-xs text-muted-foreground italic">
                *Your privacy is protected! No data is stored after conversion.
              </p>
            </div>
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
              *Your privacy is protected! No data is stored after conversion.
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <ShareGateModal open={showShareModal} onClose={handleShareComplete} onSkip={handleShareComplete} />
      {renderContent()}
    </>
  );
};

export default PdfToWordConverter;
