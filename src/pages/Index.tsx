import { SITE_URL } from "@/lib/site";
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';
import ToolsGrid from '@/components/ToolsGrid';
import UsageCounter from '@/components/UsageCounter';
import RelatedLinks from '@/components/RelatedLinks';
import RelatedBlogs from '@/components/RelatedBlogs';
import HomePricing from '@/components/HomePricing';

import AdSlot from '@/components/AdSlot';
import { useRatingStats } from '@/hooks/useRatingStats';
import { FileText, Zap, Shield, Globe, Download, Smartphone, Building, Newspaper, DollarSign, GraduationCap, Heart, MapPin, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const linkCls = "text-violet-600 hover:text-violet-700 no-underline";

const Index = () => {
  const ratingStats = useRatingStats();
  return <div className="min-h-screen bg-background">
      <Helmet>
        <title>Image to Text Converter — Free OCR, Extract Text from Images</title>
        <meta name="description" content="Extract text from images, screenshots and scans with free OCR. No signup, no watermark. Copy the text or download it as a file." />
        <link rel="canonical" href="https://www.advimagetotext.com/" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Free Image to Text Converter - OCR Tool" />
        <meta property="og:description" content="Turn photos, screenshots and scans into editable text in seconds. Free, no signup, nothing stored afterwards." />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta property="og:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Free Image to Text Converter - OCR Tool" />
        <meta name="twitter:description" content="Turn photos, screenshots and scans into editable text. Free, no signup." />
        <meta name="twitter:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />
        
        {/* Additional SEO */}
        <meta name="keywords" content="image to text, OCR, optical character recognition, photo to text, picture to text converter, extract text from image, JPG to text, PNG to text, screenshot to text, free OCR tool" />
        <meta name="author" content="Advance ImageToText" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <link rel="alternate" hrefLang="en" href={SITE_URL} />
        
        {/* Structured Data - Organization & WebSite */}
        <script type="application/ld+json">
          {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": "Advance ImageToText",
          "description": "Free OCR tool that turns photos, screenshots and scans into editable text",
          "url": SITE_URL,
          "applicationCategory": "UtilityApplication",
          "operatingSystem": "Web Browser",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          ...(Number(ratingStats.reviewCount) > 0
            ? {
                "aggregateRating": {
                  "@type": "AggregateRating",
                  "ratingValue": ratingStats.ratingValue,
                  "reviewCount": ratingStats.reviewCount,
                  "bestRating": "5",
                  "worstRating": "1"
                }
              }
            : {}),
          "featureList": ["Text extraction from images", "Many languages", "Batch processing", "Copy or download as text or Word", "Works on mobile", "Free, no signup"]
        })}
        </script>
        
        {/* Structured Data - BreadcrumbList */}
        <script type="application/ld+json">
          {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [{
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://www.advimagetotext.com/"
          }]
        })}
        </script>

        {/* Structured Data - FAQPage for AI Overview */}
        <script type="application/ld+json">
          {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "What is an image to text converter?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "An image to text converter is an OCR tool: it reads the words inside a picture — a photo, screenshot or scan — and returns them as text you can copy, edit and search. It works on JPG, PNG, GIF, WebP, BMP and TIFF images."
              }
            },
            {
              "@type": "Question",
              "name": "How to extract text from an image for free?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "To extract text from an image for free: 1) Go to advimagetotext.com, 2) Upload your image by dragging and dropping or clicking browse, 3) The OCR engine reads the words in order, 4) Copy the extracted text or download it as a TXT file. No signup or payment required."
              }
            },
            {
              "@type": "Question",
              "name": "Is image to text converter safe and private?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Your images are used only to extract the text and are not stored afterwards. For highly sensitive documents, use your own judgment, as with any online tool."
              }
            },
            {
              "@type": "Question",
              "name": "What image formats are supported for text extraction?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Our OCR tool supports JPG/JPEG, PNG, GIF, WebP, BMP, and TIFF. It works with photos, screenshots and scanned documents. Maximum file size is 10MB per image."
              }
            },
            {
              "@type": "Question",
              "name": "How accurate is AI-powered OCR text extraction?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Clean printed text in a sharp, well-lit photo or screenshot reads very cleanly. Accuracy drops on blurry photos, unusual fonts and handwriting, so proofread the result before you rely on it, especially numbers and names."
              }
            },
            {
              "@type": "Question",
              "name": "Can I extract text from images in multiple languages?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes. Pick the language printed in the image before you extract — that setting matters more than most people expect. English, Spanish, French, German, Chinese, Japanese, Arabic, Hindi, Russian, Portuguese and more are supported."
              }
            },
            {
              "@type": "Question",
              "name": "What are the best ways to pull text out of an image?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "The fastest way is a browser-based OCR tool like advimagetotext.com, which extracts editable text from a screenshot, photo or scanned page in seconds with no signup. Other options include Tesseract (open-source, self-hosted), Google Cloud Vision API (messy real-world photos and multi-language pages), Apple Live Text (quick one-off grabs on iPhone), Amazon Textract (forms, invoices and tables) and Microsoft Azure AI Vision (enterprise handwriting and compliance workloads)."
              }
            }
          ]

        })}
        </script>

        {/* Structured Data - HowTo for AI Overview */}
        <script type="application/ld+json">
          {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          "name": "How to Extract Text from an Image Online for Free",
          "description": "Convert any image to editable text in 3 simple steps using our free OCR tool. No signup required.",
          "totalTime": "PT30S",
          "tool": [{ "@type": "HowToTool", "name": "Web browser" }],
          "step": [
            {
              "@type": "HowToStep",
              "position": 1,
              "name": "Upload Your Image",
              "text": "Go to advimagetotext.com and upload your image by dragging and dropping it into the upload area, or click Browse to select a file from your device. Supported formats: JPG, PNG, GIF, WebP, BMP, TIFF.",
              "url": "https://www.advimagetotext.com/"
            },
            {
              "@type": "HowToStep",
              "position": 2,
              "name": "Text Is Read",
              "text": "The OCR engine reads the words in your image in order. Pick the language first if the text is not English. Processing usually takes a few seconds depending on image size and complexity.",
              "url": "https://www.advimagetotext.com/"
            },
            {
              "@type": "HowToStep",
              "position": 3,
              "name": "Copy or Download the Extracted Text",
              "text": "Review the extracted text, fix anything it misread, then copy it to your clipboard or download it as a TXT file. The text is ready to use in any document or application.",
              "url": "https://www.advimagetotext.com/"
            }
          ]
        })}
        </script>

        {/* Structured Data - Speakable for voice assistants */}
        <script type="application/ld+json">
          {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Free Image to Text Converter - OCR Tool",
          "speakable": {
            "@type": "SpeakableSpecification",
            "cssSelector": ["h1", ".hero-description"]
          },
          "url": "https://www.advimagetotext.com/"
        })}
        </script>
      </Helmet>
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-3 lg:py-4">
          <div className="text-center mb-2 lg:mb-4">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 lg:mb-4 px-2 md:text-3xl">
                <span>Image to Text</span> Extractor
              </h1>
              
              {/* Description hidden on mobile/tablet, shown only on desktop */}
              <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-2 hero-description text-base px-[14px] font-medium">
                Drop in a photo, screenshot or scan and get back text you can copy, edit and use. Sharp images read best — screenshots are the easiest of all.
              </p>

              {/* NEW Batch processing promo badge */}
              <Link 
                to="/bulk-image-to-text" 
                className="inline-flex items-center gap-1.5 bg-white border border-primary/30 rounded-full px-2.5 py-1 hover:border-primary hover:bg-primary/5 transition-colors group mb-2 lg:mb-3"
              >
                <span className="inline-flex items-center justify-center bg-orange-500 text-white text-[9px] font-bold rounded-full px-1.5 py-0.5 leading-none">
                  NEW
                </span>
                <span className="text-xs text-foreground font-semibold">
                  Batch image to text <span className="font-normal">— convert a whole folder at once</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-primary group-hover:translate-x-0.5 transition-transform" />
              </Link>

          </div>

          {/* Main Tool */}
          <ImageToTextExtractor />

          <AdSlot slot="home_below_tool" className="my-6 flex justify-center" />
        </section>

        <AdSlot slot="home_bottom" className="my-6 flex justify-center container mx-auto px-2 sm:px-4" />



        <AdSlot slot="home_top" className="my-4 flex justify-center container mx-auto px-2 sm:px-4" />

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-4 sm:mb-6">
                What is an image to text converter?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  An image to text converter reads the words inside a picture and hands them back as text you can copy, search and edit. The technology is called OCR — optical character recognition — and it works on photos, screenshots, scans and saved images in formats like JPG and PNG. Working with PDFs? Try our{' '}
                  <Link to="/pdf-to-text" className={linkCls}>PDF to Text</Link> or{' '}
                  <Link to="/pdf-to-word" className={linkCls}>PDF to Word</Link> converter instead.
                </p>
                <p>
                  How well it works depends on the picture. Clean screenshots and straight, well-lit photos of printed pages read almost perfectly. Handwriting is a different story: neat, evenly spaced writing sometimes comes through, cursive usually does not. Whatever you extract, give it one quick proofread before you rely on it — especially numbers, names and dates.
                </p>
                <p>
                  There is nothing to install and no account to create. Drop the image in, pick the language it is written in, and copy the result — or turn a set of scans into a{' '}
                  <Link to="/image-to-pdf" className={linkCls}>PDF document</Link>. Explore all of our{' '}
                  <Link to="/features" className={linkCls}>OCR features</Link>, browse the{' '}
                  <Link to="/blog" className={linkCls}>OCR blog</Link>, or read the guides there to see what to expect from different kinds of images.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Tools Grid */}
        <ToolsGrid />

        {/* Usage Stats Counter */}
        <section className="py-4 sm:py-8">
          <div className="container mx-auto px-2 sm:px-4">
            <UsageCounter />
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Who can use our picture to text converter?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                For anyone who would otherwise retype what is already printed on the page.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Business automation</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Turn invoices, receipts and reports into text you can search, copy into spreadsheets and file properly — instead of retyping them or hunting through photo folders.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Newspaper className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Newspaper media</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Turn printed articles and clippings into digital text you can quote, archive and share, without transcribing them by hand.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Finance Sector</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Get the figures out of photographed receipts and statements into your books. Check every amount against the original — OCR reads digits well on clean images, but money is exactly where a proofread pays.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Education</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Turn textbook pages, handouts and whiteboard photos into notes you can search and edit. Scanned chapters become quotable text instead of pictures you scroll through.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Health Sector</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Digitize printed forms and records so they can be searched and filed, instead of living in a cabinet or a camera roll.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Travelers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Photograph a foreign sign, menu or timetable, extract the text, and translate it with the Image Translator instead of typing it out letter by letter.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Why Choose Our OCR Tool?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                No account, no install, no watermark on the text you take away.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Lightning Fast</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Most images are read in seconds, right in your browser.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">High Accuracy</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Printed text in a sharp, well-lit photo or screenshot comes back very clean. Blurry photos, fancy fonts and handwriting are where you should expect to proofread.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Secure & Private</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Your images are used only to extract the text and are not stored afterwards.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Multi-Language</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Pick the language printed in the image before you extract — the right language setting is the single biggest accuracy lever after image quality.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Download className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Export Options</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Copy it straight to the clipboard or download it as a text file, and turn it into a Word document when you need formatting.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Smartphone className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Mobile Friendly</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Photograph the page and extract the text in the same browser, on desktop, tablet or phone. Nothing to install.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <HomePricing />

        {/* How it Works Section */}
        <section className="bg-muted/30 py-8 sm:py-16">

          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                How It Works
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Three steps, no account.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Upload Image</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Drop the image in or browse for it. JPG, PNG, WebP, GIF, BMP and TIFF all work.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">AI Processing</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  The OCR engine reads the words in order. Pick the language first if the text is not English.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Get Results</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Copy the text, fix anything it misread, or download it as a text or Word file.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Best ways to extract text */}
        <section className="py-10 sm:py-14 bg-background">
          <div className="container mx-auto px-2 sm:px-4">
            <article className="max-w-4xl mx-auto bg-card border border-border rounded-xl p-5 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4">
                What are the best ways to pull text out of an image?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground mb-3 leading-relaxed">
                The fastest route is a browser-based OCR engine — no installs, no setup, no account.
                Drop a screenshot, receipt or scanned page into our{' '}
                <a href="/" className="text-violet-600 no-underline hover:underline">image to text converter</a>{' '}
                and you get editable text in seconds. If your file is a document rather than a photo,
                the{' '}
                <a href="/pdf-to-word" className="text-violet-600 no-underline hover:underline">PDF to Word converter</a>{' '}
                keeps the layout intact instead of flattening it.
              </p>
              <p className="text-sm sm:text-base text-muted-foreground mb-4 leading-relaxed">
                Different jobs suit different engines. Here is where each of the popular options actually earns its place:
              </p>
              <ul className="space-y-3 mb-4">
                <li className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  <a href="https://github.com/tesseract-ocr/tesseract" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary no-underline hover:underline">Tesseract</a>
                  : the open-source workhorse. Great if you want to self-host and fine-tune, less great if you want results without writing code.
                </li>
                <li className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  <a href="https://cloud.google.com/vision" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary no-underline hover:underline">Google Cloud Vision API</a>
                  : strong on messy real-world photos and dense multi-language pages, but you're billed per request.
                </li>
                <li className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  <a href="https://support.apple.com/guide/iphone/interact-with-text-in-a-photo-iph37fdd714c/ios" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary no-underline hover:underline">Apple Live Text</a>
                  : perfect for a quick grab straight from the iPhone camera roll — one-off use, not bulk work.
                </li>
                <li className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  <a href="https://aws.amazon.com/textract/" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary no-underline hover:underline">Amazon Textract</a>
                  : built for forms, invoices and tables where the structure matters as much as the words.
                </li>
                <li className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  <a href="https://azure.microsoft.com/en-us/products/ai-services/ai-vision" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary no-underline hover:underline">Microsoft Azure AI Vision</a>
                  : a solid enterprise pick when handwriting and compliance requirements are in play.
                </li>
              </ul>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                For everyday use — a lecture slide, a chat screenshot, a printed form — you do not need any of that
                plumbing. Upload the image above, or read our{' '}
                <a href="/blog" className="text-violet-600 no-underline hover:underline">OCR guides on the blog</a>{' '}
                if you want to compare accuracy for your own files.
              </p>
            </article>
          </div>
        </section>

        {/* Related Blogs */}
        <RelatedBlogs />


        {/* Internal Linking */}
        <RelatedLinks currentPath="/" />
      </main>


      <Footer />
    </div>;
};
export default Index;