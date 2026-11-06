// Prerendered meta shells (2026-10-20).
//
// This is a Vite SPA: the server returns dist/index.html — carrying the
// HOMEPAGE title/description — for every route, and each page's own meta
// only appears after JavaScript runs. Crawlers, SEO tools and social
// scrapers that do not run JS therefore saw the home meta on every page.
//
// Fix: after `vite build`, write one static shell per public route to
// dist/<route>/index.html. Each shell is byte-identical to the app entry
// except <title>, description, Open Graph / Twitter title+description,
// og:url and canonical, which are extracted from that route's own page
// component — the same strings its Helmet renders, so shells cannot drift
// from the in-app values. vercel.json holds one explicit rewrite per
// route (on this project rewrites preempt the SPA catch-all — proven by
// the /sitemap.xml rewrite) and is regenerated with --write-vercel.
//
// Fail-safe: a route whose meta cannot be extracted is skipped and keeps
// today's behaviour; nothing here can fail the build.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.advimagetotext.com';
const SKIP = [/^\/admin/, /^\/account/, /^\/auth/, /^\/blog\//, /:/];
// Only real, absolute page routes get shells. Anything else — above all
// the "*" catch-all, whose slice(1) is "" and would overwrite
// dist/index.html itself with the 404 page's meta — is excluded.
const isShellRoute = (route) =>
  route.length > 1 && route.startsWith('/') && !route.includes('*') && !SKIP.some((re) => re.test(route));

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function routeComponents() {
  const app = readFileSync(join(ROOT, 'src/App.tsx'), 'utf8');
  const imports = {};
  const importRes = [
    /import\s+(\w+)\s+from\s+['"](?:@\/|\.\/)pages\/([^'"]+)['"]/g,
    /(\w+)\s*=\s*lazy\(\(\)\s*=>\s*import\(['"](?:@\/|\.\/)pages\/([^'"]+)['"]\)\)/g,
  ];
  for (const re of importRes) {
    for (const m of app.matchAll(re)) {
      const rel = m[2].endsWith('.tsx') ? m[2] : `${m[2]}.tsx`;
      imports[m[1]] = join(ROOT, 'src/pages', rel);
    }
  }
  const map = new Map();
  for (const m of app.matchAll(/<Route\s+path="([^"]+)"\s+element=\{<\s*(\w+)/g)) {
    if (imports[m[2]] && existsSync(imports[m[2]])) map.set(m[1], imports[m[2]]);
  }
  return map;
}

function extractMeta(file) {
  const s = readFileSync(file, 'utf8');
  const pick = (res) => {
    for (const re of res) {
      const m = s.match(re);
      if (m) return decode(m[1].trim());
    }
    return null;
  };
  const title = pick([
    /<title>([^<{][^<]*)<\/title>/,
    /metaTitle="([^"]+)"/,
    /metaTitle=\{`([^`]+)`\}/,
    /metaTitle=\{"([^"]+)"\}/,
  ]);
  const desc = pick([
    /<meta\s+name="description"\s+content="([^"]+)"/,
    /metaDescription="([^"]+)"/,
    /metaDescription=\{`([^`]+)`\}/,
    /metaDescription=\{"([^"]+)"\}/,
  ]);
  return title && desc ? { title, desc } : null;
}

const SLUG_NAMES = JSON.parse(readFileSync(join(ROOT, 'src/i18n/localizedSlugs.json'), 'utf8'));
const englishSlug = (loc, slug) =>
  Object.keys(SLUG_NAMES).find((en) => SLUG_NAMES[en][loc] === slug) ?? slug;
const LOCALE_RE = /^\/(es|fr|pt|ru)(\/.*)?$/;
function routeLocale(route) {
  const m = route.match(LOCALE_RE);
  return m ? m[1] : 'en';
}
function routeSlug(route) {
  const m = route.match(LOCALE_RE);
  return m ? (m[2] ? englishSlug(m[1], m[2]) : '/') : route;
}

