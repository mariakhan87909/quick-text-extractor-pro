import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { absoluteUrl } from "@/lib/site";

interface PageSeoRow {
  path: string;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  og_image: string | null;
  robots: string | null;
  keywords: string | null;

}

// Global admin-managed SEO overrides. Reads the `page_seo` row matching the
// current pathname and injects <Helmet> tags. Skips admin & blog post routes
// (blog posts have their own per-post SEO fields).
export default function GlobalPageSeo() {
  const { pathname } = useLocation();
  const [row, setRow] = useState<PageSeoRow | null>(null);

  useEffect(() => {
    setRow(null);
    if (pathname.startsWith("/admin")) return;
    if (pathname.startsWith("/blog/")) return; // handled by BlogPost component
    // normalize trailing slash (but keep root as "/")
    const normalized = pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
    supabase
      .from("page_seo")
      .select("path, meta_title, meta_description, canonical_url, og_image, robots, keywords")
      .eq("path", normalized)
      .maybeSingle()
      .then(({ data }) => setRow((data as PageSeoRow) ?? null));
  }, [pathname]);

  if (!row) return null;

  const canonical = row.canonical_url
    ? absoluteUrl(row.canonical_url)
    : absoluteUrl(pathname);

  return (
    <Helmet>
      {row.meta_title && <title>{row.meta_title}</title>}
      {row.meta_title && <meta property="og:title" content={row.meta_title} />}
      {row.meta_title && <meta name="twitter:title" content={row.meta_title} />}
      {row.meta_description && <meta name="description" content={row.meta_description} />}
      {row.meta_description && <meta property="og:description" content={row.meta_description} />}
      {row.meta_description && <meta name="twitter:description" content={row.meta_description} />}
      <link rel="canonical" href={canonical} />
      <meta property="og:url" content={canonical} />
      {row.og_image && <meta property="og:image" content={row.og_image} />}
      {row.og_image && <meta name="twitter:image" content={row.og_image} />}
      {row.robots && <meta name="robots" content={row.robots} />}
      {row.keywords && <meta name="keywords" content={row.keywords} />}
    </Helmet>
  );
}
