
import { SITE_URL } from "@/lib/site";
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, MessageSquare, Phone, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate form submission
    toast({
      title: "Message sent successfully!",
      description: "Thank you for contacting us. We'll get back to you within 24 hours."
    });
    
    // Reset form
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: ''
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Contact Us - Get Help & Support | Advance ImageToText</title>
        <meta name="description" content="Contact ImageToText Pro for technical support, questions, or feedback. Email, live chat, and phone support available. We're here to help with your OCR needs." />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Contact Advance ImageToText Support" />
        <meta property="og:description" content="Get help with our OCR tool. Email, live chat, and phone support available Monday-Friday 9AM-6PM EST." />
        <meta property="og:url" content={`${SITE_URL}/contact`} />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Contact ImageToText Pro" />
        <meta name="twitter:description" content="Get help with our OCR tool. Multiple support channels available." />
        
        {/* Additional SEO */}
        <meta name="keywords" content="contact support, OCR help, technical support, customer service, image to text support" />
        <meta name="robots" content="index, follow" />
        
        {/* Structured Data - ContactPage */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ContactPage",
            "name": "Contact Us",
            "description": "Get in touch with Advance ImageToText support team",
            "url": "https://www.advimagetotext.com/contact",
            "mainEntity": {
              "@type": "Organization",
              "name": "Advance ImageToText",
              "email": "support@advimagetotext.com",
              "url": "https://www.advimagetotext.com"
            }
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
                "name": "How accurate is the text extraction?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Our OCR technology achieves 95%+ accuracy for clear, well-lit images with standard fonts. Accuracy may vary based on image quality, font type, and text complexity. The AI supports both printed and handwritten text."
                }
              },
              {
                "@type": "Question",
                "name": "Are my images stored on your servers?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "No, all OCR processing is done locally in your browser using client-side WebAssembly and JavaScript. Your images never leave your device, ensuring complete privacy and security."
                }
              },
              {
                "@type": "Question",
                "name": "What file formats are supported?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "We support all major image formats including JPG/JPEG, PNG, GIF, WebP, BMP, and TIFF files up to 10MB in size."
                }
              },
              {
                "@type": "Question",
                "name": "Is there a file size limit?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes, we currently support images up to 10MB in size for optimal processing speed and performance. Images up to 4K resolution are supported."
                }
              }
            ]
          })}
        </script>
      </Helmet>
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
            Contact Us
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Have questions about our OCR tool? Need technical support? We're here to help!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Contact Information */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Mail className="h-5 w-5 text-primary" />
                  <span>Email Us</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">
                  For general inquiries and support
                </p>
                <a 
                  href="mailto:support@imagetextpro.com" 
                  className="text-primary hover:underline font-medium"
                >
                  support@imagetextpro.com
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  <span>Live Chat</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">
                  Available Monday - Friday
                </p>
                <p className="font-medium">9:00 AM - 6:00 PM EST</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="h-5 w-5 text-primary" />
                  <span>Phone Support</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">
                  For urgent technical issues
                </p>
                <a 
                  href="tel:+1-555-OCR-HELP" 
                  className="text-primary hover:underline font-medium"
                >
                  +1 (555) OCR-HELP
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span>Office Location</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <address className="text-muted-foreground not-italic">
                  123 Innovation Drive<br />
                  Tech Valley, CA 94000<br />
                  United States
                </address>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Send us a Message</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="text-sm font-medium mb-2 block">
                        Name *
                      </label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="text-sm font-medium mb-2 block">
                        Email *
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="your.email@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="text-sm font-medium mb-2 block">
                      Subject *
                    </label>
                    <Input
                      id="subject"
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      placeholder="What's this about?"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="text-sm font-medium mb-2 block">
                      Message *
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      placeholder="Tell us how we can help you..."
                      className="min-h-[120px]"
                    />
                  </div>

                  <Button type="submit" className="w-full">
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* FAQ Section */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Frequently Asked Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">How accurate is the text extraction?</h3>
                    <p className="text-muted-foreground text-sm">
                      Our OCR technology achieves 95%+ accuracy for clear, well-lit images with standard fonts. 
                      Accuracy may vary based on image quality and text complexity.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Are my images stored on your servers?</h3>
                    <p className="text-muted-foreground text-sm">
                      No, all processing is done locally in your browser. Your images never leave your device, 
                      ensuring complete privacy and security.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">What file formats are supported?</h3>
                    <p className="text-muted-foreground text-sm">
                      We support all major image formats including JPG, PNG, GIF, WebP, BMP, and TIFF files.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Is there a file size limit?</h3>
                    <p className="text-muted-foreground text-sm">
                      Yes, we currently support images up to 10MB in size for optimal processing speed and performance.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <RelatedLinks currentPath="/contact" />
      <Footer />
    </div>
  );
};

export default Contact;
