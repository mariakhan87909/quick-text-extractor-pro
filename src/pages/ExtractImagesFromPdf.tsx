import { SITE_URL } from "@/lib/site";
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';
import RelatedLinks from '@/components/RelatedLinks';
import PdfImageExtractor from '@/components/PdfImageExtractor';
import ToolsGrid from '@/components/ToolsGrid';
import { Card, CardContent } from '@/components/ui/card';
import { ImageIcon, Zap, Shield, Layers, Download, Smartphone, GraduationCap, Building, Palette, Globe, Newspaper, FileText } from 'lucide-react';

const ExtractImagesFromPdf: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>PDF to Image Converter Online Free - Extract Images from PDF | Advance ImageToText</title>
        <meta name="description" content="Convert PDF to images online for free. Extract all embedded photos, graphics, logos and illustrations from any PDF file at original quality. No signup, no watermarks, 100% private." />
        <link rel="canonical" href="https://www.advimagetotext.com/pdf-to-image" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="PDF to Image Converter - Extract Images from PDF Free" />
        <meta property="og:description" content="Extract every embedded image from your PDF files at original resolution. Free, private, browser-based. No signup needed." />
        <meta property="og:url" content="https://www.advimagetotext.com/pdf-to-image" />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta property="og:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="PDF to Image - Extract Images from PDF Online Free" />
        <meta name="twitter:description" content="Pull embedded photos, charts, logos from PDFs instantly. Free, private, no watermarks." />
        <meta name="twitter:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />

        <meta name="keywords" content="pdf to image, extract images from pdf, pdf image extractor, get images from pdf, download images from pdf, pull images from pdf, save images from pdf, free pdf image converter, online pdf to image" />
        <meta name="author" content="Advance ImageToText" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "PDF to Image - Extract Images from PDF",
            "description": "Free online tool to extract embedded images from PDF files at original quality. No signup required.",
            "url": "https://www.advimagetotext.com/pdf-to-image",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
            "featureList": ["Extract Embedded Images", "Original Quality", "Multi-page Support", "ZIP Download", "No Watermarks", "Browser-Based", "100% Free"]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.advimagetotext.com/" },
              { "@type": "ListItem", "position": 2, "name": "PDF to Image", "item": "https://www.advimagetotext.com/pdf-to-image" }
            ]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": "How to Extract Images from a PDF Online for Free",
            "description": "Pull out every embedded photo, graphic, and illustration from any PDF in 3 easy steps.",
            "totalTime": "PT30S",
            "tool": [{ "@type": "HowToTool", "name": "Web browser" }],
            "step": [
              { "@type": "HowToStep", "position": 1, "name": "Upload Your PDF", "text": "Drag and drop your PDF into the upload area or click to browse. PDFs up to 50MB are supported.", "url": "https://www.advimagetotext.com/pdf-to-image" },
              { "@type": "HowToStep", "position": 2, "name": "Images Are Detected & Extracted", "text": "The tool scans every page and identifies all embedded images — photos, logos, charts, illustrations, and graphics.", "url": "https://www.advimagetotext.com/pdf-to-image" },
              { "@type": "HowToStep", "position": 3, "name": "Download Your Images", "text": "Preview each extracted image. Download them individually or all at once as a ZIP file.", "url": "https://www.advimagetotext.com/pdf-to-image" }
            ]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "How do I extract images from a PDF?", "acceptedAnswer": { "@type": "Answer", "text": "Upload your PDF to our tool. It automatically scans every page and pulls out all embedded images — photos, charts, logos, and graphics. You can download each image individually or all at once as a ZIP." } },
              { "@type": "Question", "name": "What's the difference between PDF to Image and PDF to Text?", "acceptedAnswer": { "@type": "Answer", "text": "PDF to Image extracts the embedded photos, graphics, and illustrations from a PDF at original quality. PDF to Text extracts the readable text content. Use both together for complete document processing." } },
              { "@type": "Question", "name": "Does this tool preserve original image quality?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Images are extracted at their original resolution and quality as embedded in the PDF. No downscaling or re-compression is applied." } },
              { "@type": "Question", "name": "Is it free and private?", "acceptedAnswer": { "@type": "Answer", "text": "Completely free with no signup, no limits, and no watermarks. Your PDF is processed entirely in your browser — no files are uploaded to any server." } },
              { "@type": "Question", "name": "Can I download all images at once?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Use the Download button to get all extracted images bundled in a single ZIP file for convenience." } }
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
              <span className="text-primary">PDF to Image</span> — Extract Images from PDF
            </h1>
            <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-8 text-base px-[14px] font-medium">
              Pull out every embedded photo, graphic, and illustration from your PDF files. Original quality, ZIP download, 100% browser-based.
            </p>
          </div>
          <PdfImageExtractor />
          <AdSlot slot="tool_pages_below_input" className="mt-6 flex justify-center" />
        </section>

        {/* What is */}
        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                What is a PDF Image Extractor?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  A PDF Image Extractor is a tool that digs into your PDF files and <span className="text-primary">pulls out every embedded image</span> — photographs, charts, logos, illustrations, and graphics — as separate, downloadable files. Unlike converting pages to images, this tool finds the actual image objects stored inside the PDF structure.
                </p>
                <p>
                  PDFs often contain high-resolution images that are locked inside the document format. Copying them manually results in blurry screenshots. Our extractor retrieves the original image data at its native resolution, giving you the exact same quality the PDF creator used. If you need the text content instead, try our <Link to="/pdf-to-text" className="text-primary hover:underline font-medium">PDF to Text converter</Link>. 🎯
                </p>
                <p>
                  Whether you need product photos from a catalog, charts from a report, or logos from a brand guide, this tool saves you from the screenshot-and-crop approach that degrades image quality. You can also use our <Link to="/" className="text-primary hover:underline font-medium">Image to Text tool</Link> to extract text from the images you download. Every extracted image comes out clean, at full resolution, ready to use. ✨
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
                How to Extract Images from PDF
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Three steps — no signup, no downloads, no hassle
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Upload Your PDF</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Drag and drop your PDF file or click to browse. The tool accepts files up to 50MB with no page limit.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Images Are Detected</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  The tool scans every page and identifies all embedded images — photos, logos, charts, and graphics. Tiny artifacts and icons are automatically filtered out.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Download Images</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Preview each image with dimensions and format info. Download individually or grab everything at once with "Download All."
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
                Who Needs to Extract Images from PDFs?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Anyone who works with image-heavy documents will find this tool indispensable
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Palette className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Designers & Creatives</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Extract high-res product images from catalogs, pull logos from brand guidelines, or recover illustrations from design documents — all at original quality.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Newspaper className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Content Creators</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Grab charts, infographics, and photos from research reports and whitepapers. Use them in blog posts, social media, or presentations without quality loss.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Students & Researchers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Pull diagrams, graphs, and figures from academic papers for your own research presentations, thesis documents, or study materials.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Marketing Teams</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Recover campaign images from PDF presentations, extract product shots from vendor catalogs, or pull visuals from competitor brochures for analysis.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Web Developers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Extract assets from PDF design mockups when source files aren't available. Get icons, backgrounds, and UI elements at their original resolution.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Archivists & Librarians</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Separate photographs and illustrations from digitized documents for cataloging, preservation, or creating searchable image databases.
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
                Why Use Our PDF Image Extractor?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Original quality, zero uploads, instant results
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <ImageIcon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Original Quality</h3>
                  <p className="text-sm text-muted-foreground">
                    Images are extracted at their native resolution — the exact same quality embedded in the PDF. No re-compression or downscaling.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Completely Private</h3>
                  <p className="text-sm text-muted-foreground">
                    Everything runs in your browser. Your PDF never touches a server. Close the tab and the data is gone.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Fast Extraction</h3>
                  <p className="text-sm text-muted-foreground">
                    Even large multi-page PDFs are processed quickly. The tool efficiently scans and extracts without unnecessary delays.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Smart Filtering</h3>
                  <p className="text-sm text-muted-foreground">
                    Tiny artifacts, decorative dots, and icon-sized images are automatically filtered out. You only get meaningful images.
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
                    Every image you download is exactly as it was in the PDF. No watermarks, no branding, no strings attached.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Smartphone className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Any Device</h3>
                  <p className="text-sm text-muted-foreground">
                    Works on desktop, tablet, and phone browsers. No software to install, no plugins required.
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
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">How do I extract images from a PDF?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Upload your PDF to the tool above. It automatically scans every page and identifies all embedded images. You'll see a preview of each image with its dimensions and format. Download them individually or all at once as a ZIP.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">What's the difference between PDF to Image and PDF to Text?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">PDF to Image extracts the embedded photos, graphics, and illustrations at their original resolution. <Link to="/pdf-to-text" className="text-primary hover:underline">PDF to Text</Link> extracts the readable text content from your PDF. Use both tools together for complete document processing.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Does it preserve the original image quality?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Yes. Images are extracted directly from the PDF's internal data at their native resolution and quality. There is no re-compression or downscaling applied during extraction.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">What if my PDF has no images?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">If the PDF contains only text (no embedded images), the tool will let you know. For text extraction, use our <Link to="/pdf-to-text" className="text-primary hover:underline">PDF to Text converter</Link>. For extracting text from images, try our <Link to="/" className="text-primary hover:underline">Image to Text tool</Link>.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Can I download all images at once?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Yes! Use the Download button to get all extracted images bundled in a single ZIP file. You can also click on individual images to preview or download them separately.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <RelatedLinks currentPath="/pdf-to-image" />
      </main>

      <AdSlot slot="tool_pages_bottom" className="my-6 flex justify-center container mx-auto px-4" />
      <Footer />
    </div>
  );
};

export default ExtractImagesFromPdf;
