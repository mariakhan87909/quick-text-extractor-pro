import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

interface Post {
  id: string;
  slug: string;
  title: string;
  feature_image: string | null;
  published_at: string | null;
  created_at: string;
}

const RelatedBlogs = ({ limit = 3 }: { limit?: number }) => {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    supabase
      .from('posts')
      .select('id, slug, title, feature_image, published_at, created_at')
      .eq('published', true)
      .order('published_at', { ascending: false })
      .limit(limit)
      .then(({ data }) => setPosts((data as Post[]) ?? []));
  }, [limit]);

  if (posts.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-10 sm:py-14">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground">Related Blogs</h2>
        <div className="mx-auto mt-3 mb-8 flex w-32 justify-center">
          <span className="h-1 w-1/2 rounded-l bg-violet-500" />
          <span className="h-1 w-1/2 rounded-r bg-pink-500" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((p) => (
            <Link
              key={p.id}
              to={`/blog/${p.slug}`}
              className="group block overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
                {p.feature_image ? (
                  <img
                    src={p.feature_image}
                    alt={p.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-muted to-accent" />
                )}
              </div>
              <div className="p-4 sm:p-5">
                <h3 className="text-base sm:text-lg font-semibold leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {new Date(p.published_at ?? p.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: '2-digit',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RelatedBlogs;
