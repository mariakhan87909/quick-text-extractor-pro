import React, { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Search, Loader2, CheckCircle2, AlertTriangle, XCircle, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { SITE_URL } from "@/lib/site";

interface AuditResult {
  request_url: string;
  final_url: string;
  status: number;
  content_type: string | null;
  elapsed_ms: number;
  html_bytes: number;
  head: {
    title: string | null;
    description: string | null;
    robots: string | null;
    canonical: string | null;
    og: Record<string, string | null>;
    twitter: Record<string, string | null>;
    hreflang: { name: string; content: string }[];
    all_meta: { name: string; content: string }[];
    all_links: { name: string; content: string }[];
    json_ld: any[];
  };
}

const Row = ({ label, value, ok, warn, hint }: { label: string; value: string | null | undefined; ok?: boolean; warn?: boolean; hint?: string }) => {
  const Icon = ok ? CheckCircle2 : warn ? AlertTriangle : value ? CheckCircle2 : XCircle;
  const color = ok ? "text-green-600" : warn ? "text-amber-500" : value ? "text-green-600" : "text-red-500";
  return (
    <div className="flex items-start gap-3 py-2 border-b last:border-0">
      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${color}`} />
      <div className="flex-1 min-w-0">
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        <div className="text-sm break-all">{value || <span className="text-muted-foreground italic">— not set —</span>}</div>
        {hint && <div className="text-[11px] text-muted-foreground mt-0.5">{hint}</div>}
      </div>
      {value && (
        <button
          onClick={() => { navigator.clipboard.writeText(value); toast.success("Copied"); }}
          className="p-1 rounded hover:bg-muted shrink-0"
          title="Copy"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

function Inner() {
  const [url, setUrl] = useState(SITE_URL + "/");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    const { data, error } = await supabase.functions.invoke("seo-audit", { body: { url: url.trim() } });
    setLoading(false);
    if (error) { setError(error.message); return; }
    if ((data as any)?.error) { setError((data as any).error); return; }
    setResult(data as AuditResult);
  };

  const quick = (path: string) => setUrl(SITE_URL + path);

  const h = result?.head;
  const titleLen = h?.title?.length ?? 0;
  const descLen = h?.description?.length ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-2">
            <Link to="/admin"><Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4 mr-1" />Back</Button></Link>
            <h1 className="text-lg font-bold">Admin · SEO Audit</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 max-w-4xl space-y-6">
        <div className="border rounded-lg p-4 bg-muted/20 space-y-3">
          <Label className="text-xs">URL to audit</Label>
          <div className="flex gap-2">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.advimagetotext.com/…"
              onKeyDown={(e) => e.key === "Enter" && run()}
            />
            <Button onClick={run} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Search className="h-4 w-4 mr-1" />}
              Audit
            </Button>
          </div>
          <div className="flex flex-wrap gap-1">
            {["/", "/features", "/about", "/pdf-to-word", "/blog"].map(p => (
              <button key={p} onClick={() => quick(p)} className="text-[11px] px-2 py-0.5 rounded border hover:bg-muted">{p}</button>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Fetches the URL with a Googlebot User-Agent from the server and parses the static HTML — same as <code>view-source:</code> and what crawlers see. Client-side (Helmet-injected) tags won't appear here for JS-only SPAs.
          </p>
        </div>

        {error && (
          <div className="border border-destructive/40 bg-destructive/5 text-destructive text-sm rounded-lg p-3">
            {error}
          </div>
        )}

        {result && h && (
          <>
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
                <h2 className="font-semibold">Response</h2>
                <a href={result.final_url} target="_blank" rel="noreferrer" className="text-xs text-primary underline flex items-center gap-1">
                  Open <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div><div className="text-xs text-muted-foreground">Status</div><div className={result.status >= 200 && result.status < 300 ? "text-green-600 font-medium" : "text-red-600 font-medium"}>{result.status}</div></div>
                <div><div className="text-xs text-muted-foreground">Time</div><div>{result.elapsed_ms} ms</div></div>
                <div><div className="text-xs text-muted-foreground">HTML size</div><div>{(result.html_bytes / 1024).toFixed(1)} KB</div></div>
                <div className="col-span-2 md:col-span-1"><div className="text-xs text-muted-foreground">Content-Type</div><div className="truncate">{result.content_type ?? "—"}</div></div>
              </div>
              {result.final_url !== result.request_url && (
                <div className="mt-2 text-xs text-amber-600">
                  Redirected → <span className="break-all">{result.final_url}</span>
                </div>
              )}
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-2">Core tags</h2>
              <Row label="Title" value={h.title} warn={titleLen > 60 || (titleLen > 0 && titleLen < 20)} hint={h.title ? `${titleLen} chars${titleLen > 60 ? " · too long (>60)" : titleLen < 20 ? " · short (<20)" : ""}` : "Missing"} />
              <Row label="Meta description" value={h.description} warn={descLen > 160 || (descLen > 0 && descLen < 50)} hint={h.description ? `${descLen} chars${descLen > 160 ? " · too long (>160)" : descLen < 50 ? " · short (<50)" : ""}` : "Missing"} />
              <Row label="Canonical" value={h.canonical} hint={h.canonical && !/^https?:\/\//.test(h.canonical) ? "Should be an absolute https URL" : undefined} warn={!!h.canonical && !/^https?:\/\//.test(h.canonical)} />
              <Row label="Robots" value={h.robots} warn={/noindex/i.test(h.robots || "")} hint={/noindex/i.test(h.robots || "") ? "This page is set to NOINDEX" : undefined} />
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-2">Open Graph</h2>
              <Row label="og:title" value={h.og.title} />
              <Row label="og:description" value={h.og.description} />
              <Row label="og:url" value={h.og.url} />
              <Row label="og:type" value={h.og.type} />
              <Row label="og:image" value={h.og.image} />
              <Row label="og:site_name" value={h.og.site_name} />
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold mb-2">Twitter / X</h2>
              <Row label="twitter:card" value={h.twitter.card} />
              <Row label="twitter:title" value={h.twitter.title} />
              <Row label="twitter:description" value={h.twitter.description} />
              <Row label="twitter:image" value={h.twitter.image} />
              <Row label="twitter:site" value={h.twitter.site} />
            </div>

            {h.hreflang.length > 0 && (
              <div className="border rounded-lg p-4">
                <h2 className="font-semibold mb-2">hreflang ({h.hreflang.length})</h2>
                {h.hreflang.map((x, i) => (
                  <div key={i} className="flex items-center justify-between py-1 text-sm border-b last:border-0">
                    <code className="text-xs">{x.name}</code>
                    <span className="text-xs text-muted-foreground break-all ml-2">{x.content}</span>
                  </div>
                ))}
              </div>
            )}

            {h.json_ld.length > 0 && (
              <div className="border rounded-lg p-4">
                <h2 className="font-semibold mb-2">JSON-LD ({h.json_ld.length})</h2>
                {h.json_ld.map((ld, i) => (
                  <pre key={i} className="text-[11px] bg-muted/40 p-2 rounded overflow-auto max-h-64 border mb-2 last:mb-0">{JSON.stringify(ld, null, 2)}</pre>
                ))}
              </div>
            )}

            <details className="border rounded-lg p-4">
              <summary className="font-semibold cursor-pointer">All raw meta ({h.all_meta.length}) & link ({h.all_links.length}) tags</summary>
              <div className="mt-3 space-y-3">
                <div>
                  <div className="text-xs font-medium text-muted-foreground mb-1">meta</div>
                  <pre className="text-[11px] bg-muted/40 p-2 rounded overflow-auto max-h-64 border">
{h.all_meta.map(m => `${m.name.padEnd(28)}  ${m.content}`).join("\n")}
                  </pre>
                </div>
                <div>
                  <div className="text-xs font-medium text-muted-foreground mb-1">link</div>
                  <pre className="text-[11px] bg-muted/40 p-2 rounded overflow-auto max-h-64 border">
{h.all_links.map(l => `${l.name.padEnd(28)}  ${l.content}`).join("\n")}
                  </pre>
                </div>
              </div>
            </details>
          </>
        )}
      </main>
    </div>
  );
}

export default function AdminSeoAudit() {
  return <AdminGuard><Inner /></AdminGuard>;
}
