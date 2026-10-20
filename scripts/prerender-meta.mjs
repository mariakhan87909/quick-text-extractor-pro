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

function shell(template, route, { title, desc }) {
  const url = SITE + route;
  let h = template.replace(/<title>[^<]*<\/title>/, `<title>${escText(title)}</title>`);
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
  return h;
}

try {
  const routes = routeComponents();
  const done = [];
  const writeVercel = process.argv.includes('--write-vercel');
  const distIndex = join(ROOT, 'dist/index.html');

  if (existsSync(distIndex)) {
    const template = readFileSync(distIndex, 'utf8');
    for (const [route, file] of routes) {
      if (!isShellRoute(route)) continue;
      const meta = extractMeta(file);
      if (!meta) {
        console.warn(`prerender-meta: SKIP ${route} (meta not found in ${file})`);
        continue;
      }
      const dir = join(ROOT, 'dist', route.slice(1));
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'index.html'), shell(template, route, meta));
      done.push(route);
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
    const shellRewrites = done.sort().map((route) => ({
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
