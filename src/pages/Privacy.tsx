
import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Privacy Policy - Data Protection & Security | ImageToText Pro</title>
        <meta name="description" content="ImageToText Pro privacy policy. All image processing happens locally in your browser. Your images are never uploaded or stored. Complete privacy and security guaranteed." />
        <link rel="canonical" href="https://www.advimagetotext.com/privacy" />
        <link rel="alternate" hrefLang="en" href="https://www.advimagetotext.com/privacy" />
        <link rel="alternate" hrefLang="es" href="https://www.advimagetotext.com/es" />
        <link rel="alternate" hrefLang="fr" href="https://www.advimagetotext.com/fr" />
        <link rel="alternate" hrefLang="ru" href="https://www.advimagetotext.com/ru" />
        <link rel="alternate" hrefLang="pt" href="https://www.advimagetotext.com/pt" />
        <link rel="alternate" hrefLang="x-default" href="https://www.advimagetotext.com/privacy" />
        <meta name="robots" content="index, follow" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Privacy Policy - ImageToText Pro" />
        <meta property="og:description" content="Learn how we protect your privacy. All processing is local - your images never leave your device." />
        <meta property="og:url" content={`${window.location.origin}/privacy`} />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Privacy Policy - ImageToText Pro" />
        <meta name="twitter:description" content="Local processing ensures your images never leave your device." />
      </Helmet>
      <Header />
      
      <main className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Privacy Policy
          </h1>
          <p className="text-xl text-muted-foreground">
            Your privacy is important to us. Learn how we protect your data.
          </p>
        </div>

        <div className="prose prose-lg max-w-none">
          <div className="bg-card p-6 rounded-lg mb-8">
            <h2 className="text-2xl font-semibold mb-4">Privacy at a Glance</h2>
            <p className="text-muted-foreground">
              <strong>ImageToText Pro processes all images locally in your browser. 
              Your images are never uploaded to our servers or stored anywhere. 
              This ensures complete privacy and security for your documents.</strong>
            </p>
          </div>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Information We Collect</h2>
            <h3 className="text-xl font-medium mb-3">Information You Don't Provide</h3>
            <p className="text-muted-foreground mb-4">
              We want to be clear: <strong>we do not collect, store, or have access to the images you process.</strong> 
              All OCR processing happens entirely in your browser using client-side technology.
            </p>
            
            <h3 className="text-xl font-medium mb-3">Automatically Collected Information</h3>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Basic analytics data (page views, session duration) via privacy-focused analytics</li>
              <li>Technical information (browser type, device type) for optimization purposes</li>
              <li>Error logs to improve service reliability (no personal data included)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">How We Use Information</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>To provide and maintain our OCR service</li>
              <li>To understand how users interact with our tool for improvements</li>
              <li>To detect and prevent technical issues</li>
              <li>To ensure the security and integrity of our service</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Data Storage and Processing</h2>
            <h3 className="text-xl font-medium mb-3">Your Images</h3>
            <p className="text-muted-foreground mb-4">
              Your images are processed entirely within your browser using WebAssembly and JavaScript. 
              They are never transmitted to our servers, third-party services, or stored anywhere 
              outside of your device's temporary memory during processing.
            </p>
            
            <h3 className="text-xl font-medium mb-3">Extracted Text</h3>
            <p className="text-muted-foreground mb-4">
              The text extracted from your images remains in your browser's memory only. 
              We do not access, store, or transmit this text data.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Third-Party Services</h2>
            <p className="text-muted-foreground mb-4">
              We use minimal third-party services to provide our functionality:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong>Analytics:</strong> Privacy-focused analytics to understand usage patterns</li>
              <li><strong>CDN:</strong> Content delivery network for faster loading times</li>
              <li><strong>Hosting:</strong> Secure hosting infrastructure</li>
            </ul>
            <p className="text-muted-foreground">
              None of these services have access to your images or extracted text data.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Your Rights</h2>
            <p className="text-muted-foreground mb-4">
              Since we don't store your personal data or images, there's no personal information 
              to access, modify, or delete. However, you have the right to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Use our service anonymously</li>
              <li>Clear your browser data at any time</li>
              <li>Contact us with privacy-related questions</li>
              <li>Request information about our data practices</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Security Measures</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>All connections to our service are encrypted using HTTPS</li>
              <li>Client-side processing ensures your data never leaves your device</li>
              <li>Regular security audits of our infrastructure</li>
              <li>No storage of user-generated content</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Cookies and Local Storage</h2>
            <p className="text-muted-foreground mb-4">
              We use minimal cookies and local storage for:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Remembering your preferences (optional)</li>
              <li>Basic analytics (anonymous)</li>
              <li>Ensuring proper functionality</li>
            </ul>
            <p className="text-muted-foreground">
              You can disable cookies in your browser settings without affecting the core OCR functionality.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Changes to This Policy</h2>
            <p className="text-muted-foreground">
              We may update this privacy policy from time to time. Any changes will be posted on this page 
              with an updated revision date. We encourage you to review this policy periodically.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <p className="text-muted-foreground mb-4">
              If you have any questions about this privacy policy or our data practices, please contact us:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li><strong>Email:</strong> privacy@imagetextpro.com</li>
              <li><strong>Address:</strong> 123 Privacy Street, Secure City, SC 12345</li>
            </ul>
          </section>

          <div className="bg-muted/50 p-6 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Last updated:</strong> June 13, 2024<br />
              <strong>Effective date:</strong> June 13, 2024
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Privacy;
