
import { SITE_URL } from "@/lib/site";
import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import { FileText, Zap, Shield, Globe, Download, Smartphone, Eye, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Features = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>OCR Features - AI Image to Text Capabilities | Advance ImageToText</title>
        <meta name="description" content="Explore our advanced OCR features: AI-powered text extraction with 95%+ accuracy, 100+ language support, batch processing, local browser processing for privacy. Free, no signup." />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Advanced OCR Features - ImageToText Pro" />
        <meta property="og:description" content="Explore powerful features including AI OCR, multi-language support, batch processing, and privacy-focused text extraction." />
        <meta property="og:url" content={`${SITE_URL}/features`} />
        <meta property="og:site_name" content="Advance ImagetoText" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Advanced OCR Features - ImageToText Pro" />
        <meta name="twitter:description" content="AI-powered OCR with multi-language support, batch processing, and privacy-focused text extraction." />
        
        {/* Additional SEO */}
        <meta name="keywords" content="OCR features, AI text extraction, multi-language OCR, batch processing, secure OCR, mobile OCR" />
        <meta name="robots" content="index, follow" />
        
        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": "OCR Features - AI Image to Text Capabilities",
            "description": "Advanced OCR features and capabilities",
            "url": "https://www.advimagetotext.com/features",
            "breadcrumb": {
              "@type": "BreadcrumbList",
              "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.advimagetotext.com/" },
                { "@type": "ListItem", "position": 2, "name": "Features", "item": "https://www.advimagetotext.com/features" }
              ]
            }
          })}
        </script>

        {/* FAQPage Schema for AI Overview */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "What OCR features does Advance ImageToText offer?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Advance ImageToText offers AI-powered OCR with 95%+ accuracy, support for 100+ languages, batch image processing, multiple export formats (TXT, clipboard), local browser processing for privacy, mobile-optimized interface, and support for JPG, PNG, GIF, WebP, BMP, TIFF formats up to 10MB."
                }
              },
              {
                "@type": "Question",
                "name": "Does the OCR tool support handwritten text?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes, our AI-powered OCR engine can recognize both printed and handwritten text. It uses advanced neural networks trained on millions of text samples for improved accuracy on handwritten content."
                }
              },
              {
                "@type": "Question",
                "name": "How fast is the image to text processing?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Our OCR tool processes images in 2-10 seconds depending on image size and complexity. All processing happens locally in your browser, so speed also depends on your device's processing power."
                }
              }
            ]
          })}
        </script>
      </Helmet>
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Powerful Features
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover all the advanced capabilities of our AI-powered image to text extraction tool
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Lightning Fast Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Our advanced AI algorithms process images in seconds, delivering fast and accurate text extraction 
                without compromising quality. Perfect for bulk processing and time-sensitive tasks.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Eye className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Advanced OCR Technology</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Powered by state-of-the-art machine learning models that can handle complex layouts, 
                different fonts, and even handwritten text with remarkable accuracy.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Multi-Language Support</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Extract text in over 100 languages including English, Spanish, French, German, Chinese, 
                Japanese, Arabic, and many more with high accuracy.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Privacy & Security</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Your images are processed locally in your browser and never uploaded to our servers. 
                Complete privacy and security for sensitive documents and personal information.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Download className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Multiple Export Options</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Download extracted text as TXT files, copy to clipboard, or edit directly in our interface. 
                Flexible output options for any workflow.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Smartphone className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Mobile Optimized</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Fully responsive design that works perfectly on smartphones, tablets, and desktops. 
                Extract text on the go from anywhere.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Multiple File Formats</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Support for JPG, PNG, GIF, WebP, and other popular image formats. 
                Works with photos, screenshots, scanned documents, and more.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Settings className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Smart Text Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Automatic text formatting, line break detection, and structure preservation. 
                Maintains the original layout and formatting of your documents.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Batch Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Process multiple images efficiently for large-scale text extraction projects. 
                Ideal for digitizing documents and archival materials.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Additional Info Section */}
        <div className="mt-16 bg-muted/30 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-center mb-8">Technical Specifications</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Supported Image Types</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• JPEG/JPG images</li>
                <li>• PNG images</li>
                <li>• GIF images</li>
                <li>• WebP images</li>
                <li>• BMP images</li>
                <li>• TIFF images</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Processing Capabilities</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Maximum file size: 10MB</li>
                <li>• Resolution: Up to 4K images</li>
                <li>• Processing time: 2-10 seconds</li>
                <li>• Accuracy rate: 95%+ for clear text</li>
                <li>• Languages: 100+ supported</li>
                <li>• Text types: Printed & handwritten</li>
              </ul>
            </div>
          </div>
        </div>
        <RelatedLinks currentPath="/features" />
      </main>

      <Footer />
    </div>
  );
};

export default Features;
