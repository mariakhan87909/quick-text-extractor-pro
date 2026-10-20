import { SITE_URL } from "@/lib/site";
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';
import RelatedLinks from '@/components/RelatedLinks';
import PdfToWordConverter from '@/components/PdfToWordConverter';
import ToolsGrid from '@/components/ToolsGrid';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Zap, Shield, Layout, Download, Smartphone, GraduationCap, Building, Briefcase, Globe, Scale, BookOpen } from 'lucide-react';

const PdfToWord: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>PDF to Word Converter Online Free - Convert PDF to DOCX | Advance ImageToText</title>
        <meta name="description" content="Convert PDF to Word (DOCX) online for free. Preserve formatting, extract text perfectly. No signup, no watermarks. Converted securely — files are deleted right after conversion, never stored." />
        <link rel="canonical" href="https://www.advimagetotext.com/pdf-to-word" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="PDF to Word Converter - Convert PDF to DOCX Free" />
        <meta property="og:description" content="Convert any PDF to an editable Word document instantly. Free, no signup needed. Secure conversion — files deleted right after conversion." />
        <meta property="og:url" content="https://www.advimagetotext.com/pdf-to-word" />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta property="og:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="PDF to Word - Convert PDF to DOCX Online Free" />
        <meta name="twitter:description" content="Turn PDFs into editable Word docs in seconds. Free, private, no watermarks." />
        <meta name="twitter:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />

        <meta name="keywords" content="pdf to word, pdf to docx, convert pdf to word, pdf to word converter, free pdf to word, online pdf to docx, pdf converter, edit pdf as word" />
        <meta name="author" content="Advance ImageToText" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "PDF to Word Converter - Convert PDF to DOCX",
            "description": "Free online tool to convert PDF files to editable Word documents. No signup required.",
            "url": "https://www.advimagetotext.com/pdf-to-word",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
            "featureList": ["PDF to DOCX Conversion", "Text Extraction", "Format Preservation", "No Watermarks", "Secure Cloud Conversion", "100% Free", "Privacy First"]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.advimagetotext.com/" },
              { "@type": "ListItem", "position": 2, "name": "PDF to Word", "item": "https://www.advimagetotext.com/pdf-to-word" }
            ]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": "How to Convert PDF to Word Online for Free",
            "description": "Convert any PDF document to an editable Word file in 3 simple steps.",
            "totalTime": "PT30S",
            "tool": [{ "@type": "HowToTool", "name": "Web browser" }],
            "step": [
              { "@type": "HowToStep", "position": 1, "name": "Upload Your PDF", "text": "Drag and drop your PDF or click Browse to select. Files up to 50MB are supported.", "url": "https://www.advimagetotext.com/pdf-to-word" },
              { "@type": "HowToStep", "position": 2, "name": "Automatic Conversion", "text": "The tool extracts all text from your PDF and converts it into a properly formatted Word document.", "url": "https://www.advimagetotext.com/pdf-to-word" },
              { "@type": "HowToStep", "position": 3, "name": "Download Your DOCX", "text": "Download your editable Word document instantly. Edit, share, or print as needed.", "url": "https://www.advimagetotext.com/pdf-to-word" }
            ]
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "How do I convert a PDF to Word?", "acceptedAnswer": { "@type": "Answer", "text": "Upload your PDF to our converter. It extracts all text content and creates an editable Word (.docx) document that you can download instantly." } },
              { "@type": "Question", "name": "Is the conversion free?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, completely free with no limits. No signup, no watermarks, no ads. Your files are converted over an encrypted connection and deleted right after conversion." } },
              { "@type": "Question", "name": "Can I edit the converted Word file?", "acceptedAnswer": { "@type": "Answer", "text": "Absolutely. The output is a standard .docx file that opens in Microsoft Word, Google Docs, LibreOffice, or any word processor." } },
              { "@type": "Question", "name": "Is my PDF kept or stored anywhere?", "acceptedAnswer": { "@type": "Answer", "text": "Your PDF is sent over an encrypted connection to our conversion provider and deleted immediately after conversion — never stored or shared. If the cloud converter is unavailable, the tool converts entirely in your browser instead." } },
              { "@type": "Question", "name": "What about scanned PDFs?", "acceptedAnswer": { "@type": "Answer", "text": "This tool works best with text-based PDFs. For scanned documents (image-only PDFs), use our Image to Text OCR tool to extract text from the images first." } }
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
              <span className="text-primary">PDF to Word</span> — Convert PDF to DOCX
            </h1>
            <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-8 text-base px-[14px] font-medium">
              Turn any PDF into an editable Word document. Preserves text content and formatting — converted securely, files deleted right after conversion.
            </p>
          </div>
          <PdfToWordConverter />
          <AdSlot slot="tool_pages_below_input" className="mt-6 flex justify-center" />
        </section>

        {/* What is */}
        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                What is a PDF to Word Converter?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  A PDF to Word converter transforms locked PDF documents into <span className="text-primary">editable Word (.docx) files</span> — so you can modify, reformat, and reuse the content without retyping everything. It's the fastest way to unlock content trapped in non-editable PDFs.
                </p>
                <p>
                  PDFs are designed to look the same everywhere, but that means editing them is nearly impossible. Our converter extracts the text content and rebuilds it as a properly structured Word document that opens in Microsoft Word, Google Docs, or any word processor. Need to extract just the text? Try our <Link to="/pdf-to-text" className="text-primary hover:underline font-medium">PDF to Text converter</Link>. 🎯
                </p>
                <p>
                  Whether you need to update a contract, edit a report, or repurpose content from a brochure, this tool saves hours of manual retyping. You can also use our <Link to="/" className="text-primary hover:underline font-medium">Image to Text tool</Link> for scanned PDFs, or convert images to PDFs with our <Link to="/image-to-pdf" className="text-primary hover:underline font-medium">Image to PDF converter</Link>. ✨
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
                How to Convert PDF to Word
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Three steps — no signup, no software, no hassle
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">1</div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Upload Your PDF</h3>
                <p className="text-sm sm:text-base text-muted-foreground">Drag and drop your PDF file or click Browse. The tool accepts files up to 50MB with multi-page support.</p>
              </div>
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">2</div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Automatic Conversion</h3>
                <p className="text-sm sm:text-base text-muted-foreground">The tool extracts all text from every page and converts it into a properly formatted, editable Word document.</p>
              </div>
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">3</div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Download DOCX</h3>
                <p className="text-sm sm:text-base text-muted-foreground">Download your Word file and open it in any word processor. Edit, reformat, or share — it's your content now.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Who Benefits */}
        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Who Needs PDF to Word Conversion?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Anyone who needs to edit, update, or repurpose content from PDF documents
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Students & Academics</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Convert lecture notes, research papers, and study guides from PDF to Word for easy editing, annotation, and citation management.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Business Professionals</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Edit contracts, proposals, and reports. Update pricing, fix typos, or add new sections without recreating the entire document.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Scale className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Legal Professionals</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Convert legal documents, court filings, and case briefs to Word for redlining, commenting, and collaborative editing.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">HR & Admin Teams</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Update policy documents, employee handbooks, and job descriptions. Keep your templates current without starting from scratch.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Writers & Editors</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Convert published PDFs back to Word for revisions, republishing in different formats, or extracting content for new projects.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Freelancers & Remote Workers</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Quickly edit client-shared PDF documents, fill in forms, and return polished Word files — no expensive software needed.</p>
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
                Why Use Our PDF to Word Converter?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Fast, free, and secure — no strings attached
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Clean Text Extraction</h3>
                  <p className="text-sm text-muted-foreground">Accurately extracts text from every page of your PDF and rebuilds it as a clean, structured Word document.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Private & Secure</h3>
                  <p className="text-sm text-muted-foreground">Files travel over an encrypted connection and are deleted immediately after conversion — never stored. An on-device converter takes over automatically if the cloud is unavailable.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Instant Conversion</h3>
                  <p className="text-sm text-muted-foreground">Multi-page PDFs are converted in seconds. No waiting, no queue, no processing delays.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Layout className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Standard DOCX Output</h3>
                  <p className="text-sm text-muted-foreground">Creates standard .docx files compatible with Microsoft Word, Google Docs, LibreOffice, and all major word processors.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Download className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">No Watermarks</h3>
                  <p className="text-sm text-muted-foreground">Your converted Word file is clean — no watermarks, no branding, no hidden footers. It's your document.</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                    <Smartphone className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Works Everywhere</h3>
                  <p className="text-sm text-muted-foreground">Desktop, tablet, or phone — convert PDFs on any device with a browser. No app downloads required.</p>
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
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">How do I convert a PDF to Word?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Upload your PDF to the tool above. It automatically extracts all text content and creates an editable Word (.docx) file that you can download instantly.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Can I edit the converted Word document?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">Yes! The output is a standard .docx file that opens in Microsoft Word, Google Docs, LibreOffice, or any word processor. You can edit, reformat, and save as you normally would.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Is my PDF kept or stored anywhere?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">No. Your file is converted over an encrypted connection and deleted immediately after conversion — never stored, logged, or shared. If the cloud converter is ever unavailable, conversion happens entirely in your browser, so the tool keeps working either way.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">What about scanned PDFs?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">This tool works best with text-based PDFs. For scanned documents (image-only PDFs), use our <Link to="/" className="text-primary hover:underline">Image to Text OCR tool</Link> to extract text first, then copy it into a Word document.</p>
                </div>
                <div className="border border-border rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">What's the difference between PDF to Word and PDF to Text?</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">PDF to Word creates an editable .docx file with formatting. <Link to="/pdf-to-text" className="text-primary hover:underline">PDF to Text</Link> extracts raw plain text. Use PDF to Word when you need to edit and reformat; use PDF to Text when you just need the content.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <RelatedLinks currentPath="/pdf-to-word" />
      </main>

      <AdSlot slot="tool_pages_bottom" className="my-6 flex justify-center container mx-auto px-4" />
      <Footer />
    </div>
  );
};

export default PdfToWord;
