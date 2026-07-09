// SEO audit edge function.
// Fetches a URL server-side (bypassing CORS) with a Googlebot-like UA and
// returns the parsed head metadata that non-JS crawlers actually see
// (title, description, canonical, og:*, twitter:*, robots, JSON-LD, hreflang).
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const UA =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

interface MetaTag {
  name: string;
  content: string;
}

function extractHead(html: string) {
  const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  const head = headMatch ? headMatch[1] : html;

  const title = (head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();

  const metas: MetaTag[] = [];
  const metaRe = /<meta\b([^>]*)\/?>/gi;
  let m: RegExpExecArray | null;
  while ((m = metaRe.exec(head))) {
    const attrs = m[1];
    const name =
      /(?:^|\s)name\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ??
      /(?:^|\s)property\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ??
      /(?:^|\s)http-equiv\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ??
      "";
    const content =
      /(?:^|\s)content\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? "";
    if (name) metas.push({ name, content });
  }

  const links: MetaTag[] = [];
  const linkRe = /<link\b([^>]*)\/?>/gi;
  while ((m = linkRe.exec(head))) {
    const attrs = m[1];
    const rel = /(?:^|\s)rel\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ?? "";
    const href = /(?:^|\s)href\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ?? "";
    const hreflang =
      /(?:^|\s)hreflang\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ?? "";
    if (rel) links.push({ name: hreflang ? `${rel} (${hreflang})` : rel, content: href });
  }

  const jsonLd: any[] = [];
  const ldRe =
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  while ((m = ldRe.exec(head))) {
    try {
      jsonLd.push(JSON.parse(m[1].trim()));
    } catch {
      jsonLd.push({ _raw: m[1].trim().slice(0, 300), _parseError: true });
    }
  }

  const pick = (n: string) => metas.find((x) => x.name.toLowerCase() === n.toLowerCase())?.content ?? null;
  const canonical = links.find((l) => l.name.toLowerCase().startsWith("canonical"))?.content ?? null;

  return {
    title: title || null,
    description: pick("description"),
    robots: pick("robots"),
    canonical,
    og: {
      title: pick("og:title"),
      description: pick("og:description"),
      url: pick("og:url"),
      type: pick("og:type"),
      image: pick("og:image"),
      site_name: pick("og:site_name"),
    },
    twitter: {
      card: pick("twitter:card"),
      title: pick("twitter:title"),
      description: pick("twitter:description"),
      image: pick("twitter:image"),
      site: pick("twitter:site"),
    },
    hreflang: links.filter((l) => l.name.toLowerCase().startsWith("alternate (")),
    all_meta: metas,
    all_links: links,
    json_ld: jsonLd,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const { url } = await req.json();
    if (!url || typeof url !== "string") {
      return new Response(JSON.stringify({ error: "url required" }), {
        status: 400,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    let target: URL;
    try { target = new URL(url); } catch {
      return new Response(JSON.stringify({ error: "invalid url" }), {
        status: 400, headers: { ...CORS, "Content-Type": "application/json" },
      });
    }
    if (!/^https?:$/.test(target.protocol)) {
      return new Response(JSON.stringify({ error: "only http/https allowed" }), {
        status: 400, headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    const started = Date.now();
    const res = await fetch(target.toString(), {
      headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" },
      redirect: "follow",
    });
    const html = await res.text();
    const elapsed_ms = Date.now() - started;

    const parsed = extractHead(html);

    return new Response(
      JSON.stringify({
        request_url: url,
        final_url: res.url,
        status: res.status,
        content_type: res.headers.get("content-type"),
        elapsed_ms,
        html_bytes: html.length,
        head: parsed,
      }),
      { headers: { ...CORS, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message ?? String(e) }), {
      status: 500, headers: { ...CORS, "Content-Type": "application/json" },
    });
  }
});