// Localized pages keep their copy in src/i18n/copy/<slug>.ts (double-quoted,
// single-line metaTitle/metaDescription per locale block).
function copyMeta(route) {
  const slug = routeSlug(route);
  if (slug === '/') return null;
  const file = join(ROOT, 'src/i18n/copy', `${slug.slice(1)}.ts`);
  if (!existsSync(file)) return null;
  const src = readFileSync(file, 'utf8');
  const locale = routeLocale(route);
  const start = src.search(new RegExp(`^  ${locale}:\\s*\\{`, 'm'));
  if (start < 0) return null;
  const block = src.slice(start, start + 8000);
  const t = block.match(/metaTitle:\s*"([^"]*)"/);
  const d = block.match(/metaDescription:\s*"([^"]*)"/);
  return t && d ? { title: decode(t[1]), desc: decode(d[1]) } : null;
}

function shell(template, route, { title, desc }, cluster, extra) {
  const url = SITE + route;
  let h = template.replace(/<title>[^<]*<\/title>/, `<title>${escText(title)}</title>`);
  const loc = routeLocale(route);
  if (loc !== 'en') h = h.replace(/<html lang="en"/, `<html lang="${loc}"`);
  // The base template carries the HOMEPAGE hreflang cluster statically.
  // Non-home shells must not repeat it (each page advertises only its own
  // family); home-family shells keep the template's copy as-is.
  if (routeSlug(route) !== '/') {
    for (const hp of ['/', '/es', '/fr', '/pt', '/ru']) {
      const href = hp === '/' ? `${SITE}/` : `${SITE}${hp}`;
      const re = new RegExp(
        `\\s*<link rel="alternate" hrefLang="[^"]*" href="${href.replace(/[/.]/g, (c) => '\\' + c)}"\\s*/>`,
        'g'
      );
      h = h.replace(re, '');
    }
  }
  if (cluster && cluster.length > 1 && routeSlug(route) !== '/') {
    const slug = routeSlug(route);
    const alts = cluster
      .map((r) => `    <link rel="alternate" hrefLang="${routeLocale(r)}" href="${SITE}${r}" />`)
      .join('\n');
    h = h.replace(
      '</head>',
      `${alts}\n    <link rel="alternate" hrefLang="x-default" href="${SITE}${slug}" />\n  </head>`
    );
  }
  const setTag = (re, tag) => {
    if (re.test(h)) h = h.replace(re, tag);
    else h = h.replace('</head>', `    ${tag}\n  </head>`);
  };
  setTag(/<meta name="title" content="[^"]*"\s*\/>/, `<meta name="title" content="${escAttr(title)}" />`);
  setTag(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escAttr(desc)}" />`);
  setTag(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escAttr(title)}" />`);
  setTag(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escAttr(desc)}" />`);
  setTag(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${url}" />`);
  setTag(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escAttr(title)}" />`);
  setTag(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escAttr(desc)}" />`);
  setTag(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`);
  // Blog shells mirror BlogPost's Helmet extras (other shells don't need them).
  if (extra) {
    if (extra.ogType) setTag(/<meta property="og:type" content="[^"]*"\s*\/>/, `<meta property="og:type" content="${escAttr(extra.ogType)}" />`);
    if (extra.twitterCard) setTag(/<meta name="twitter:card" content="[^"]*"\s*\/>/, `<meta name="twitter:card" content="${escAttr(extra.twitterCard)}" />`);
    if (extra.image) {
      setTag(/<meta property="og:image" content="[^"]*"\s*\/>/, `<meta property="og:image" content="${escAttr(extra.image)}" />`);
      setTag(/<meta name="twitter:image" content="[^"]*"\s*\/>/, `<meta name="twitter:image" content="${escAttr(extra.image)}" />`);
    }
  }
  return h;
}

try {
  const routes = routeComponents();
  const done = [];
  const blogRoutes = [];
  const writeVercel = process.argv.includes('--write-vercel');
  const distIndex = join(ROOT, 'dist/index.html');

  if (existsSync(distIndex)) {
    const template = readFileSync(distIndex, 'utf8');
    // hreflang families: group shell routes by slug (locale prefixes stripped)
    const families = new Map();
    for (const r of routes.keys()) {
      if (!isShellRoute(r)) continue;
      const slug = routeSlug(r);
      if (!families.has(slug)) families.set(slug, []);
      families.get(slug).push(r);
    }
    for (const [route, file] of routes) {
      if (!isShellRoute(route)) continue;
      const meta = extractMeta(file) || copyMeta(route);
      if (!meta) {
        console.warn(`prerender-meta: SKIP ${route} (meta not found in ${file})`);
        continue;
      }
      const dir = join(ROOT, 'dist', route.slice(1));
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'index.html'), shell(template, route, meta, families.get(routeSlug(route))));
      done.push(route);
    }
    // ---- blog post shells: /blog/<slug> is SKIPped from route shells, so
    // posts served the homepage shell (canonical = homepage). Fetch published
    // posts (anon read; RLS excludes trashed posts once the Trash migration
    // runs) and write one shell per post with the post's OWN canonical +
    // title/description, mirroring BlogPost's Helmet values (meta_title ||
    // title, meta_description || excerpt, canonical_url || self URL).
    // Fail-safe: a failed fetch only warns; posts keep today's behaviour.
    try {
      let envText = '';
      try { envText = readFileSync(join(ROOT, '.env'), 'utf8'); } catch { /* Vercel builds use process.env */ }
      const cleanEnv = (v) => (v ? v.replace(/^['"]|['"]$/g, '') : v);
      const sbUrl = cleanEnv(process.env.VITE_SUPABASE_URL)
        || cleanEnv(envText.match(/VITE_SUPABASE_URL=(\S+)/)?.[1]);
      const sbKey = cleanEnv(process.env.VITE_SUPABASE_PUBLISHABLE_KEY)
        || cleanEnv(envText.match(/VITE_SUPABASE_PUBLISHABLE_KEY=(\S+)/)?.[1]);
      if (sbUrl && sbKey) {
        const res = await fetch(`${sbUrl}/rest/v1/posts?select=slug,title,excerpt,feature_image,meta_title,meta_description,canonical_url&published=eq.true`, {
          headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
        });
        if (res.ok) {
          const posts = await res.json();
          for (const p of posts) {
            const slug = String(p.slug || '').trim();
            if (!slug) continue;
            const title = String(p.meta_title || p.title || '').trim();
            if (!title) continue;
            const desc = String(p.meta_description || p.excerpt || '').trim();
            const route = `/blog/${slug}`;
            let h = shell(template, route, { title, desc }, null, {
              image: p.feature_image || null,
              ogType: 'article',
              twitterCard: 'summary_large_image',
            });
            // Custom stored canonical wins over the self URL (BlogPost rule).
            if (p.canonical_url) {
              const cu = String(p.canonical_url);
              const canonical = cu.startsWith('http') ? cu : SITE + (cu.startsWith('/') ? cu : `/${cu}`);
              h = h.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escAttr(canonical)}" />`);
            }
            const dir = join(ROOT, 'dist', 'blog', slug);
            mkdirSync(dir, { recursive: true });
            writeFileSync(join(dir, 'index.html'), h);
            blogRoutes.push(route);
          }
          console.log(`prerender-meta: ${blogRoutes.length} blog post shells written`);
        } else {
          console.warn('prerender-meta: WARNING — blog post fetch failed; blog shells skipped');
        }
      } else {
        console.warn('prerender-meta: WARNING — no Supabase env; blog shells skipped');
      }
    } catch (e) { console.warn('prerender-meta: blog post shells failed:', e?.message); }
    // Homepage: '/' is excluded from isShellRoute (its vercel rewrite would
    // be a bogus '//index.html'), but it still deserves a static shell —
    // canonical + title/description for non-JS crawlers. The template is
    // already in memory, so overwriting dist/index.html here is safe.
    const homeFile = routes.get('/');
    if (homeFile) {
      const homeMeta = extractMeta(homeFile);
      if (homeMeta) {
        writeFileSync(distIndex, shell(template, '/', homeMeta, families.get('/')));
        console.log('prerender-meta: homepage shell written to dist/index.html');
      } else {
        console.warn('prerender-meta: homepage meta not found — shell skipped');
      }
    }
    console.log(`prerender-meta: ${done.length} route shells written`);
  } else {
    // No dist yet (e.g. --write-vercel before a build): derive the route
    // list from the components alone so vercel.json can still be generated.
    for (const [route, file] of routes) {
      if (!isShellRoute(route)) continue;
      if (extractMeta(file)) done.push(route);
    }
    console.warn('prerender-meta: dist/index.html missing — shells skipped');
  }

  // ---- sitemap.xml: generated every build (supersedes the Supabase feed) ----
  if (existsSync(distIndex)) {
    const fam = new Map();
    for (const r of done) {
      const slug = routeSlug(r);
      if (!fam.has(slug)) fam.set(slug, slug === '/' ? ['/'] : []);
      fam.get(slug).push(r);
    }
    const prio = (r) => {
      if (r === '/') return '1.0';
      if (/^\/(es|fr|pt|ru)$/.test(r)) return '0.8';
      if (r === '/blog') return '0.7';
      if (r.startsWith('/blog/')) return '0.6';
      return r.includes('-') ? '0.9' : '0.6';
    };
    const freq = (r) => (r === '/' || r === '/blog' ? 'daily' : 'monthly');
    const urlEntry = (loc, cluster) => {
      let x = `  <url>\n    <loc>${SITE}${loc}</loc>\n`;
      if (cluster && cluster.length > 1) {
        for (const r of cluster)
          x += `    <xhtml:link rel="alternate" hreflang="${routeLocale(r)}" href="${SITE}${r}"/>\n`;
        x += `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${routeSlug(loc)}"/>\n`;
      }
      return x + `    <changefreq>${freq(loc)}</changefreq>\n    <priority>${prio(loc)}</priority>\n  </url>`;
    };
    const entries = [urlEntry('/', fam.get('/'))];
    for (const r of [...done].sort()) entries.push(urlEntry(r, fam.get(routeSlug(r))));
    // Blog posts via the public posts table (anon read). There is NO fake
    // fallback: a failed fetch must never publish invented URLs (2026-10-26
    // lesson: quoted .env values broke the fetch and the sitemap silently
    // listed /blog/1,2,3 while omitting the only real post).
    let postSlugs = [];
    const cleanEnv = (v) => (v ? v.replace(/^['"]|['"]$/g, '') : v);
    try {
      let envText = '';
      try { envText = readFileSync(join(ROOT, '.env'), 'utf8'); } catch { /* Vercel builds use process.env */ }
      const sbUrl = cleanEnv(process.env.VITE_SUPABASE_URL)
        || cleanEnv(envText.match(/VITE_SUPABASE_URL=(\S+)/)?.[1]);
      const sbKey = cleanEnv(process.env.VITE_SUPABASE_PUBLISHABLE_KEY)
        || cleanEnv(envText.match(/VITE_SUPABASE_PUBLISHABLE_KEY=(\S+)/)?.[1]);
      if (sbUrl && sbKey) {
        const res = await fetch(`${sbUrl}/rest/v1/posts?select=slug&published=eq.true`, {
          headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
        });
        if (res.ok) {
          const rows = await res.json();
          const slugs = rows.map((x) => x.slug).filter(Boolean).map(String);
          if (slugs.length) postSlugs = slugs;
        }
      }
      if (!postSlugs.length) console.warn('prerender-meta: WARNING — no blog post slugs fetched; sitemap omits blog posts');
    } catch (e) { console.warn('prerender-meta: blog post fetch failed:', e?.message); }
    for (const slug of postSlugs) entries.push(urlEntry(`/blog/${slug}`, null));
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
    writeFileSync(join(ROOT, 'dist', 'sitemap.xml'), xml);
    console.log(`prerender-meta: sitemap.xml written (${entries.length} urls)`);

    // ---- PWA service-worker precache ----
    // VitePWA generates dist/sw.js DURING `vite build`, before this script
    // writes the per-route shells — so the SW precache manifest contains
    // only the homepage shell + assets. The SW's navigation fallback then
    // serves the homepage shell for EVERY page, and the SPA appends the
    // page's own canonical on top: the rendered DOM ends up with TWO
    // canonicals (homepage first, page second) — exactly what SEO tools
    // report on tool pages. Append every shell (route + blog) with an MD5
    // revision so the precache route (directoryIndex) serves the page's own
    // shell. Idempotent: re-runs skip entries already present. Fail-safe:
    // any unexpected SW format warns and leaves the file untouched.
    try {
      const swPath = join(ROOT, 'dist', 'sw.js');
      if (existsSync(swPath)) {
        const sw = readFileSync(swPath, 'utf8');
        const md5 = (p) => createHash('md5').update(readFileSync(p)).digest('hex');
        const shellRels = [...done, ...blogRoutes]
          .filter((r) => r !== '/')
          .map((r) => `${r.slice(1)}/index.html`);
        const missing = shellRels.filter((rel) => {
          const full = join(ROOT, 'dist', rel);
          return existsSync(full) && !sw.includes(`"${rel}"`);
        });
        let next = sw;
        let added = 0;
        if (missing.length) {
          const add = missing.map((rel) => `{url:"${rel}",revision:"${md5(join(ROOT, 'dist', rel))}"}`).join(',');
          // Generated form: precacheAndRoute([...], {}) — the manifest array
          // closes with `],` before the options object, not `])`.
          const m = next.match(/precacheAndRoute\(\[(.*?)\]\s*,/s);
          if (m) { next = next.replace(m[0], `precacheAndRoute([${m[1]},${add}],`); added = missing.length; }
          else console.warn('prerender-meta: WARNING — sw.js precache format unrecognized; shells not added');
        }
        // The homepage shell (dist/index.html) is overwritten by this script
        // AFTER the SW was generated, so its precached revision is stale —
        // refresh it so SW updates track the final shell content.
        const homeFull = join(ROOT, 'dist', 'index.html');
        if (existsSync(homeFull)) {
          const homeHash = md5(homeFull);
          next = next.replace(/(\{url:"index\.html",revision:")[^"]*(")}/, `$1${homeHash}$2}`);
        }
        if (next !== sw) {
          writeFileSync(swPath, next);
          console.log(`prerender-meta: sw.js precache +${added} shell entries (homepage revision refreshed)`);
        }
      }
    } catch (e) { console.warn('prerender-meta: sw precache update failed (build continues):', e?.message); }
  }

  if (writeVercel) {
    const vpath = join(ROOT, 'vercel.json');
    const v = JSON.parse(readFileSync(vpath, 'utf8'));
    // Any rewrite pointing at a per-route shell file is regenerated below
    // (including a bogus "*/index.html" left by an early run) — the SPA
    // catch-all (destination exactly "/index.html") is kept.
    const isShellRewrite = (r) =>
      !!r.destination && r.destination.endsWith('/index.html') && r.destination !== '/index.html';
    const kept = (v.rewrites || []).filter((r) => !isShellRewrite(r));
    const catchAllIdx = kept.findIndex((r) => r.destination === '/index.html');
    const shellRewrites = [...done, ...blogRoutes].sort().map((route) => ({
      source: route,
      destination: `${route}/index.html`,
    }));
    if (catchAllIdx >= 0) kept.splice(catchAllIdx, 0, ...shellRewrites);
    else kept.push(...shellRewrites);
    v.rewrites = kept;
    writeFileSync(vpath, JSON.stringify(v, null, 2) + '\n');
    console.log(`prerender-meta: vercel.json updated (${shellRewrites.length} shell rewrites)`);
  }
} catch (err) {
  // Never fail the build over meta shells.
  console.error('prerender-meta: failed (build continues):', err);
}
