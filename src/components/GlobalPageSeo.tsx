import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { absoluteUrl } from "@/lib/site";
import { SITE_ROUTE_PATHS } from "@/lib/siteRoutes";

const LANG_PATHS = ["/", "/es", "/fr", "/ru", "/pt"];

interface PageSeoRow {
  path: string;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  og_image: string | null;
  robots: string | null;
  keywords: string | null;
}

const normalizePath = (pathname: string) =>
  pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

/** Imperatively force a meta tag value so page-level Helmet tags can't win. */
function setMeta(selector: string, attr: "name" | "property", key: string, content: string | null) {
  if (typeof document === "undefined") return;
  const existing = document.head.querySelectorAll<HTMLMetaElement>(selector);
  if (!content) return;
  if (existing.length === 0) {
    const el = document.createElement("meta");
    el.setAttribute(attr, key);
    el.setAttribute("content", content);
    el.setAttribute("data-page-seo", "true");
    document.head.appendChild(el);
    return;
  }
  existing.forEach((el) => el.setAttribute("content", content));
}

/**
 * Imperatively force THE canonical link. Helmet never dedupes <link> tags,
 * so a page's own <link rel="canonical"> (ToolShell, ContentSeo, Index...)
 * would otherwise coexist with the admin override and Google would ignore
 * the admin one. Rewrite the first canonical in place and remove the rest,
 * so exactly one remains with the admin's href.
 */
function setCanonical(href: string) {
  if (typeof document === "undefined") return;
  const links = document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
  if (links.length === 0) {
    const el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    el.setAttribute("href", href);
    el.setAttribute("data-page-seo", "true");
    document.head.appendChild(el);
    return;
  }
  links.forEach((el, i) => {
    if (i === 0) el.setAttribute("href", href);
    else el.remove();
  });
}

// Global admin-managed SEO overrides. Reads the `page_seo` row matching the
// current pathname and injects <Helmet> tags. Updates live (realtime) whenever
// the row is edited in Admin → Page SEO. Skips admin & blog post routes
// (blog posts have their own per-post SEO fields).
export default function GlobalPageSeo() {
  const { pathname } = useLocation();
  const [row, setRow] = useState<PageSeoRow | null>(null);

  const skip = pathname.startsWith("/admin") || pathname.startsWith("/blog/");
  const normalized = normalizePath(pathname);

  const fetchRow = useCallback(async () => {
    if (skip) return setRow(null);
    const { data } = await supabase
      .from("page_seo")
      .select("path, meta_title, meta_description, canonical_url, og_image, robots, keywords")
      .eq("path", normalized)
      .maybeSingle();
    setRow((data as PageSeoRow) ?? null);
  }, [normalized, skip]);

  // Initial + route-change fetch
  useEffect(() => {
    setRow(null);
    fetchRow();
  }, [fetchRow]);

  // Live updates when the row is edited in the admin panel
  useEffect(() => {
    if (skip) return;
    const channel = supabase
      .channel(`page-seo-${normalized}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "page_seo" },
        () => { fetchRow(); },
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [normalized, skip, fetchRow]);

  // Refetch when the tab regains focus (covers edits made in another tab)
  useEffect(() => {
    if (skip) return;
    const onFocus = () => { if (document.visibilityState === "visible") fetchRow(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [skip, fetchRow]);

  // Hard-apply overrides so a page's own Helmet tags never win
  useEffect(() => {
    if (!row) return;
    if (row.meta_title) document.title = row.meta_title;
    setMeta('meta[name="description"]', "name", "description", row.meta_description);
    setMeta('meta[property="og:description"]', "property", "og:description", row.meta_description);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", row.meta_description);
    setMeta('meta[property="og:title"]', "property", "og:title", row.meta_title);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", row.meta_title);
    setMeta('meta[name="keywords"]', "name", "keywords", row.keywords);
    setMeta('meta[name="robots"]', "name", "robots", row.robots);
    // Canonical + og:url: applied imperatively because Helmet does not
    // dedupe <link> tags — the page's own canonical must be overridden.
    // A MutationObserver keeps enforcing it because Helmet re-appends its
    // own canonical on later re-renders.
    const canonical = row.canonical_url ? absoluteUrl(row.canonical_url) : absoluteUrl(normalized);
    const enforce = () => {
      setCanonical(canonical);
      setMeta('meta[property="og:url"]', "property", "og:url", canonical);
    };
    enforce();
    const observer = new MutationObserver(enforce);
    observer.observe(document.head, { childList: true });
    return () => observer.disconnect();
  }, [row, normalized]);

  // Fallback when the admin has not saved a page_seo row for this route:
  // every known public page still gets a self-referencing canonical + og:url
  // (plus the hreflang cluster on language homepages), so no public URL is
  // ever left canonical-less.
  if (!row) {
    const inRoutes = SITE_ROUTE_PATHS.includes(normalized);
    const skipFallback =
      pathname.startsWith("/admin") ||
      pathname.startsWith("/account") ||
      pathname.startsWith("/auth") ||
      pathname.startsWith("/blog/");
    if (!inRoutes || skipFallback) return null;
    const canonical = absoluteUrl(normalized);
    return (
      <Helmet prioritizeSeoTags>
        <link rel="canonical" href={canonical} />
        <meta property="og:url" content={canonical} />
        {LANG_PATHS.includes(normalized) && (
          <>
            <link rel="alternate" hrefLang="en" href={absoluteUrl("/")} />
            <link rel="alternate" hrefLang="es" href={absoluteUrl("/es")} />
            <link rel="alternate" hrefLang="fr" href={absoluteUrl("/fr")} />
            <link rel="alternate" hrefLang="ru" href={absoluteUrl("/ru")} />
            <link rel="alternate" hrefLang="pt" href={absoluteUrl("/pt")} />
            <link rel="alternate" hrefLang="x-default" href={absoluteUrl("/")} />
          </>
        )}
      </Helmet>
    );
  }

  // Canonical + og:url are applied imperatively in the effect above
  // (Helmet can't dedupe <link> tags), so they are intentionally NOT
  // rendered here.
  return (
    <Helmet prioritizeSeoTags>
      {row.meta_title && <title>{row.meta_title}</title>}
      {row.meta_title && <meta property="og:title" content={row.meta_title} />}
      {row.meta_title && <meta name="twitter:title" content={row.meta_title} />}
      {row.meta_description && <meta name="description" content={row.meta_description} />}
      {row.meta_description && <meta property="og:description" content={row.meta_description} />}
      {row.meta_description && <meta name="twitter:description" content={row.meta_description} />}
      {row.og_image && <meta property="og:image" content={row.og_image} />}
      {row.og_image && <meta name="twitter:image" content={row.og_image} />}
      {row.robots && <meta name="robots" content={row.robots} />}
      {row.keywords && <meta name="keywords" content={row.keywords} />}
    </Helmet>
  );
}
