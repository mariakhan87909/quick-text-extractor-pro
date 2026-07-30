import React from 'react';
import { Link } from 'react-router-dom';
import { List } from 'lucide-react';

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface RecentPost {
  id: string;
  slug: string;
  title: string;
  feature_image: string | null;
  published_at: string | null;
  created_at: string;
}

interface Props {
  toc: TocItem[];
  recent: RecentPost[];
}

const BlogSidebar = ({ toc, recent }: Props) => {
  // number nested (h3) items within each top-level section
  let sub = 0;
  const numbered = toc.map((item) => {
    if (item.level === 2) { sub = 0; return { ...item, num: 0 }; }
    sub += 1;
    return { ...item, num: sub };
  });

  return (
    <aside className="lg:sticky lg:top-6 space-y-8">
      {toc.length > 1 && (
        <nav aria-label="Table of contents">
          <h2 className="text-xl font-bold text-foreground mb-4">Table of Content</h2>
          <ul className="space-y-2.5 text-[15px]">
            {numbered.map((item) => (
              <li key={item.id} className={item.level >= 3 ? 'pl-6' : ''}>
                <a
                  href={`#${item.id}`}
                  className="text-muted-foreground no-underline hover:text-primary transition-colors leading-snug block"
                >
                  {item.num ? `${item.num}. ` : ''}{item.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {recent.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">Recent Posts</h2>
          <ul className="space-y-3">
            {recent.map((p) => (
              <li key={p.id}>
                <Link to={`/blog/${p.slug}`} className="flex gap-3 group">
                  {p.feature_image ? (
                    <img src={p.feature_image} alt={p.title} loading="lazy" className="h-12 w-16 rounded object-cover flex-shrink-0" />
                  ) : (
                    <div className="h-12 w-16 rounded bg-muted flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="block text-sm font-medium leading-snug line-clamp-2 group-hover:text-primary transition-colors">{p.title}</span>
                    <span className="block text-xs text-muted-foreground mt-0.5">
                      {new Date(p.published_at ?? p.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
};


export default BlogSidebar;
