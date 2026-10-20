import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import { ShieldCheck, Layers, MousePointerClick, Scale } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_URL, absoluteUrl } from '@/lib/site';

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>About Us — How Our Browser-Based OCR Works | Advance ImageToText</title>
        <meta
          name="description"
          content="Advance ImageToText is a free OCR and file-conversion site that runs entirely in your browser — your files never leave your device. How the multi-pass OCR works, what it is good at, and where its limits are."
        />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="About Advance ImageToText — OCR that never uploads your files" />
        <meta
          property="og:description"
          content="Free image-to-text and converter tools that process everything locally in your browser. How the multi-pass OCR works and what its limits are."
        />
        <meta property="og:url" content={`${SITE_URL}/about`} />
        <meta property="og:site_name" content="Advance ImageToText" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="About Advance ImageToText" />
        <meta
          name="twitter:description"
          content="Browser-based OCR and converters: your files stay on your device. Here's how it works."
        />

        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={absoluteUrl('/about')} />

        {/* Structured Data - Organization */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Advance ImageToText',
            description:
              'Free browser-based OCR and file conversion tools. All conversion runs locally on the visitor\'s device — files are never uploaded.',
            url: SITE_URL,
            email: 'support@advimagetotext.com',
            logo: `${SITE_URL}/lovable-uploads/b88190c0-8ec7-49db-b343-741f331944d5.png`,
          })}
        </script>

        {/* Breadcrumb */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/about` },
            ],
          })}
        </script>

        {/* FAQ — answers kept strictly to what the site actually does */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'What is Advance ImageToText?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'A free website for extracting text from images (OCR) and converting files — PDF, Word, Excel and images — where every conversion runs inside your own browser instead of on a server.',
                },
              },
              {
                '@type': 'Question',
                name: 'Are my files uploaded anywhere?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'No. The OCR engine and the converters run locally in the browser using WebAssembly and JavaScript. The files you open with the tools never leave your device.',
                },
              },
              {
                '@type': 'Question',
                name: 'How accurate is the OCR?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'On clear, well-lit images with ordinary fonts it is highly accurate, because several OCR passes read the image and vote word-by-word on the result. Blurry photos, decorative fonts and handwriting will contain errors — always proofread anything important.',
                },
              },
              {
                '@type': 'Question',
                name: 'Is Advance ImageToText free?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. The tools are free and most need no account. Optional accounts exist for extras such as conversion history.',
                },
              },
            ],
          })}
        </script>
      </Helmet>
      <Header />

      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">About Advance ImageToText</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            A free OCR and file-conversion site with one unusual design decision: everything runs in your
            browser, so your files never leave your device.
          </p>
        </div>

        {/* Why the site exists */}
        <div className="mb-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">Why we built it this way</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              Most &quot;free&quot; converter sites work the same way: you upload a document to a server
              you know nothing about, wait, and download the result. For a screenshot of a meme that is
              fine. For an invoice, a payslip, an ID card or a page from a contract, it is a privacy
              trade most people make without ever being asked.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Modern browsers are powerful enough to do this work themselves. So Advance ImageToText
              does the reading and converting on your own device, using the Tesseract OCR engine and
              pdf.js compiled to WebAssembly. Your image is opened by the page, read by your computer,
              and gone when you close the tab. We could not look at your files even if we wanted to —
              by design, they never reach us.
            </p>
          </div>
        </div>

        {/* Principles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Private by design</h3>
              <p className="text-muted-foreground">
                No upload step exists, so there is nothing to leak, sell or breach. Privacy here is a
                technical property, not a promise.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Layers className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Accuracy by redundancy</h3>
              <p className="text-muted-foreground">
                Instead of one read, the engine prepares your image several ways and runs multiple OCR
                passes, then votes word-by-word on the result.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <MousePointerClick className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Nothing to install</h3>
              <p className="text-muted-foreground">
                No downloads, no sign-up wall for the tools themselves. Open the page, drop a file,
                copy the result.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Scale className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Honest limits</h3>
              <p className="text-muted-foreground">
                OCR is not magic. We say plainly where it struggles instead of promising 100%
                accuracy nobody can deliver.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How the OCR works */}
        <div className="bg-muted/30 rounded-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">How the text extraction actually works</h2>
          <div className="max-w-4xl mx-auto">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              A single OCR read makes single-read mistakes: a chart squiggle becomes the letters
              &quot;Wm&quot;, a 0 becomes an O. Our engine reads every image up to twelve times. The
              picture is first prepared in several versions — contrast-normalised, converted to pure
              black-and-white in two different ways, and extra-sharpened — and each version is read
              with different page-layout settings.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              The passes then vote. Every word is matched by its position on the page, and the reading
              most passes agree on wins. Words that only one pass &quot;saw&quot; — usually decorations,
              logos or chart lines being misread as letters — are discarded rather than printed. Number
              rows such as prices get one extra, numbers-only re-read, because that is where 0/O and
              1/l confusions actually cost people money. The output is the literal text the engine
              read: nothing is spell-corrected or rewritten, because quietly &quot;fixing&quot; a
              document is how a 49 becomes a 94.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              The same local-first approach powers the other tools. PDF to Word rebuilds a real Word
              document on your device — fonts, bold and italic runs, clickable links, tables and the
              pictures embedded in the PDF — instead of asking a server to do it.
            </p>
          </div>
        </div>

        {/* Limits + contact */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Where it struggles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <div>
              <h3 className="text-xl font-semibold mb-4">Handwriting and decorative fonts</h3>
              <p className="text-muted-foreground leading-relaxed">
                There is a handwriting mode, and it copes with neat, separated letters. Joined-up
                cursive, novelty display fonts and text photographed at an angle will produce errors —
                proofread those results carefully.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">Very poor images</h3>
              <p className="text-muted-foreground leading-relaxed">
                Heavy blur, glare, deep shadow and tiny text defeat every OCR engine, ours included.
                A straighter, better-lit photo almost always beats any software trick.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">Complex PDF layouts</h3>
              <p className="text-muted-foreground leading-relaxed">
                Multi-column magazines, forms and heavy design work convert imperfectly: text order and
                spacing may shift even when every word is right. For anything legally binding, compare
                against the original.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">Talk to us</h3>
              <p className="text-muted-foreground leading-relaxed">
                Advance ImageToText is an independent web project. Bug reports, wrong extractions and
                feature requests genuinely shape what gets fixed next — write to{' '}
                <a href="mailto:support@advimagetotext.com" className="text-primary hover:underline">
                  support@advimagetotext.com
                </a>
                .
              </p>
            </div>
          </div>
        </div>
        <RelatedLinks currentPath="/about" />
      </main>

      <Footer />
    </div>
  );
};

export default About;
