import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';
import RelatedLinks from '@/components/RelatedLinks';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';
import PremiumBanner from '@/components/PremiumBanner';
import BulkPaywallGate from '@/components/BulkPaywallGate';
import { Card, CardContent } from '@/components/ui/card';
import { Images, Zap, Shield, Download, Layers, Timer, GraduationCap, Building, Scale, Globe } from 'lucide-react';

const URL = 'https://www.advimagetotext.com/bulk-image-to-text';

const BulkImageToText: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Bulk Image to Text Converter — Extract Text from 50 Images at Once</title>
        <meta name="description" content="Convert images to text in bulk. Upload up to 50 JPG, PNG, WEBP or HEIC files at once and get accurate AI OCR results, then download everything as a ZIP. Free, no login." />
        <link rel="canonical" href={URL} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="Bulk Image to Text Converter — 50 Images at Once" />
        <meta property="og:description" content="Batch OCR for up to 50 images at a time. Accurate text extraction, per-file results and one-click ZIP download. Free and private." />
        <meta property="og:url" content={URL} />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta property="og:locale" content="en_US" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Bulk Image to Text Converter" />
        <meta name="twitter:description" content="Batch OCR up to 50 images at once and download all text as a ZIP." />

        <meta name="keywords" content="bulk image to text, batch image to text, bulk ocr, batch ocr online, multiple images to text, convert many images to text, mass image text extraction, bulk jpg to text, batch png to text" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'Bulk Image to Text Converter',
            description: 'Batch OCR tool that extracts text from up to 50 images at once and exports the results as separate files in a ZIP.',
            url: URL,
            applicationCategory: 'UtilityApplication',
            operatingSystem: 'Web Browser',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            featureList: ['Batch upload up to 50 images', 'AI-powered OCR', 'Per-image results', 'ZIP download', 'Handwriting support', 'No signup required'],
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.advimagetotext.com/' },
              { '@type': 'ListItem', position: 2, name: 'Bulk Image to Text', item: URL },
            ],
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'HowTo',
            name: 'How to Convert Multiple Images to Text at Once',
            totalTime: 'PT1M',
            step: [
              { '@type': 'HowToStep', position: 1, name: 'Select all your images', text: 'Drag and drop up to 50 JPG, PNG, WEBP or HEIC files into the upload box, or select an entire folder from your device.', url: URL },
              { '@type': 'HowToStep', position: 2, name: 'Run batch extraction', text: 'Press Convert. Each image is processed by the AI OCR engine and the text appears under its own preview card.', url: URL },
              { '@type': 'HowToStep', position: 3, name: 'Download all results', text: 'Copy any single result, or use Download All to get a ZIP containing one text file per image.', url: URL },
            ],
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              { '@type': 'Question', name: 'How many images can I convert at once?', acceptedAnswer: { '@type': 'Answer', text: 'You can upload and process up to 50 images in a single batch. Each image is handled independently, so one difficult scan never blocks the rest of the queue.' } },
              { '@type': 'Question', name: 'Do I get one file per image or one combined file?', acceptedAnswer: { '@type': 'Answer', text: 'Both. Every image gets its own result card that you can copy or download individually, and Download All packages a separate text file per image inside a single ZIP archive.' } },
              { '@type': 'Question', name: 'Is bulk OCR less accurate than single-image OCR?', acceptedAnswer: { '@type': 'Answer', text: 'No. Batch mode uses the same AI OCR engine and the same accuracy settings as the single-image converter, including handwriting recognition and layout preservation.' } },
              { '@type': 'Question', name: 'Which image formats are supported?', acceptedAnswer: { '@type': 'Answer', text: 'JPG, JPEG, PNG, WEBP, BMP, GIF and HEIC images from phones, scanners and screenshots are all supported in bulk mode.' } },
              { '@type': 'Question', name: 'Is the bulk converter free?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Bulk image to text conversion is free, with no account, no watermark and no per-file charge.' } },
            ],
          })}
        </script>
      </Helmet>

      <Header />

      <main>
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">
              <span className="text-primary">Bulk Image to Text</span> Converter
            </h1>
            <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-8 text-base px-[14px] font-medium">
              Upload up to 50 images at once and extract every line of text with AI OCR. Review each result separately, then download the whole batch as a ZIP.
            </p>
          </div>
          <PremiumBanner className="max-w-4xl mx-auto mb-6" />
          <BulkPaywallGate>
            <ImageToTextExtractor />
          </BulkPaywallGate>
          <AdSlot slot="tool_pages_below_input" className="mt-6 flex justify-center" />
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                What is bulk image to text conversion?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  Bulk image to text means running OCR on a whole folder of pictures in one go instead of opening them one by one.
                  You drop in the entire set — scanned pages, phone photos, screenshots, receipts — and the tool returns clean,
                  editable text for each file while keeping the results separate so nothing gets mixed up.
                </p>
                <p>
                  That distinction matters. Plenty of batch tools glue everything into one long document, which is useless when the
                  images are unrelated invoices or different chapters of a book. Here, every image keeps its own result card, its own
                  copy button, and its own file inside the ZIP export.
                </p>
                <p>
                  Under the hood it is the same engine as our{' '}
                  <Link to="/" className="text-violet-600 no-underline">image to text converter</Link>, so accuracy does not drop
                  when the queue grows. Handwriting, tables, multi-column layouts and non-English scripts are handled per image.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                How to convert multiple images to text
              </h2>
            </div>
            <div className="grid gap-4 sm:gap-6 md:grid-cols-3 max-w-5xl mx-auto">
              {[
                { icon: Images, title: '1. Add your images', text: 'Drag in up to 50 files at once, paste from the clipboard, or pick a whole folder. JPG, PNG, WEBP, BMP, GIF and HEIC all work.' },
                { icon: Zap, title: '2. Run the batch', text: 'Hit Convert. Images are queued and processed one after another, so a large, dense scan never stalls the simpler ones behind it.' },
                { icon: Download, title: '3. Export everything', text: 'Copy any result on its own, or use Download All to get a ZIP with one separate text file per image, named after the source.' },
              ].map((s) => (
                <Card key={s.title}>
                  <CardContent className="p-4 sm:p-6 text-center">
                    <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                      <s.icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold mb-2">{s.title}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{s.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Why use batch OCR instead of one image at a time
              </h2>
            </div>
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              {[
                { icon: Timer, title: 'Minutes instead of hours', text: 'Fifty images handled one by one is fifty upload-wait-copy cycles. One batch replaces the whole routine with a single pass.' },
                { icon: Layers, title: 'Results stay separated', text: 'Each image maps to its own text block and its own file in the ZIP, so you never have to untangle merged pages afterwards.' },
                { icon: Shield, title: 'Private by default', text: 'Files are processed for extraction only. Nothing is stored on our servers after your results are returned, and no account is required.' },
                { icon: Globe, title: 'Any language, any script', text: 'The OCR model reads Latin, Arabic, Cyrillic, Chinese, Japanese and more, and you can translate the output right after extraction.' },
                { icon: Zap, title: 'Speed vs accuracy control', text: 'The speed slider lets you favour fast throughput for clean scans, or maximum precision for faint handwriting and dense tables.' },
                { icon: Download, title: 'ZIP or per-file export', text: 'Download every result as a ZIP archive, or grab just the ones you need as TXT or DOCX.' },
              ].map((f) => (
                <Card key={f.title}>
                  <CardContent className="p-4 sm:p-6 text-center">
                    <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                      <f.icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{f.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <AdSlot slot="tool_pages_mid" className="my-6 flex justify-center container mx-auto px-4" />

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-6 text-center">
                Who relies on bulk image OCR
              </h2>
              <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
                {[
                  { icon: GraduationCap, title: 'Students & researchers', text: 'Photograph a stack of library pages or lecture slides, then convert the whole set into searchable notes in one batch.' },
                  { icon: Building, title: 'Admin & finance teams', text: 'Turn folders of scanned invoices, delivery notes and receipts into text you can paste into a spreadsheet or accounting system.' },
                  { icon: Scale, title: 'Legal & compliance', text: 'Digitise case files and archived correspondence so the content becomes searchable instead of locked inside image scans.' },
                  { icon: Images, title: 'Content & SEO teams', text: 'Pull copy out of screenshots, banners and design mockups without retyping, then reuse it across pages and campaigns.' },
                ].map((u) => (
                  <Card key={u.title}>
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex items-start gap-3">
                        <u.icon className="h-6 w-6 text-primary shrink-0 mt-1" />
                        <div>
                          <h3 className="text-base sm:text-lg font-semibold mb-1">{u.title}</h3>
                          <p className="text-sm sm:text-base text-muted-foreground">{u.text}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-6 sm:mb-10 text-center">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4 sm:space-y-6">
                {[
                  { q: 'How many images can I convert at once?', a: 'Up to 50 images per batch. Each file is processed independently, so a difficult scan never blocks the rest of the queue, and you can start a new batch straight after.' },
                  { q: 'Do I get one file per image or one combined file?', a: 'Both options exist. Every image has its own result card with copy and download buttons, and Download All produces a ZIP that contains a separate text file per image.' },
                  { q: 'Is bulk OCR less accurate than converting one image?', a: 'No. Batch mode uses the same AI OCR engine, the same handwriting support and the same layout preservation as the single-image tool. Accuracy does not degrade with queue length.' },
                  { q: 'Which formats can I upload?', a: 'JPG, JPEG, PNG, WEBP, BMP, GIF and HEIC. If your source is a PDF instead, use the PDF to Text tool, which splits pages automatically before running OCR.' },
                  { q: 'Are my images stored anywhere?', a: 'No. Images are used only to produce your text and are not retained after processing. There is no signup, so nothing is tied to an account either.' },
                  { q: 'Does it work on mobile?', a: 'Yes. You can select multiple photos straight from your phone gallery and run the same batch extraction, then share or download the ZIP.' },
                ].map((f) => (
                  <div key={f.q} className="border border-border rounded-lg p-4 sm:p-6">
                    <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">{f.q}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <RelatedLinks currentPath="/bulk-image-to-text" />
      </main>

      <AdSlot slot="tool_pages_bottom" className="my-6 flex justify-center container mx-auto px-4" />
      <Footer />
    </div>
  );
};

export default BulkImageToText;
