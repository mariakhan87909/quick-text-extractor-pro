import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Button } from '@/components/ui/button';
import { Calendar, ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { SITE_URL, absoluteUrl } from '@/lib/site';
import { useRedirectLookup } from '@/lib/redirectLookup';
import AdSlot from '@/components/AdSlot';
import BlogSidebar, { TocItem, RecentPost } from '@/components/BlogSidebar';


interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  feature_image: string | null;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
}

const BlogPost = () => {
  const { id: slug } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [recent, setRecent] = useState<RecentPost[]>([]);

  useEffect(() => {
    if (!slug) return;
    // No `.eq('published', true)` — RLS restricts drafts to admins,
    // so admins can preview unpublished posts at the same public URL.
    supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .is('deleted_at', null)
      .maybeSingle()
      .then(({ data }) => {
        setPost((data as Post) ?? null);
        setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    supabase
      .from('posts')
      .select('id, slug, title, feature_image, published_at, created_at')
      .eq('published', true)
      .is('deleted_at', null)
      .order('published_at', { ascending: false })
      .limit(5)
      .then(({ data }) => {
        setRecent(((data as RecentPost[]) ?? []).filter((p) => p.slug !== slug));
      });
  }, [slug]);

  // Inject stable ids into headings so the table of contents can link to them.
  const { contentHtml, toc } = useMemo(() => {
    if (!post?.content) return { contentHtml: '', toc: [] as TocItem[] };
    // Rich-text paste stored every word joined by non-breaking spaces, so the
    // browser could not break lines at word boundaries and split words mid-word
    // at the right edge. Normalize them to regular spaces before parsing;
    // headings, links, and images are untouched.
    const normalized = post.content.replace(/&nbsp;/gi, ' ').replace(/\u00A0/g, ' ');
    const doc = new DOMParser().parseFromString(normalized, 'text/html');
    const items: TocItem[] = [];
    const used = new Set<string>();
    doc.querySelectorAll('h2, h3').forEach((el) => {
      const text = (el.textContent || '').trim();
      if (!text) return;
      let id = el.id || text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
      if (!id) id = 'section';
      let unique = id;
      let n = 2;
      while (used.has(unique)) unique = `${id}-${n++}`;
      used.add(unique);
      el.id = unique;
      items.push({ id: unique, text, level: el.tagName === 'H3' ? 3 : 2 });
    });
    return { contentHtml: doc.body.innerHTML, toc: items };
  }, [post?.content]);

  // A slug that no longer exists may have an enabled redirect row (e.g. the
  // post's slug was changed in the editor): follow it instead of 404ing.
  const redirecting = useRedirectLookup(!loading && !post);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!post) {
    if (redirecting) return null;
    return (
      <div className="min-h-screen bg-background">
        <Helmet><title>Post Not Found | ImageToText Pro Blog</title></Helmet>
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
          <Link to="/blog"><Button><ArrowLeft className="mr-2 h-4 w-4" />Back to Blog</Button></Link>
        </main>
        <Footer />
      </div>
    );
  }

  const url = `${SITE_URL}/blog/${post.slug}`;
  const canonical = post.canonical_url ? absoluteUrl(post.canonical_url) : url;
  const title = post.meta_title || post.title;
  const desc = post.meta_description || post.excerpt || '';

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={canonical} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        {post.feature_image && <meta property="og:image" content={post.feature_image} />}
        <meta name="twitter:card" content="summary_large_image" />
        {post.feature_image && <meta name="twitter:image" content={post.feature_image} />}
        <meta name="robots" content={post.published ? "index, follow" : "noindex, nofollow"} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: title,
            name: post.title,
            description: desc,
            image: post.feature_image ? [absoluteUrl(post.feature_image)] : undefined,
            datePublished: post.published_at ?? post.created_at,
            dateModified: (post as any).updated_at ?? post.published_at ?? post.created_at,
            inLanguage: "en",
            author: {
              "@type": "Organization",
              name: "Advance ImageToText",
              url: SITE_URL,
            },
            publisher: {
              "@type": "Organization",
              name: "Advance ImageToText",
              logo: {
                "@type": "ImageObject",
                url: `${SITE_URL}/lovable-uploads/b88190c0-8ec7-49db-b343-741f331944d5.png`,
              },
            },
            mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
            url: canonical,
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
              { "@type": "ListItem", position: 3, name: post.title, item: canonical },
            ],
          })}
        </script>
      </Helmet>
      <Header />

      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="max-w-6xl mx-auto">
          {!post.published && (
            <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 text-amber-900 px-4 py-2 text-sm">
              Draft preview — this post is not published and is hidden from search engines.
            </div>
          )}
          <Link to="/blog">
            <Button variant="ghost" size="sm" className="mb-4 sm:mb-6"><ArrowLeft className="mr-2 h-4 w-4" />Back to Blog</Button>
          </Link>

          <AdSlot slot="blog_top" className="my-4 flex justify-center" />

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8 lg:gap-10">
            <article className="min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-3 leading-tight break-words">{post.title}</h1>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mb-5 sm:mb-6">
                <Calendar className="h-4 w-4" />
                <span>{new Date(post.published_at ?? post.created_at).toLocaleDateString()}</span>
              </div>
              {post.feature_image && (
                <img src={post.feature_image} alt={post.title} className="w-full max-h-[220px] sm:max-h-[340px] lg:max-h-[440px] object-cover rounded-lg sm:rounded-xl border border-border mb-6 sm:mb-8" />
              )}
              <AdSlot slot="blog_in_article" className="my-6 flex justify-center" />
              <div
                dangerouslySetInnerHTML={{ __html: contentHtml }}
                className="prose prose-slate max-w-none break-words
                  text-[16px] sm:text-[17px] leading-[1.9]
                  prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-headings:scroll-mt-24
                  prose-h2:text-[26px] sm:prose-h2:text-[32px] prose-h2:leading-snug prose-h2:mt-12 prose-h2:mb-4
                  prose-h3:text-[20px] sm:prose-h3:text-[24px] prose-h3:leading-snug prose-h3:mt-9 prose-h3:mb-3
                  prose-h4:text-[18px] sm:prose-h4:text-[20px] prose-h4:mt-7 prose-h4:mb-2
                  prose-p:text-foreground/90 prose-p:leading-[1.9] prose-p:my-5
                  prose-li:marker:text-foreground/60 prose-ul:list-disc prose-ol:list-decimal
                  prose-ul:my-5 prose-ol:my-5 prose-ul:pl-6 prose-ol:pl-6 prose-li:my-2 prose-li:leading-[1.85]
                  prose-a:text-primary prose-a:font-normal prose-a:no-underline hover:prose-a:underline prose-a:break-words
                  prose-strong:text-foreground prose-strong:font-bold
                  prose-blockquote:border-l-4 prose-blockquote:border-primary/40 prose-blockquote:italic prose-blockquote:text-foreground/80
                  prose-img:rounded-lg prose-img:mx-auto prose-img:my-8 prose-img:border prose-img:border-border
                  prose-hr:my-10
                  prose-pre:overflow-x-auto prose-pre:text-xs sm:prose-pre:text-sm
                  prose-table:w-full prose-table:block prose-table:overflow-x-auto sm:prose-table:table prose-table:my-6
                  prose-th:bg-muted prose-td:border prose-th:border prose-td:p-2 prose-th:p-2"

              />
              <AdSlot slot="blog_bottom" className="my-6 flex justify-center" />
            </article>


            <BlogSidebar toc={toc} recent={recent} />
          </div>
        </div>
      </main>


      <Footer />
    </div>
  );
};

export default BlogPost;
