import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PdfToJpgConverter from '@/components/PdfToJpgConverter';
import ToolsGrid from '@/components/ToolsGrid';
import { Card, CardContent } from '@/components/ui/card';
import { Image, Zap, Shield, Layers, Download, Smartphone, GraduationCap, Building, Palette, Globe, PresentationIcon, FileText } from 'lucide-react';

const PdfToJpg: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Free PDF to JPG Converter Online - Convert PDF Pages to Images | Advance ImageToText</title>
        <meta name="description" content="Convert PDF to JPG images online for free. Turn each PDF page into a high-quality JPG image instantly. No signup, no watermark. Fast, private, and accurate PDF to image conversion." />
        <link rel="canonical" href="https://www.advimagetotext.com/pdf-to-jpg" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="Free PDF to JPG Converter - Convert PDF Pages to Images" />
        <meta property="og:description" content="Convert PDF to JPG images online for free. Turn each PDF page into a high-quality image instantly. No signup required." />
        <meta property="og:url" content="https://www.advimagetotext.com/pdf-to-jpg" />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta property="og:image" content={`${window.location.origin}/image-to-text/advance-image-to-text.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Free PDF to JPG Converter Online" />
        <meta name="twitter:description" content="Convert PDF pages to JPG images instantly. Free, private, no watermarks." />
        <meta name="twitter:image" content={`${window.location.origin}/image-to-text/advance-image-to-text.png`} />

        <meta name="keywords" content="pdf to jpg, convert pdf to jpg, pdf to image, pdf to jpeg, pdf page to image, free pdf converter, online pdf to jpg, pdf to picture, extract images from pdf, pdf to photo" />
        <meta name="author" content="Advance ImageToText" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "PDF to JPG Converter",
            "description": "Free online tool to convert PDF pages into high-quality JPG images. No signup required.",
            "url": "https://www.advimagetotext.com/pdf-to-jpg",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
            "featureList": ["High-Quality JPG Output", "Adjustable Resolution", "Batch Page Conversion", "No Watermarks", "Browser-Based", "100% Free"]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.advimagetotext.com/" },
              { "@type": "ListItem", "position": 2, "name": "PDF to JPG", "item": "https://www.advimagetotext.com/pdf-to-jpg" }
            ]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": "How to Convert PDF to JPG Images Online for Free",
            "description": "Turn any PDF into high-quality JPG images in 3 simple steps.",
            "totalTime": "PT30S",
            "tool": [{ "@type": "HowToTool", "name": "Web browser" }],
            "step": [
              { "@type": "HowToStep", "position": 1, "name": "Upload Your PDF", "text": "Drag and drop your PDF file into the upload area, or click to browse. Files up to 50MB are supported.", "url": "https://www.advimagetotext.com/pdf-to-jpg" },
              { "@type": "HowToStep", "position": 2, "name": "Pages Convert to Images", "text": "Each page of your PDF is rendered as a high-quality JPG image. Choose your preferred quality and resolution settings.", "url": "https://www.advimagetotext.com/pdf-to-jpg" },
              { "@type": "HowToStep", "position": 3, "name": "Download Your Images", "text": "Download individual page images or all pages at once. No watermarks, no limits.", "url": "https://www.advimagetotext.com/pdf-to-jpg" }
            ]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "How do I convert a PDF to JPG?", "acceptedAnswer": { "@type": "Answer", "text": "Upload your PDF file to our converter. Each page is automatically rendered as a high-quality JPG image. You can then download individual pages or all images at once — completely free and with no watermarks." } },
              { "@type": "Question", "name": "Is this PDF to JPG converter free?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, the tool is 100% free with no hidden charges, no signup, and no usage limits. Convert as many PDFs as you need without any restrictions." } },
              { "@type": "Question", "name": "What quality are the converted JPG images?", "acceptedAnswer": { "@type": "Answer", "text": "You can choose from multiple quality and resolution settings. The default produces high-quality images suitable for printing and presentations. Ultra resolution (3x) is available for maximum detail." } },
              { "@type": "Question", "name": "Is my PDF data safe?", "acceptedAnswer": { "@type": "Answer", "text": "Absolutely. Your PDF is processed entirely in your browser. No files are uploaded to any server. Your data stays on your device at all times." } },
              { "@type": "Question", "name": "Can I convert multi-page PDFs?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Every page in your PDF is converted to a separate JPG image. You can download them individually or all at once with a single click." } }
            ]
          })}
        </script>
      </Helmet>

      <Header />

      <main>
        {/* Hero + Tool */}
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">
              <span className="text-primary">PDF to JPG</span> Converter
            </h1>
            <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-8 text-base px-[14px] font-medium">
              Convert every page of your PDF into a crisp, high-quality JPG image. Choose resolution, adjust quality, and download instantly — all in your browser.
            </p>
          </div>
          <PdfToJpgConverter />
        </section>

        {/* What is PDF to JPG */}
        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                What is a PDF to JPG Converter?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  A PDF to JPG Converter transforms each page of a PDF document into a standalone <span className="text-primary">JPG (JPEG) image file</span>. Instead of sharing bulky PDF files or requiring specialized readers, you get universally compatible images that open on any device, any platform, and any messaging app.
                </p>
                <p>
                  This is particularly useful when you need to embed a document page into a presentation, share a single page on social media, or include a visual reference in an email without attaching the entire PDF. 📸
                </p>
                <p>
                  Our converter renders every page at the resolution you choose — from standard web quality to ultra-high resolution suitable for print. The conversion happens entirely in your browser, meaning your files never leave your device. No uploads, no servers, no privacy concerns. ✨
                </p>
                <p>
                  Whether it's a 2-page invoice or a 100-page report, each page becomes its own clean, downloadable JPG image in seconds.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Tools Grid */}
        <ToolsGrid />

        {/* How to Use */}
        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                How to Convert PDF to JPG
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Three quick steps — no account needed, no software to install
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Upload Your PDF</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Drag and drop your PDF into the upload area or click to browse files. PDFs up to 50MB are supported with no page limits.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Choose Quality & Resolution</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Select your preferred image quality and resolution. From compact web-sized images to ultra-high-res outputs for printing — the choice is yours.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Download Your Images</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Each PDF page appears as a JPG preview. Download pages individually or hit "Download All" to grab every image at once. No watermarks added.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Who Benefits */}
        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Who Needs PDF to JPG Conversion?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                From students preparing slides to marketers sharing visuals — this tool saves hours
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Students & Teachers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Turn textbook pages and lecture slides into images for study notes, flashcards, or presentations. Share specific pages with classmates without sending entire documents.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Business Professionals</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Convert report pages into images for slide decks, email attachments, or internal documentation. Skip the "do you have a PDF reader?" conversations.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Palette className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Designers & Creatives</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Extract visual elements from PDF portfolios or design briefs. Use page images as reference in design tools or share previews with clients quickly.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Social Media Managers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Transform PDF infographics, brochures, or flyers into images ready for Instagram, LinkedIn, or Twitter. No more screenshot-and-crop workflows.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <PresentationIcon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Presenters & Speakers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Embed document pages directly into your presentations as images. Works across PowerPoint, Google Slides, and Keynote without compatibility headaches.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Archivists & Researchers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Digitize specific pages from historical documents, journals, or records as images for cataloging, citation, or visual reference in research papers.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Why Choose */}
        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Why Use Our PDF to JPG Converter?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Fast, private, and built for quality
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Image className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">High-Quality Output</h3>
                  <p className="text-sm text-muted-foreground">
                    Choose from standard to ultra-high resolution. Every page is rendered with crisp text and sharp graphics — no blurry screenshots.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">100% Private</h3>
                  <p className="text-sm text-muted-foreground">
                    Your PDF never leaves your device. All conversion happens directly in your browser with zero server uploads.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Lightning Fast</h3>
                  <p className="text-sm text-muted-foreground">
                    Pages convert in seconds, not minutes. Even large multi-page documents are processed quickly thanks to efficient browser-based rendering.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">No Page Limits</h3>
                  <p className="text-sm text-muted-foreground">
                    Convert PDFs with any number of pages. Every single page becomes a downloadable JPG image — no restrictions, no truncation.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Download className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">No Watermarks</h3>
                  <p className="text-sm text-muted-foreground">
                    Every image you download is clean. No watermarks, no branding overlays, no "upgrade to remove" tricks. What you see is what you get.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Smartphone className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Works on Any Device</h3>
                  <p className="text-sm text-muted-foreground">
                    Phone, tablet, or desktop — the converter works everywhere. No app downloads, no plugins. Just open your browser and convert.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-6 sm:mb-10 text-center px-2">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4 sm:space-y-6">
                {[
                  { q: "How do I convert a PDF to JPG?", a: "Simply upload your PDF file to the converter above. Each page is automatically rendered as a high-quality JPG image. You can then download individual pages or all images at once — completely free and with no watermarks." },
                  { q: "Is this PDF to JPG converter really free?", a: "Yes. There are no hidden charges, no signup walls, and no usage caps. Convert unlimited PDFs with no restrictions on page count or file size (up to 50MB)." },
                  { q: "What resolution are the output images?", a: "You can choose from four resolution levels: Standard (1x), Good (1.5x), High (2x), and Ultra (3x). Higher resolution produces larger files but sharper images, which is ideal for printing or zooming in on details." },
                  { q: "Is my PDF data kept private?", a: "Your PDF is processed entirely inside your browser. It is never uploaded to any server. Once you close the page, the data is gone. We have zero access to your files." },
                  { q: "Can I convert a PDF with 50+ pages?", a: "Yes. There is no page limit. Every page in your PDF will be converted to a separate JPG. For very large documents, conversion may take slightly longer, but all pages will be processed." },
                ].map((faq, i) => (
                  <div key={i} className="border border-border rounded-xl p-4 sm:p-6">
                    <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">{faq.q}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default PdfToJpg;
