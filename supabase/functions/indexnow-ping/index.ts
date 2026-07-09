import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const KEY = Deno.env.get('INDEXNOW_KEY')!;
const HOST = 'www.advimagetotext.com';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { urls } = await req.json();
    if (!Array.isArray(urls) || urls.length === 0) {
      return new Response(JSON.stringify({ error: 'urls[] required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const body = { host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: urls };
    const endpoints = [
      'https://api.indexnow.org/indexnow',
      'https://www.bing.com/indexnow',
      'https://yandex.com/indexnow',
      'https://searchadvisor.naver.com/indexnow',
    ];
    const results = await Promise.allSettled(
      endpoints.map((u) =>
        fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
          .then((r) => ({ endpoint: u, status: r.status }))
      ),
    );
    // Also ping Google sitemap
    await fetch(`https://www.google.com/ping?sitemap=https://${HOST}/sitemap.xml`).catch(() => {});
    return new Response(JSON.stringify({ ok: true, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
