import React from 'react';
import { Link } from 'react-router-dom';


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
    <aside className="lg:sticky lg:top-6 space-y-6 sm:space-y-8 min-w-0">
      {toc.length > 1 && (
        <nav aria-label="Table of contents" className="rounded-lg border border-border p-4 lg:border-0 lg:p-0">
          <details open className="lg:open [&_summary]:lg:hidden" {...({} as any)}>
            <summary className="cursor-pointer list-none text-lg sm:text-xl font-bold text-foreground mb-3 lg:mb-4">
              Table of Content
            </summary>
            <h2 className="hidden lg:block text-xl font-bold text-foreground mb-4">Table of Content</h2>
            <ul className="space-y-2 sm:space-y-2.5 text-sm sm:text-[15px]">
              {numbered.map((item) => (
                <li key={item.id} className={item.level >= 3 ? 'pl-4 sm:pl-6' : ''}>
                  <a
                    href={`#${item.id}`}
                    className="text-muted-foreground no-underline hover:text-primary transition-colors leading-snug block break-words"
                  >
                    {item.num ? `${item.num}. ` : ''}{item.text}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </nav>
      )}

      {recent.length > 0 && (
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 sm:mb-4">Recent Posts</h2>
          <ul className="space-y-3 sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0 lg:block lg:space-y-3">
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
