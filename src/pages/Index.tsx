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

import AdSlot from '@/components/AdSlot';
import { useRatingStats } from '@/hooks/useRatingStats';
import { FileText, Zap, Shield, Globe, Download, Smartphone, Building, Newspaper, DollarSign, GraduationCap, Heart, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const linkCls = "text-blue-600 hover:text-blue-700 no-underline";
const Index = () => {
  const ratingStats = useRatingStats();
  return <div className="min-h-screen bg-background">
      <Helmet>
        <title>Free Image to Text Converter - AI-Powered OCR Tool | Advance ImagetoText</title>
        <meta name="description" content="Extract text from images instantly with our free AI-powered OCR tool. Convert JPG, PNG photos to editable text. Fast, accurate, secure. No signup required. Try now!" />
        <link rel="canonical" href="https://www.advimagetotext.com/" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Free Image to Text Converter - AI OCR Tool" />
        <meta property="og:description" content="Extract text from images instantly with our free AI-powered OCR tool. Convert JPG, PNG photos to editable text in seconds." />
        <meta property="og:url" content={window.location.origin} />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta property="og:image" content={`${window.location.origin}/image-to-text/advance-image-to-text.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Free Image to Text Converter - AI OCR Tool" />
        <meta name="twitter:description" content="Extract text from images instantly with our free AI-powered OCR tool. Convert JPG, PNG photos to editable text." />
        <meta name="twitter:image" content={`${window.location.origin}/image-to-text/advance-image-to-text.png`} />
        
        {/* Additional SEO */}
        <meta name="keywords" content="image to text, OCR, optical character recognition, photo to text, picture to text converter, extract text from image, JPG to text, PNG to text, free OCR tool" />
        <meta name="author" content="Advance ImageToText" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <link rel="alternate" hrefLang="en" href={window.location.origin} />
        
        {/* Structured Data - Organization & WebSite */}
        <script type="application/ld+json">
          {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": "Advance ImageToText",
          "description": "Free AI-powered OCR tool to extract text from images",
          "url": window.location.origin,
          "applicationCategory": "UtilityApplication",
          "operatingSystem": "Web Browser",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": ratingStats.ratingValue,
            "reviewCount": ratingStats.reviewCount,
            "bestRating": "5",
            "worstRating": "1"
          },
          "featureList": ["AI-Powered OCR", "Multi-language Support", "Batch Processing", "Privacy Focused", "Mobile Friendly", "Free to Use"]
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
                "text": "An image to text converter is an online OCR (Optical Character Recognition) tool that extracts text from images such as JPG, PNG, GIF, and scanned documents, and converts it into editable, copyable text. It uses AI-powered technology to recognize printed and handwritten text in 100+ languages."
              }
            },
            {
              "@type": "Question",
              "name": "How to extract text from an image for free?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "To extract text from an image for free: 1) Go to advimagetotext.com, 2) Upload your image by dragging and dropping or clicking browse, 3) The AI automatically processes and extracts all readable text, 4) Copy the extracted text or download it as a TXT file. No signup or payment required."
              }
            },
            {
              "@type": "Question",
              "name": "Is image to text converter safe and private?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes, our image to text converter is completely safe and private. All image processing happens locally in your browser using client-side technology. Your images are never uploaded to any server, ensuring 100% privacy and security for sensitive documents."
              }
            },
            {
              "@type": "Question",
              "name": "What image formats are supported for text extraction?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Our OCR tool supports all major image formats including JPG/JPEG, PNG, GIF, WebP, BMP, and TIFF. It works with photos, screenshots, scanned documents, and handwritten notes. Maximum file size is 10MB per image."
              }
            },
            {
              "@type": "Question",
              "name": "How accurate is AI-powered OCR text extraction?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Our AI-powered OCR achieves 95%+ accuracy for clear, well-lit images with standard fonts. Accuracy depends on image quality, font type, and text complexity. The tool supports 100+ languages and can handle both printed and handwritten text."
              }
            },
            {
              "@type": "Question",
              "name": "Can I extract text from images in multiple languages?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes, our image to text converter supports text extraction in over 100 languages including English, Spanish, French, German, Chinese, Japanese, Arabic, Hindi, Russian, Portuguese, and many more. You can select your target language before processing."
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
          "description": "Convert any image to editable text in 3 simple steps using our free AI-powered OCR tool. No signup required.",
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
              "name": "AI Processes the Image",
              "text": "Our advanced AI-powered OCR engine automatically analyzes your image and extracts all readable text. Processing takes 2-10 seconds depending on image size and complexity.",
              "url": "https://www.advimagetotext.com/"
            },
            {
              "@type": "HowToStep",
              "position": 3,
              "name": "Copy or Download the Extracted Text",
              "text": "Review the extracted text, make any edits if needed, then copy it to your clipboard or download it as a TXT file. The text is ready to use in any document or application.",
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
          "name": "Free Image to Text Converter - AI-Powered OCR Tool",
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
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">
              <span className="text-primary">Image to Text</span> Extractor
            </h1>
            {/* Description hidden on mobile/tablet, shown only on desktop */}
            <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-8 hero-description text-base px-[14px] font-medium">
              Extract text from any image, document, or photo instantly with fast, accurate AI-powered OCR.
            </p>
          </div>

          <AdSlot slot="home_top" className="my-4 flex justify-center" />

          {/* Main Tool */}
          <ImageToTextExtractor />

          <AdSlot slot="home_below_tool" className="my-6 flex justify-center" />
        </section>

        <AdSlot slot="home_bottom" className="my-6 flex justify-center container mx-auto px-2 sm:px-4" />



        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                What is an image to text converter?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  An Image to Text Converter is an online OCR <span className="text-primary">(Optical character recognition)</span> tool that extracts
                  text from images and converts it into editable text. This means you can easily copy, paste, and
                  edit text from images, such as JPGs and PNGs, without the hassle of manual typing. Working with PDFs? Try our{' '}
                  <Link to="/pdf-to-text" className={linkCls}>PDF to Text</Link> or{' '}
                  <Link to="/pdf-to-word" className={linkCls}>PDF to Word</Link> converter instead.
                </p>
                <p>
                  Gone are the days of tedious manual text entry. 😴
                </p>
                <p>
                  Our advanced Image to Text Converter uses state-of-the-art OCR technology to quickly and
                  accurately extract text from images, saving you time and effort. Explore all of our{' '}
                  <Link to="/features" className={linkCls}>OCR features</Link>, browse the{' '}
                  <Link to="/blog" className={linkCls}>OCR blog</Link>, or convert your scans into a{' '}
                  <Link to="/image-to-pdf" className={linkCls}>PDF document</Link>. 🤩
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
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Who can use our picture to text converter?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Businesses, Educational institutions, Data entry professionals, can convert image to text 10x faster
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
                    Our image to text converter improves business automation by transforming documents into editable, searchable data. It reduces human labor, improves document storage, and enhances invoice, report, and presentation processing.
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
                    Say goodbye to manual transcription! Convert printed articles, images, and clippings into digital text quickly with our picture to text tool. Digitizing newspaper articles and photographs allows you to share content instantly on social media and WhatsApp.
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
                    Financial professionals and accountants can automate the most time-consuming task of data entry using our text extractor from image. It saves your time and also minimizes the risks of human errors associated with manual data entry.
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
                    This photo to text converter is essential for students, instructors, and researchers since it converts scanned textbooks into editable Word files, speeds up grading by digitizing handwritten test responses, and makes it easier to digitize and analyze academic content.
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
                    From medical records to health insurance forms, medical organizations handle vast amounts of paperwork. Our OCR based text extractor allows you to digitize patient data, diagnoses, treatment histories, and insurance payments.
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
                    Our photo to text converter tool is a valuable companion for travelers, providing a matchless text extraction from images while on the move. Whether you are capturing foreign signs, important documents, or menus, jpgtotext.com ensures you can quickly extract text from images. So get yourself equipped with the best companion for travels.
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
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Why Choose Our OCR Tool?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Powered by advanced AI algorithms for superior text extraction accuracy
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
                    Extract text from images in seconds with our optimized AI processing pipeline.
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
                    Advanced OCR technology ensures precise text recognition from complex images.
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
                    Your images are processed locally and never stored on our servers.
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
                    Supports text extraction in multiple languages and character sets.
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
                    Download extracted text as TXT files or copy directly to clipboard.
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
                    Works perfectly on all devices - desktop, tablet, and mobile.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                How It Works
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Simple 3-step process to extract text from any image
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Upload Image</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Upload your image by dragging and dropping or clicking to browse files.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">AI Processing</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Our advanced AI analyzes your image and extracts all readable text.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Get Results</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Copy, edit, or download the extracted text in various formats.
                </p>
              </div>
            </div>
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