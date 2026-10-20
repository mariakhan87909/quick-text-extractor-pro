import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { absoluteUrl } from '@/lib/site';

const canonical = absoluteUrl('/terms');

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Terms &amp; Conditions | Advance ImageToText</title>
        <meta
          name="description"
          content="The terms for using Advance ImageToText: free browser-based OCR and file conversion tools. What you can expect, what stays your responsibility, and how the service may change."
        />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={canonical} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="Terms & Conditions | Advance ImageToText" />
        <meta
          property="og:description"
          content="Plain-language terms for our free browser-based OCR and file tools."
        />
        <meta property="og:url" content={canonical} />
        <meta property="og:site_name" content="Advance ImageToText" />

        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Terms & Conditions | Advance ImageToText" />
        <meta
          name="twitter:description"
          content="Plain-language terms for our free browser-based OCR and file tools."
        />

        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
              { '@type': 'ListItem', position: 2, name: 'Terms & Conditions', item: canonical },
            ],
          })}
        </script>
      </Helmet>
      <Header />

      <main className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Terms &amp; Conditions</h1>
          <p className="text-xl text-muted-foreground">
            Last updated: October 20, 2026. Short version: the tools are free, your files stay on your
            device, and you are responsible for checking the results before you rely on them.
          </p>
        </div>

        <div className="prose prose-lg max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. What this site offers</h2>
            <p className="text-muted-foreground mb-4">
              Advance ImageToText (advimagetotext.com) provides free online tools that run in your web
              browser: optical character recognition (OCR) that extracts text from images, an image
              translator, and a set of file converters for PDFs, Word documents, spreadsheets, images
              and codes. By using the site you accept these terms. If you do not agree with them, please
              do not use the tools.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Your files stay yours — and stay local</h2>
            <p className="text-muted-foreground mb-4">
              The converters and the OCR tool process files locally in your browser. The files you open
              with them are not uploaded to our servers, so we cannot see them, keep them, or claim any
              rights over them. You keep every right you already hold in your files and in the output the
              tools produce from them.
            </p>
            <p className="text-muted-foreground mb-4">
              Because processing is local, only convert documents you have the right to use. If a document
              belongs to someone else, it is your responsibility to make sure you are allowed to copy,
              convert or share it.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Accuracy: check important results yourself</h2>
            <p className="text-muted-foreground mb-4">
              OCR and file conversion are best-effort technologies. Recognition quality depends on the
              input: clear, well-lit images with standard fonts convert far better than blurry photos,
              unusual fonts or handwriting, and complex layouts may not survive conversion perfectly. We
              do not guarantee that any extraction or conversion is complete or error-free.
            </p>
            <p className="text-muted-foreground mb-4">
              Always review the output before using it for anything that matters — and do not rely on it
              as the sole basis for legal, medical, financial or safety decisions. Numbers, names and
              dates deserve a second look; a misread digit is easy to miss and expensive to ship.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Acceptable use</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Do not use the tools to infringe anyone&apos;s copyright, privacy or other rights.</li>
              <li>Do not use the tools to process content that is illegal in your jurisdiction.</li>
              <li>Do not attempt to disrupt the site, bypass its limits, or hammer it with automated traffic that degrades the service for others.</li>
              <li>Do not misrepresent converted output as an original document where that would deceive someone.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Accounts</h2>
            <p className="text-muted-foreground mb-4">
              Most tools work without an account. Optional accounts exist for extras such as conversion
              history. If you create one, keep your login details to yourself and tell us at the contact
              address below if you think someone else has used your account. We may suspend accounts
              that abuse the service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. The site itself</h2>
            <p className="text-muted-foreground mb-4">
              The site&apos;s design, text and branding belong to Advance ImageToText and its licensors.
              You may link to our pages freely. The free tools are provided &quot;as is&quot;: we work to
              keep them available and accurate, but we may add, change or retire features, and the
              service may occasionally be unavailable — for maintenance, hosting problems or reasons
              outside our control.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Liability</h2>
            <p className="text-muted-foreground mb-4">
              To the extent the law allows, we are not liable for losses that come from using the tools
              or their output — including losses caused by conversion errors you did not check. Nothing
              in these terms removes liability that cannot legally be removed.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">8. Changes to these terms</h2>
            <p className="text-muted-foreground mb-4">
              We may update these terms when the service changes. The version on this page is the one
              that applies, and the &quot;last updated&quot; date at the top will always show when it
              changed. Continuing to use the site after an update means you accept the new version.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">9. Contact</h2>
            <p className="text-muted-foreground mb-4">
              Questions about these terms? Email us at{' '}
              <a href="mailto:support@advimagetotext.com" className="text-primary hover:underline">
                support@advimagetotext.com
              </a>
              . For how we handle data, see our Privacy Policy.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Terms;
