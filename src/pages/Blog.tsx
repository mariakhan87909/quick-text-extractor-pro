import { SITE_URL } from "@/lib/site";
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Header from '../components/Header';
import Footer from '../components/Footer';
import RelatedLinks from '../components/RelatedLinks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  feature_image: string | null;
  published_at: string | null;
  created_at: string;
}

const Blog = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('posts')
      .select('id, slug, title, excerpt, feature_image, published_at, created_at')
      .eq('published', true)
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        setPosts((data as Post[]) ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>OCR & AI Blog - Tips & Insights | Advance ImageToText</title>
        <meta name="description" content="Read expert articles about OCR technology, AI-powered text extraction, and document digitization." />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="OCR & AI Blog - ImageToText Pro" />
        <meta property="og:url" content={`${SITE_URL}/blog`} />
      </Helmet>
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">Our Blog</h1>
            <p className="text-lg text-muted-foreground">
              Insights on AI-powered text extraction and document digitisation
            </p>
          </div>

          {loading ? (
            <p className="text-center text-muted-foreground">Loading…</p>
          ) : posts.length === 0 ? (
            <p className="text-center text-muted-foreground">No posts yet.</p>
          ) : (
            <div className="grid gap-8">
              {posts.map((post) => (
                <Link key={post.id} to={`/blog/${post.slug}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
                    {post.feature_image && (
                      <img src={post.feature_image} alt={post.title} className="w-full h-52 object-cover" />
                    )}
                    <CardHeader>
                      <CardTitle className="text-2xl hover:text-primary transition-colors">{post.title}</CardTitle>
                      {post.excerpt && <CardDescription className="text-base">{post.excerpt}</CardDescription>}
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(post.published_at ?? post.created_at).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <RelatedLinks currentPath="/blog" />
      <Footer />
    </div>
  );
};

export default Blog;
