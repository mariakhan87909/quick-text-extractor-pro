
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';
import { FileText, Zap, Shield, Globe, Download, Smartphone } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              Advanced <span className="text-primary">Image to Text</span> Extractor
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Extract text from images, documents, and photos with our AI-powered OCR technology. 
              Fast, accurate, and secure text recognition for all your needs.
            </p>
          </div>

          {/* Main Tool */}
          <ImageToTextExtractor />
        </section>

        {/* Features Section */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Why Choose Our OCR Tool?
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Powered by advanced AI algorithms for superior text extraction accuracy
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Zap className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
                  <p className="text-muted-foreground">
                    Extract text from images in seconds with our optimized AI processing pipeline.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">High Accuracy</h3>
                  <p className="text-muted-foreground">
                    Advanced OCR technology ensures precise text recognition from complex images.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Shield className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Secure & Private</h3>
                  <p className="text-muted-foreground">
                    Your images are processed locally and never stored on our servers.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Globe className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Multi-Language</h3>
                  <p className="text-muted-foreground">
                    Supports text extraction in multiple languages and character sets.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Download className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Export Options</h3>
                  <p className="text-muted-foreground">
                    Download extracted text as TXT files or copy directly to clipboard.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Smartphone className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Mobile Friendly</h3>
                  <p className="text-muted-foreground">
                    Works perfectly on all devices - desktop, tablet, and mobile.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                How It Works
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Simple 3-step process to extract text from any image
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="bg-primary text-primary-foreground rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  1
                </div>
                <h3 className="text-xl font-semibold mb-2">Upload Image</h3>
                <p className="text-muted-foreground">
                  Upload your image by dragging and dropping or clicking to browse files.
                </p>
              </div>

              <div className="text-center">
                <div className="bg-primary text-primary-foreground rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  2
                </div>
                <h3 className="text-xl font-semibold mb-2">AI Processing</h3>
                <p className="text-muted-foreground">
                  Our advanced AI analyzes your image and extracts all readable text.
                </p>
              </div>

              <div className="text-center">
                <div className="bg-primary text-primary-foreground rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  3
                </div>
                <h3 className="text-xl font-semibold mb-2">Get Results</h3>
                <p className="text-muted-foreground">
                  Copy, edit, or download the extracted text in various formats.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Perfect For
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Our OCR tool serves various professional and personal needs
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              <div className="bg-card p-6 rounded-lg text-center">
                <h3 className="font-semibold mb-2">Documents</h3>
                <p className="text-sm text-muted-foreground">
                  Extract text from scanned documents, PDFs, and paperwork
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg text-center">
                <h3 className="font-semibold mb-2">Screenshots</h3>
                <p className="text-sm text-muted-foreground">
                  Get text from screenshots, social media posts, and images
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg text-center">
                <h3 className="font-semibold mb-2">Business Cards</h3>
                <p className="text-sm text-muted-foreground">
                  Digitize contact information from business cards instantly
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-lg text-center">
                <h3 className="font-semibold mb-2">Handwriting</h3>
                <p className="text-sm text-muted-foreground">
                  Convert handwritten notes and text to digital format
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
