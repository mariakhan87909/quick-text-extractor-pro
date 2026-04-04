import React, { useState, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { FileUp, FileText, Copy, Download, Loader2, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

const PdfToText: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [extractedTexts, setExtractedTexts] = useState<{ name: string; text: string }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    const pdfFiles = Array.from(selected).filter(f => f.type === 'application/pdf');
    if (pdfFiles.length === 0) {
      toast.error('Please select PDF files only');
      return;
    }
    setFiles(pdfFiles);
    setExtractedTexts([]);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files).filter(f => f.type === 'application/pdf');
    if (dropped.length === 0) {
      toast.error('Please drop PDF files only');
      return;
    }
    setFiles(dropped);
    setExtractedTexts([]);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const extractText = useCallback(async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setProgress(0);
    setExtractedTexts([]);

    try {
      // Dynamically import pdf.js
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

      const results: { name: string; text: string }[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';

        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          const pageText = content.items
            .map((item: any) => item.str)
            .join(' ');
          fullText += `--- Page ${p} ---\n${pageText}\n\n`;
          setProgress(Math.round(((i * pdf.numPages + p) / (files.length * pdf.numPages)) * 100));
        }

        results.push({ name: file.name, text: fullText.trim() });
      }

      setExtractedTexts(results);
      toast.success(`Extracted text from ${results.length} PDF${results.length > 1 ? 's' : ''}`);
    } catch (err) {
      console.error('PDF extraction error:', err);
      toast.error('Failed to extract text from PDF');
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  }, [files]);

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  }, []);

  const handleDownload = useCallback((text: string, name: string) => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name.replace('.pdf', '.txt');
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleCopyAll = useCallback(() => {
    const allText = extractedTexts.map(r => `=== ${r.name} ===\n${r.text}`).join('\n\n');
    navigator.clipboard.writeText(allText);
    toast.success('All text copied!');
  }, [extractedTexts]);

  const handleReset = useCallback(() => {
    setFiles([]);
    setExtractedTexts([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Free PDF to Text Converter Online - Extract Text from PDF | Advance ImageToText</title>
        <meta name="description" content="Convert PDF to text online for free. Extract text from any PDF file instantly in your browser. No signup, no upload to servers. Fast, private, and accurate PDF text extraction tool." />
        <link rel="canonical" href="https://www.advimagetotext.com/pdf-to-text" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Free PDF to Text Converter Online - Extract Text from PDF" />
        <meta property="og:description" content="Convert PDF to text online for free. Extract text from any PDF file instantly in your browser. No signup required." />
        <meta property="og:url" content="https://www.advimagetotext.com/pdf-to-text" />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta property="og:image" content={`${window.location.origin}/image-to-text/advance-image-to-text.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Free PDF to Text Converter Online" />
        <meta name="twitter:description" content="Extract text from PDF files instantly. Free, private, browser-based PDF to text converter." />
        <meta name="twitter:image" content={`${window.location.origin}/image-to-text/advance-image-to-text.png`} />

        {/* Additional SEO */}
        <meta name="keywords" content="pdf to text, convert pdf to text, extract text from pdf, pdf text extractor, free pdf converter, online pdf to text, pdf reader, pdf to txt" />
        <meta name="author" content="Advance ImageToText" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        {/* JSON-LD WebApplication */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "PDF to Text Converter",
            "description": "Free online tool to extract text from PDF files instantly in your browser. No signup required.",
            "url": "https://www.advimagetotext.com/pdf-to-text",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            },
            "featureList": ["Browser-based PDF processing", "Multiple PDF support", "Copy & Download text", "100% Private - no server upload", "Free to use"]
          })}
        </script>

        {/* JSON-LD BreadcrumbList */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.advimagetotext.com/" },
              { "@type": "ListItem", "position": 2, "name": "PDF to Text", "item": "https://www.advimagetotext.com/pdf-to-text" }
            ]
          })}
        </script>

        {/* JSON-LD HowTo */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": "How to Extract Text from a PDF Online for Free",
            "description": "Convert any PDF to editable text in 3 simple steps using our free browser-based tool.",
            "totalTime": "PT30S",
            "tool": [{ "@type": "HowToTool", "name": "Web browser" }],
            "step": [
              { "@type": "HowToStep", "position": 1, "name": "Upload PDF", "text": "Drag and drop your PDF file or click to browse and select it from your device.", "url": "https://www.advimagetotext.com/pdf-to-text" },
              { "@type": "HowToStep", "position": 2, "name": "Extract Text", "text": "Click the Extract Text button. The tool processes your PDF entirely in the browser.", "url": "https://www.advimagetotext.com/pdf-to-text" },
              { "@type": "HowToStep", "position": 3, "name": "Copy or Download", "text": "Copy the extracted text to clipboard or download it as a TXT file.", "url": "https://www.advimagetotext.com/pdf-to-text" }
            ]
          })}
        </script>

        {/* JSON-LD FAQPage */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "Is this PDF to text converter free?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, our PDF to text converter is completely free to use with no signup or payment required." } },
              { "@type": "Question", "name": "Is my PDF uploaded to a server?", "acceptedAnswer": { "@type": "Answer", "text": "No, your PDF is processed entirely in your browser. No data is sent to any server, ensuring 100% privacy." } },
              { "@type": "Question", "name": "Can I convert multiple PDFs at once?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, you can select and extract text from multiple PDF files simultaneously using our batch processing feature." } }
            ]
          })}
        </script>
      </Helmet>

      <Header />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Hero */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            PDF to Text Converter
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Extract text from PDF files instantly. Free, fast, and works entirely in your browser — no upload to any server.
          </p>
        </div>

        {/* Upload Area */}
        {files.length === 0 ? (
          <Card
            className="border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="bg-primary/10 rounded-full p-4 mb-4">
                <FileUp className="h-10 w-10 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Drop PDF files here or click to browse
              </h2>
              <p className="text-muted-foreground text-sm">
                Supports single or multiple PDF files
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Selected files */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-foreground">
                    {files.length} PDF{files.length > 1 ? 's' : ''} selected
                  </h3>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleReset}>
                      <X className="h-4 w-4 mr-1" /> Clear
                    </Button>
                    <Button
                      size="sm"
                      onClick={extractText}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          {progress}%
                        </>
                      ) : (
                        <>
                          <FileText className="h-4 w-4 mr-1" />
                          Extract Text
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                <div className="space-y-1">
                  {files.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="h-4 w-4 shrink-0" />
                      <span className="truncate">{f.name}</span>
                      <span className="text-xs">({(f.size / 1024).toFixed(0)} KB)</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Processing bar */}
            {isProcessing && (
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {/* Results */}
            {extractedTexts.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    Results ({extractedTexts.length})
                  </h3>
                  {extractedTexts.length > 1 && (
                    <Button variant="outline" size="sm" onClick={handleCopyAll}>
                      <Copy className="h-4 w-4 mr-1" /> Copy All
                    </Button>
                  )}
                </div>

                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                  {extractedTexts.map((result, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-foreground text-sm truncate flex-1">{result.name}</span>
                          <div className="flex gap-1 shrink-0 ml-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleCopy(result.text)}>
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDownload(result.text, result.name)}>
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <pre className="font-mono text-xs text-foreground whitespace-pre-wrap bg-muted/30 border border-border rounded-md p-3 max-h-64 overflow-auto">
                          {result.text || 'No text found in this PDF.'}
                        </pre>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-primary/10 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">100% Private</h3>
            <p className="text-sm text-muted-foreground">Files are processed entirely in your browser. Nothing is uploaded.</p>
          </div>
          <div className="text-center">
            <div className="bg-primary/10 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Instant Extraction</h3>
            <p className="text-sm text-muted-foreground">Get text from PDFs in seconds with no waiting.</p>
          </div>
          <div className="text-center">
            <div className="bg-primary/10 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
              <FileUp className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Batch Support</h3>
            <p className="text-sm text-muted-foreground">Upload and extract text from multiple PDFs at once.</p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

const Shield: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const Zap: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

export default PdfToText;
