
import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import { Target, Users, Award, Lightbulb } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>About Us - AI OCR Technology & Mission | Advance ImageToText</title>
        <meta name="description" content="Learn about Advance ImageToText's mission to make OCR technology accessible to everyone. AI-powered text extraction with privacy-first local browser processing. Free, no signup." />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="About ImageToText Pro - Our Story & Mission" />
        <meta property="og:description" content="Learn about our mission to make OCR technology accessible with AI-powered text extraction and privacy-first approach." />
        <meta property="og:url" content={`${window.location.origin}/about`} />
        <meta property="og:site_name" content="ImageToText Pro" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="About ImageToText Pro" />
        <meta name="twitter:description" content="Our mission to make OCR technology accessible with AI-powered text extraction." />
        
        {/* Additional SEO */}
        <meta name="keywords" content="about ImageToText Pro, OCR technology, AI text extraction, company mission, our story" />
        <meta name="robots" content="index, follow" />
        
        {/* Structured Data - Organization */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "Advance ImageToText",
            "description": "Advanced AI-powered OCR technology provider offering free image to text conversion with local browser processing for complete privacy",
            "url": "https://www.advimagetotext.com",
            "foundingDate": "2024",
            "sameAs": []
          })}
        </script>
        
        {/* Breadcrumb */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.advimagetotext.com/" },
              { "@type": "ListItem", "position": 2, "name": "About", "item": "https://www.advimagetotext.com/about" }
            ]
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
                "name": "Who created Advance ImageToText?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Advance ImageToText was created by a team of AI researchers, software engineers, and UX designers with the mission to make OCR technology accessible, free, and privacy-focused for everyone."
                }
              },
              {
                "@type": "Question",
                "name": "Is Advance ImageToText free to use?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes, Advance ImageToText is completely free to use with no signup required, no usage limits, and no subscription fees. All features including multi-language OCR and batch processing are available at no cost."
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
            About ImageToText Pro
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            We're passionate about making text extraction from images simple, fast, and accessible to everyone
          </p>
        </div>

        {/* Mission Section */}
        <div className="mb-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">Our Mission</h2>
            <p className="text-lg text-muted-foreground text-center leading-relaxed">
              At ImageToText Pro, we believe that accessing information shouldn't be limited by format. 
              Our mission is to break down barriers between visual and textual content by providing 
              the most advanced, accurate, and user-friendly OCR technology available. We're committed 
              to empowering individuals, businesses, and organizations to extract valuable text data 
              from images with unprecedented ease and precision.
            </p>
          </div>
        </div>

        {/* Values Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Accuracy</h3>
              <p className="text-muted-foreground">
                We strive for the highest possible accuracy in text extraction using cutting-edge AI technology.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Accessibility</h3>
              <p className="text-muted-foreground">
                Making OCR technology accessible to everyone, regardless of technical expertise.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Quality</h3>
              <p className="text-muted-foreground">
                Delivering consistent, high-quality results that exceed user expectations.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Innovation</h3>
              <p className="text-muted-foreground">
                Continuously improving our technology to stay at the forefront of OCR advancement.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Story Section */}
        <div className="bg-muted/30 rounded-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Our Story</h2>
          <div className="max-w-4xl mx-auto">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              ImageToText Pro was born from a simple observation: despite living in a digital age, 
              vast amounts of valuable information remain trapped in image formats. Whether it's 
              handwritten notes, printed documents, screenshots, or photos containing text, 
              accessing this information often required manual transcription – a time-consuming 
              and error-prone process.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              Our team of AI researchers, software engineers, and UX designers came together with 
              a shared vision: to create the most advanced yet user-friendly OCR tool available. 
              We leveraged the latest advances in machine learning, computer vision, and natural 
              language processing to build a solution that doesn't just extract text – it understands context, 
              preserves formatting, and handles complex layouts with remarkable accuracy.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Today, ImageToText Pro serves thousands of users worldwide, from students digitizing 
              handwritten notes to businesses processing invoices, from researchers analyzing 
              historical documents to professionals extracting data from images. We're proud to be 
              part of their success stories and continue to innovate to meet their evolving needs.
            </p>
          </div>
        </div>

        {/* Technology Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Our Technology</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-4">AI-Powered Recognition</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our OCR engine utilizes advanced neural networks trained on millions of images 
                and text samples. This enables us to achieve industry-leading accuracy across 
                various fonts, languages, and image qualities.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">Privacy-First Approach</h3>
              <p className="text-muted-foreground leading-relaxed">
                All image processing happens locally in your browser. Your images never leave 
                your device, ensuring complete privacy and security for sensitive documents 
                and personal information.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">Continuous Learning</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our AI models are continuously updated and improved based on the latest research 
                in computer vision and natural language processing, ensuring cutting-edge performance.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">Cross-Platform Compatibility</h3>
              <p className="text-muted-foreground leading-relaxed">
                Built with modern web technologies, our tool works seamlessly across all devices 
                and platforms without requiring any downloads or installations.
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
