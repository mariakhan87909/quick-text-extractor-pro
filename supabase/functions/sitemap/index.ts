import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
import SLUGS from './localizedSlugs.json' with { type: 'json' };
const LOCALES = ['es', 'fr', 'pt', 'ru'] as const;
const BASE = 'https://www.advimagetotext.com';

// Default static routes shipped with the app. Merged with admin-managed
// page_seo entries below; admin canonical_url overrides win.
const STATIC: Array<{ loc: string; priority: string; changefreq: string }> = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/es', priority: '0.9', changefreq: 'weekly' },
  { loc: '/fr', priority: '0.9', changefreq: 'weekly' },
  { loc: '/ru', priority: '0.9', changefreq: 'weekly' },
  { loc: '/pt', priority: '0.9', changefreq: 'weekly' },
  { loc: '/bulk-image-to-text', priority: '0.9', changefreq: 'monthly' },
  { loc: '/pdf-to-text', priority: '0.8', changefreq: 'monthly' },
  { loc: '/image-to-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/pdf-to-image', priority: '0.8', changefreq: 'monthly' },
  { loc: '/image-translator', priority: '0.8', changefreq: 'monthly' },
  { loc: '/jpg-to-word', priority: '0.8', changefreq: 'monthly' },
  { loc: '/text-to-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/text-to-word', priority: '0.8', changefreq: 'monthly' },
  { loc: '/invert-image', priority: '0.8', changefreq: 'monthly' },
  { loc: '/text-to-image', priority: '0.8', changefreq: 'monthly' },
  { loc: '/pdf-to-jpg', priority: '0.8', changefreq: 'monthly' },
  { loc: '/merge-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/split-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/pdf-to-html', priority: '0.8', changefreq: 'monthly' },
  { loc: '/html-to-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/pdf-to-excel', priority: '0.8', changefreq: 'monthly' },
  { loc: '/pdf-to-csv', priority: '0.8', changefreq: 'monthly' },
  { loc: '/word-to-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/word-to-jpg', priority: '0.8', changefreq: 'monthly' },
  { loc: '/word-to-excel', priority: '0.8', changefreq: 'monthly' },
  { loc: '/ppt-to-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/jpg-to-excel', priority: '0.8', changefreq: 'monthly' },
  { loc: '/excel-to-jpg', priority: '0.8', changefreq: 'monthly' },
  { loc: '/excel-to-csv', priority: '0.8', changefreq: 'monthly' },
  { loc: '/csv-to-excel', priority: '0.8', changefreq: 'monthly' },
  { loc: '/excel-to-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/qr-code-generator', priority: '0.8', changefreq: 'monthly' },
  { loc: '/qr-code-scanner', priority: '0.8', changefreq: 'monthly' },
  { loc: '/barcode-scanner', priority: '0.8', changefreq: 'monthly' },
  { loc: '/features', priority: '0.7', changefreq: 'monthly' },
  { loc: '/about', priority: '0.6', changefreq: 'monthly' },
  { loc: '/contact', priority: '0.6', changefreq: 'monthly' },
  { loc: '/privacy', priority: '0.4', changefreq: 'yearly' },
  { loc: '/terms', priority: '0.4', changefreq: 'yearly' },
  { loc: '/blog', priority: '0.7', changefreq: 'daily' },
];

function toAbsolute(u: string): string {
  if (!u) return BASE + '/';
  if (/^https?:\/\//i.test(u)) return u;
  return BASE + (u.startsWith('/') ? u : '/' + u);
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

Deno.serve(async () => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

  const [{ data: posts }, { data: pages }] = await Promise.all([
    supabase
      .from('posts')
      .select('slug, updated_at, published_at, canonical_url')
      .eq('published', true)
      .order('published_at', { ascending: false }),
    supabase
      .from('page_seo')
      .select('path, canonical_url, updated_at')
      // If a robots column exists and blocks indexing, admin can flip it there.
      .order('path', { ascending: true }),
  ]);


  // Map keyed by absolute URL so admin overrides and defaults dedupe cleanly.
  const urls = new Map<
    string,
    { loc: string; lastmod?: string; changefreq: string; priority: string }
  >();

  // Seed with static defaults.
  for (const s of STATIC) {
    const loc = toAbsolute(s.loc);
    urls.set(loc, { loc, changefreq: s.changefreq, priority: s.priority });
    // Localized copies use translated slugs (e.g. /es/unir-pdf).
    const tr = (SLUGS as Record<string, Record<string, string>>)[s.loc];
    if (tr) for (const l of LOCALES) if (tr[l]) {
      const lloc = toAbsolute(`/${l}${tr[l]}`);
      urls.set(lloc, { loc: lloc, changefreq: s.changefreq, priority: s.priority });
    }
  }

  // Admin-managed pages: override canonical target for the same path.
  for (const p of pages ?? []) {
    if (!p?.path) continue;
    const defaultLoc = toAbsolute(p.path);
    const finalLoc = p.canonical_url ? toAbsolute(p.canonical_url) : defaultLoc;
    // Drop the default-path entry if canonical points elsewhere so we don't
    // publish two URLs for the same page.
    if (finalLoc !== defaultLoc) urls.delete(defaultLoc);
    const existing = urls.get(finalLoc);
    const lastmod = p.updated_at ? p.updated_at.split('T')[0] : existing?.lastmod;
    urls.set(finalLoc, {
      loc: finalLoc,
      lastmod,
      changefreq: existing?.changefreq ?? 'monthly',
      priority: existing?.priority ?? '0.7',
    });
  }

  // Blog posts (respect canonical_url override).
  for (const post of posts ?? []) {
    const defaultLoc = `${BASE}/blog/${post.slug}`;
    const loc = post.canonical_url ? toAbsolute(post.canonical_url) : defaultLoc;
    const lm = (post.updated_at ?? post.published_at)?.split('T')[0];
    urls.set(loc, { loc, lastmod: lm, changefreq: 'weekly', priority: '0.6' });
  }

  const body = [...urls.values()]
    .map(
      (u) =>
        `  <url><loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
});
