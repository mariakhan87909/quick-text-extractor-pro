import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';

const PdfToText: React.FC = () => {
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
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
            "featureList": ["AI-Powered OCR", "PDF to Text", "Multiple PDF support", "Copy & Download text", "100% Private", "Free to use"]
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
            "description": "Convert any PDF to editable text in 3 simple steps using our free AI-powered tool.",
            "totalTime": "PT30S",
            "tool": [{ "@type": "HowToTool", "name": "Web browser" }],
            "step": [
              { "@type": "HowToStep", "position": 1, "name": "Upload PDF", "text": "Drag and drop your PDF file or click to browse. The tool automatically converts PDF pages to images for OCR processing.", "url": "https://www.advimagetotext.com/pdf-to-text" },
              { "@type": "HowToStep", "position": 2, "name": "AI Extracts Text", "text": "Our AI-powered OCR engine processes each page and extracts all readable text with high accuracy.", "url": "https://www.advimagetotext.com/pdf-to-text" },
              { "@type": "HowToStep", "position": 3, "name": "Copy or Download", "text": "Copy the extracted text to clipboard or download it as TXT, DOCX, or PDF.", "url": "https://www.advimagetotext.com/pdf-to-text" }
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
              { "@type": "Question", "name": "Is my PDF uploaded to a server?", "acceptedAnswer": { "@type": "Answer", "text": "Your PDF is converted to images in your browser, then processed by our AI OCR engine for accurate text extraction." } },
              { "@type": "Question", "name": "Can I convert multiple PDFs at once?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, you can upload multiple PDF files and extract text from all of them using our batch processing feature." } }
            ]
          })}
        </script>
      </Helmet>

      <Header />

      <main>
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">
              <span className="text-primary">PDF to Text</span> Converter
            </h1>
            <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-8 text-base px-[14px] font-medium">
              Extract text from PDF files instantly with fast, accurate AI-powered OCR. Upload your PDF and get editable text in seconds.
            </p>
          </div>

          <ImageToTextExtractor />
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default PdfToText;
