
import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, User } from 'lucide-react';

const Blog = () => {
  const blogPosts = [
    {
      id: 1,
      title: "How AI is Revolutionizing Text Extraction",
      excerpt: "Discover the latest advances in OCR technology and how AI is making text extraction more accurate than ever before.",
      author: "Tech Team",
      date: "2024-01-15",
      readTime: "5 min read"
    },
    {
      id: 2,
      title: "Best Practices for Document Digitization",
      excerpt: "Learn the essential tips and tricks for converting your physical documents into digital text with maximum accuracy.",
      author: "Digital Solutions",
      date: "2024-01-10",
      readTime: "7 min read"
    },
    {
      id: 3,
      title: "Understanding OCR Accuracy Factors",
      excerpt: "Explore what affects OCR accuracy and how to optimize your images for the best text extraction results.",
      author: "AI Research",
      date: "2024-01-05",
      readTime: "6 min read"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>OCR & AI Blog - Tips & Insights | ImageToText Pro</title>
        <meta name="description" content="Read expert articles about OCR technology, AI-powered text extraction, document digitization tips, and the latest advances in image to text conversion." />
        <link rel="canonical" href="https://www.advimagetotext.com/blog" />
        <link rel="alternate" hrefLang="en" href="https://www.advimagetotext.com/blog" />
        <link rel="alternate" hrefLang="es" href="https://www.advimagetotext.com/es" />
        <link rel="alternate" hrefLang="fr" href="https://www.advimagetotext.com/fr" />
        <link rel="alternate" hrefLang="ru" href="https://www.advimagetotext.com/ru" />
        <link rel="alternate" hrefLang="pt" href="https://www.advimagetotext.com/pt" />
        <link rel="alternate" hrefLang="x-default" href="https://www.advimagetotext.com/blog" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="OCR & AI Blog - ImageToText Pro" />
        <meta property="og:description" content="Expert insights on OCR technology, AI text extraction, and document digitization." />
        <meta property="og:url" content={`${window.location.origin}/blog`} />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="OCR & AI Blog" />
        <meta name="twitter:description" content="Expert insights on OCR technology and AI text extraction." />
        
        {/* Additional SEO */}
        <meta name="keywords" content="OCR blog, AI text extraction, document digitization, text recognition tips, machine learning" />
        <meta name="robots" content="index, follow" />
        
        {/* Structured Data - Blog */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Blog",
            "name": "ImageToText Pro Blog",
            "description": "Expert articles about OCR and AI-powered text extraction",
            "url": `${window.location.origin}/blog`,
            "publisher": {
              "@type": "Organization",
              "name": "ImageToText Pro"
            }
          })}
        </script>
      </Helmet>
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">Our Blog</h1>
            <p className="text-lg text-muted-foreground">
              Stay updated with the latest insights, tips, and developments in AI-powered text extraction
            </p>
          </div>

          <div className="grid gap-8">
            {blogPosts.map((post) => (
              <Link key={post.id} to={`/blog/${post.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <CardTitle className="text-2xl hover:text-primary transition-colors">
                      {post.title}
                    </CardTitle>
                    <CardDescription className="text-base">
                      {post.excerpt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{post.date}</span>
                      </div>
                      <span>{post.readTime}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
