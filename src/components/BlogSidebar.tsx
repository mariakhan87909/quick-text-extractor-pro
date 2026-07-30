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

const BlogSidebar = ({ toc, recent }: Props) => (
  <aside className="lg:sticky lg:top-6 space-y-6">
    {recent.length > 0 && (
      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground mb-3">Recent Posts</h2>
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

    {toc.length > 1 && (
      <nav className="rounded-lg border border-border bg-card p-4" aria-label="Table of contents">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground mb-3">
          <List className="h-4 w-4" /> Table of Content
        </h2>
        <ul className="space-y-1.5 text-sm">
          {toc.map((item) => (
            <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
              <a href={`#${item.id}`} className="text-blue-600 no-underline hover:underline leading-snug block">
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    )}
  </aside>
);

export default BlogSidebar;
