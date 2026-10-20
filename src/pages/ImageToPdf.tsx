import { SITE_URL } from "@/lib/site";
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';
import RelatedLinks from '@/components/RelatedLinks';
import ImageToPdfConverter from '@/components/ImageToPdfConverter';
import ToolsGrid from '@/components/ToolsGrid';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Zap, Shield, Layers, Smartphone, GraduationCap, Building, Palette, Briefcase, Users } from 'lucide-react';

const ImageToPdf: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Image to PDF Converter Online Free - Convert JPG to PDF | Advance ImageToText</title>
        <meta name="description" content="Convert images to PDF online for free. Merge multiple JPG, PNG, WEBP photos into a single PDF document. Reorder pages, choose size. No signup, no watermarks, 100% private." />
        <link rel="canonical" href="https://www.advimagetotext.com/image-to-pdf" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="Image to PDF Converter - Merge Photos into PDF Free" />
        <meta property="og:description" content="Convert JPG, PNG, WEBP images to PDF. Merge multiple photos into one document. Free, private, browser-based." />
        <meta property="og:url" content="https://www.advimagetotext.com/image-to-pdf" />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta property="og:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Image to PDF - Convert Photos to PDF Online Free" />
        <meta name="twitter:description" content="Merge JPG, PNG images into a single PDF. Reorder, customize. Free and private." />
        <meta name="twitter:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />

        <meta name="keywords" content="image to pdf, jpg to pdf, png to pdf, convert image to pdf, merge images to pdf, photos to pdf, picture to pdf, free image to pdf converter, online image to pdf" />
        <meta name="author" content="Advance ImageToText" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Image to PDF Converter",
            "description": "Free online tool to convert and merge images into PDF documents. No signup required.",
            "url": "https://www.advimagetotext.com/image-to-pdf",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
            "featureList": ["Multiple Image Upload", "Drag & Reorder", "A4/Letter/Fit Sizes", "Portrait/Landscape", "No Watermarks", "Browser-Based", "100% Free"]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.advimagetotext.com/" },
              { "@type": "ListItem", "position": 2, "name": "Image to PDF", "item": "https://www.advimagetotext.com/image-to-pdf" }
            ]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": "How to Convert Images to PDF Online for Free",
            "description": "Merge your photos and images into a single PDF document in 3 easy steps.",
            "totalTime": "PT30S",
            "tool": [{ "@type": "HowToTool", "name": "Web browser" }],
            "step": [
              { "@type": "HowToStep", "position": 1, "name": "Upload Your Images", "text": "Drag and drop or browse to upload JPG, PNG, WEBP, or GIF images. You can add multiple files at once.", "url": "https://www.advimagetotext.com/image-to-pdf" },
              { "@type": "HowToStep", "position": 2, "name": "Arrange & Configure", "text": "Reorder images by dragging them. Choose page size (A4, Letter, Fit) and orientation (Portrait or Landscape).", "url": "https://www.advimagetotext.com/image-to-pdf" },
              { "@type": "HowToStep", "position": 3, "name": "Download Your PDF", "text": "Click Convert to PDF and your merged document downloads automatically.", "url": "https://www.advimagetotext.com/image-to-pdf" }
            ]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "How do I convert images to PDF?", "acceptedAnswer": { "@type": "Answer", "text": "Upload your images, arrange them in the order you want, choose page size and orientation, then click Convert to PDF. Your merged document downloads instantly." } },
              { "@type": "Question", "name": "Can I merge multiple images into one PDF?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Upload as many images as you need. Each image becomes a page in the final PDF. Drag to reorder them before converting." } },
              { "@type": "Question", "name": "What image formats are supported?", "acceptedAnswer": { "@type": "Answer", "text": "JPG, JPEG, PNG, WEBP, GIF, and BMP images are all supported. The tool handles any standard image format your browser can display." } },
              { "@type": "Question", "name": "Is it free and private?", "acceptedAnswer": { "@type": "Answer", "text": "Completely free with no signup, no limits, and no watermarks. Everything runs in your browser — no images are uploaded to any server." } },
              { "@type": "Question", "name": "Can I choose the page size?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Choose between A4, Letter, or Fit to Image. You can also switch between Portrait and Landscape orientation." } }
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
              <span className="text-primary">Image to PDF</span> Converter
            </h1>
            <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-8 text-base px-[14px] font-medium">
              Merge your photos into a single PDF document. Drag to reorder, choose page size, and download instantly. 100% browser-based.
            </p>
          </div>
          <ImageToPdfConverter />
          <AdSlot slot="tool_pages_below_input" className="mt-6 flex justify-center" />
        </section>

        {/* What is */}
        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                What is an Image to PDF Converter?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  An Image to PDF converter takes your photos, screenshots, scanned documents, and graphics — and <span className="text-primary">merges them into a single, organized PDF document</span>. Instead of sending 20 separate image files, you send one clean PDF that anyone can open on any device.
                </p>
                <p>
                  Our tool processes everything locally in your browser. Your images never leave your device, making it the safest way to create PDF documents from sensitive photos or confidential scans. Need to extract text from those images first? Try our <Link to="/" className="text-primary hover:underline font-medium">Image to Text tool</Link>. 🔒
                </p>
                <p>
                  Whether you're compiling receipts, creating a photo portfolio, or assembling scanned pages into a document, this converter handles it with drag-and-drop simplicity. You control the page order, page size, and orientation before generating the final PDF. Need to go the other way? Our <Link to="/pdf-to-image" className="text-primary hover:underline font-medium">PDF to Image extractor</Link> pulls images out of existing PDFs. ✨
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
                How to Convert Images to PDF
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Three steps — upload, arrange, download
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">1</div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Upload Images</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Drag and drop your photos or click to browse. Add JPG, PNG, WEBP, GIF — as many as you need. All formats are supported.
                </p>
              </div>
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">2</div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Arrange & Configure</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Drag images to reorder them. Each image becomes one page in your PDF. Choose A4, Letter, or Fit to Image size, and pick portrait or landscape.
                </p>
              </div>
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">3</div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Download PDF</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Hit "Convert to PDF" and your merged document downloads instantly. No watermarks, no signup, no waiting.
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
                Who Needs Image to PDF Conversion?
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Freelancers & Remote Workers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Compile receipts, invoices, and expense photos into organized PDF reports for clients or accounting.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Students & Teachers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Combine handwritten notes, whiteboard photos, and diagrams into a single shareable PDF for study groups or submissions.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Palette className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Photographers & Designers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Build photo portfolios, lookbooks, or proof sheets by merging images into professional PDF documents.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Real Estate Agents</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Merge property photos into polished PDF listings to share with clients via email or print.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Users className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">HR & Admin Teams</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Compile scanned ID cards, certificates, and signed documents into single PDF files for employee records.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Anyone with Scanned Pages</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Turn phone camera scans of contracts, forms, or letters into proper PDF documents ready for sharing or archiving.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <AdSlot slot="tool_pages_mid" className="my-6 flex justify-center container mx-auto px-4" />


        {/* Why Choose */}
        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Why Use Our Image to PDF Converter?
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Merge Multiple Images</h3>
                  <p className="text-sm text-muted-foreground">Upload as many images as you need. Each one becomes a page in your PDF, in exactly the order you choose.</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">100% Private</h3>
                  <p className="text-sm text-muted-foreground">Everything runs in your browser. No images are uploaded anywhere. Close the tab and data is gone.</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Instant Conversion</h3>
                  <p className="text-sm text-muted-foreground">No waiting, no queues. Your PDF is generated instantly in the browser and downloads automatically.</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Smartphone className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Works on Any Device</h3>
                  <p className="text-sm text-muted-foreground">Desktop, tablet, or phone — the tool works in any modern browser. No apps to install.</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Custom Page Settings</h3>
                  <p className="text-sm text-muted-foreground">Choose A4, Letter, or Fit to Image. Switch between portrait and landscape. Your PDF, your rules.</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">No Watermarks Ever</h3>
                  <p className="text-sm text-muted-foreground">Your PDF comes out clean — no branding, no watermarks, no hidden surprises. Completely free.</p>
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
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">How do I convert images to PDF?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Upload your images using drag-and-drop or the file browser. Arrange them in the desired order, select your preferred page size and orientation, then click "Convert to PDF." Your document downloads instantly.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Can I merge multiple images into one PDF?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Absolutely. Upload as many images as you need — each one becomes a separate page in the final PDF. You can drag to reorder them before converting.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">What image formats are supported?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">JPG, JPEG, PNG, WEBP, GIF, and BMP are all supported. Essentially any image format your browser can display will work.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Can I extract text from images before converting?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Yes! Use our <Link to="/" className="text-primary hover:underline">Image to Text tool</Link> to extract text via OCR first. Then convert the images to PDF. Or use <Link to="/pdf-to-text" className="text-primary hover:underline">PDF to Text</Link> after creating the PDF.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Is it free and private?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">100% free — no signup, no limits, no watermarks. Everything runs locally in your browser. No images are uploaded to any server.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <RelatedLinks currentPath="/image-to-pdf" />
      </main>

      <AdSlot slot="tool_pages_bottom" className="my-6 flex justify-center container mx-auto px-4" />
      <Footer />
    </div>
  );
};

export default ImageToPdf;
