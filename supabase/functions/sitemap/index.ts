import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const BASE = 'https://www.advimagetotext.com';

const STATIC: Array<{ loc: string; priority: string; changefreq: string }> = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/es', priority: '0.9', changefreq: 'weekly' },
  { loc: '/fr', priority: '0.9', changefreq: 'weekly' },
  { loc: '/ru', priority: '0.9', changefreq: 'weekly' },
  { loc: '/pt', priority: '0.9', changefreq: 'weekly' },
  { loc: '/pdf-to-text', priority: '0.8', changefreq: 'monthly' },
  { loc: '/image-to-pdf', priority: '0.8', changefreq: 'monthly' },
  { loc: '/pdf-to-image', priority: '0.8', changefreq: 'monthly' },
  { loc: '/pdf-to-word', priority: '0.8', changefreq: 'monthly' },
  { loc: '/features', priority: '0.7', changefreq: 'monthly' },
  { loc: '/about', priority: '0.6', changefreq: 'monthly' },
  { loc: '/contact', priority: '0.6', changefreq: 'monthly' },
  { loc: '/privacy', priority: '0.4', changefreq: 'yearly' },
  { loc: '/blog', priority: '0.7', changefreq: 'daily' },
];

Deno.serve(async () => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);
  const { data: posts } = await supabase
    .from('posts')
    .select('slug, updated_at, published_at')
    .eq('published', true)
    .order('published_at', { ascending: false });

  const today = new Date().toISOString().split('T')[0];
  const urls: string[] = [];

  for (const s of STATIC) {
    urls.push(`  <url><loc>${BASE}${s.loc}</loc><lastmod>${today}</lastmod><changefreq>${s.changefreq}</changefreq><priority>${s.priority}</priority></url>`);
  }
  for (const p of posts ?? []) {
    const lm = (p.updated_at ?? p.published_at ?? today).split('T')[0];
    urls.push(`  <url><loc>${BASE}/blog/${p.slug}</loc><lastmod>${lm}</lastmod><changefreq>weekly</changefreq><priority>0.6</priority></url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
});
