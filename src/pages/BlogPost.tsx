import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Button } from '@/components/ui/button';
import { Calendar, User, Clock, ArrowLeft } from 'lucide-react';

const BlogPost = () => {
  const { id } = useParams();

  const blogPosts = {
    '1': {
      id: 1,
      title: "How AI is Revolutionizing Text Extraction",
      excerpt: "Discover the latest advances in OCR technology and how AI is making text extraction more accurate than ever before.",
      author: "Tech Team",
      date: "2024-01-15",
      readTime: "5 min read",
      featuredImage: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&h=600&fit=crop",
      content: `
        <p>Artificial Intelligence has transformed the way we extract and process text from images. Modern OCR technology, powered by deep learning algorithms, can now achieve accuracy rates that were unimaginable just a few years ago.</p>
        
        <h2>The Evolution of OCR Technology</h2>
        <p>Traditional OCR systems relied on pattern matching and simple image processing techniques. While these methods worked for clean, high-quality documents, they struggled with handwritten text, low-resolution images, or documents with complex layouts.</p>
        
        <p>Today's AI-powered OCR systems use neural networks trained on millions of diverse text samples. This enables them to:</p>
        <ul>
          <li>Recognize text in multiple languages and scripts</li>
          <li>Handle various fonts, sizes, and styles</li>
          <li>Process handwritten text with impressive accuracy</li>
          <li>Understand context and correct common OCR errors</li>
          <li>Extract text from complex layouts and tables</li>
        </ul>
        
        <h2>Real-World Applications</h2>
        <p>The improvements in OCR technology have opened up countless practical applications across industries. From digitizing historical documents to enabling real-time translation of signage, AI-powered text extraction is making information more accessible than ever.</p>
        
        <p>Businesses are leveraging these capabilities to automate data entry, process invoices, extract information from receipts, and convert physical documents into searchable digital archives. The impact on productivity and efficiency has been remarkable.</p>
        
        <h2>The Future of Text Extraction</h2>
        <p>As AI models continue to evolve, we can expect even more impressive capabilities. Future OCR systems will likely offer real-time processing, better understanding of context, and the ability to extract not just text, but meaning and relationships between different pieces of information.</p>
      `
    },
    '2': {
      id: 2,
      title: "Best Practices for Document Digitization",
      excerpt: "Learn the essential tips and tricks for converting your physical documents into digital text with maximum accuracy.",
      author: "Digital Solutions",
      date: "2024-01-10",
      readTime: "7 min read",
      featuredImage: "https://images.unsplash.com/photo-1554224311-beee4c9c4d68?w=1200&h=600&fit=crop",
      content: `
        <p>Converting physical documents to digital format is a crucial task for modern businesses and individuals. Following best practices can significantly improve the quality and accuracy of your digitized documents.</p>
        
        <h2>Preparation is Key</h2>
        <p>Before scanning or photographing documents, take time to prepare them properly. Remove staples, flatten creases, and clean any smudges or marks. Good preparation leads to better results.</p>
        
        <h2>Optimal Scanning Settings</h2>
        <ul>
          <li>Use a resolution of at least 300 DPI for text documents</li>
          <li>Ensure proper lighting with minimal shadows</li>
          <li>Keep the camera or scanner perpendicular to the document</li>
          <li>Use high contrast settings for better text recognition</li>
        </ul>
        
        <h2>Post-Processing Tips</h2>
        <p>After digitization, review the output carefully. Most OCR software allows you to correct errors and improve formatting. Taking time to review ensures your digital documents are accurate and useful.</p>
      `
    },
    '3': {
      id: 3,
      title: "Understanding OCR Accuracy Factors",
      excerpt: "Explore what affects OCR accuracy and how to optimize your images for the best text extraction results.",
      author: "AI Research",
      date: "2024-01-05",
      readTime: "6 min read",
      featuredImage: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&h=600&fit=crop",
      content: `
        <p>OCR accuracy depends on various factors, from image quality to document complexity. Understanding these factors helps you achieve better results.</p>
        
        <h2>Image Quality Matters</h2>
        <p>The quality of your source image is the most critical factor in OCR accuracy. High-resolution, well-lit images with clear text produce the best results. Blurry, low-contrast, or poorly lit images can significantly reduce accuracy.</p>
        
        <h2>Font and Text Characteristics</h2>
        <p>Different fonts and text styles affect recognition accuracy. Standard fonts like Arial, Times New Roman, and Helvetica are recognized with high accuracy. Decorative or handwritten fonts can be more challenging.</p>
        
        <h2>Document Layout Complexity</h2>
        <p>Simple, single-column text documents are easiest to process. Multi-column layouts, tables, and documents with mixed content require more sophisticated processing.</p>
        
        <h2>Optimization Techniques</h2>
        <ul>
          <li>Use appropriate lighting to minimize shadows</li>
          <li>Ensure text is sharp and in focus</li>
          <li>Maintain sufficient contrast between text and background</li>
          <li>Align documents properly to avoid perspective distortion</li>
          <li>Use preprocessing filters to enhance image quality</li>
        </ul>
      `
    }
  };

  const post = blogPosts[id as keyof typeof blogPosts];

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <link rel="canonical" href={`https://www.advimagetotext.com/blog/${id}`} />
        </Helmet>
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">Post Not Found</h1>
          <Link to="/blog">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{post.title} | ImageToText Pro Blog</title>
        <meta name="description" content={post.excerpt} />
        <link rel="canonical" href={`https://www.advimagetotext.com/blog/${id}`} />
        <link rel="alternate" hrefLang="en" href={`https://www.advimagetotext.com/blog/${id}`} />
        <link rel="alternate" hrefLang="es" href="https://www.advimagetotext.com/es" />
        <link rel="alternate" hrefLang="fr" href="https://www.advimagetotext.com/fr" />
        <link rel="alternate" hrefLang="ru" href="https://www.advimagetotext.com/ru" />
        <link rel="alternate" hrefLang="pt" href="https://www.advimagetotext.com/pt" />
        <link rel="alternate" hrefLang="x-default" href={`https://www.advimagetotext.com/blog/${id}`} />
        
        {/* Open Graph */}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:url" content={`${window.location.origin}/blog/${id}`} />
        <meta property="og:image" content={post.featuredImage} />
        <meta property="article:published_time" content={post.date} />
        <meta property="article:author" content={post.author} />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.excerpt} />
        <meta name="twitter:image" content={post.featuredImage} />
        
        {/* Additional SEO */}
        <meta name="robots" content="index, follow" />
        <meta name="author" content={post.author} />
        
        {/* Structured Data - Article */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": post.title,
            "description": post.excerpt,
            "image": post.featuredImage,
            "datePublished": post.date,
            "author": {
              "@type": "Person",
              "name": post.author
            },
            "publisher": {
              "@type": "Organization",
              "name": "ImageToText Pro",
              "logo": {
                "@type": "ImageObject",
                "url": `${window.location.origin}/lovable-uploads/b88190c0-8ec7-49db-b343-741f331944d5.png`
              }
            },
            "mainEntityOfPage": {
              "@type": "WebPage",
              "@id": `${window.location.origin}/blog/${id}`
            }
          })}
        </script>
      </Helmet>
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Link to="/blog">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>

          <article className="prose prose-lg dark:prose-invert max-w-none">
            <img 
              src={post.featuredImage} 
              alt={post.title}
              className="w-full h-[400px] object-cover rounded-lg mb-8"
            />

            <h1 className="text-4xl font-bold text-foreground mb-4">
              {post.title}
            </h1>

            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8 not-prose">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                <span>{post.author}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{post.date}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{post.readTime}</span>
              </div>
            </div>

            <div 
              dangerouslySetInnerHTML={{ __html: post.content }}
              className="text-foreground"
            />
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPost;
