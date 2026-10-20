import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Eye, EyeOff, FlaskConical, Loader2, Save, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { BUILT_IN_DEFAULTS } from "@/lib/apiSettings";

// Per-API admin controls (user request 2026-10-20): each external API can
// be switched on/off and its key (Azure: endpoint + key) edited here.
// Saved into admin_settings.api_providers (jsonb). Anything left unsaved
// falls back to the keys baked into the app (src/lib/*Config.ts), and an
// empty key field never erases a built-in key.

type ProviderId = "ocrspace" | "azure" | "googleVision" | "cloudConvert";

interface ProviderState {
  enabled: boolean;
  apiKey: string;
  endpoint: string;
  source: "saved" | "builtin";
}

interface ProviderMeta {
  title: string;
  desc: string;
  keyLabel: string;
  needsEndpoint?: boolean;
}

const PROVIDERS: Record<ProviderId, ProviderMeta> = {
  googleVision: {
    title: "Google Cloud Vision",
    desc: "OCR order #1 — DOCUMENT_TEXT_DETECTION. Best on random link IDs. Only use a key restricted to this site's referrers + the Vision API.",
    keyLabel: "API key",
  },
  azure: {
    title: "Azure AI Vision (Read OCR)",
    desc: "OCR order #2 — Microsoft's Read OCR. Free F0 tier: 5,000 transactions/month, 20/minute. Create a Computer Vision (F0) resource in Azure Portal and paste its endpoint + key.",
    keyLabel: "Subscription key",
    needsEndpoint: true,
  },
  ocrspace: {
    title: "OCR.space",
    desc: "OCR order #3 — strong on links and look-alike glyphs (S/5, O/0). Free tier, ~1MB image limit.",
    keyLabel: "API key",
  },
  cloudConvert: {
    title: "CloudConvert — PDF to Word",
    desc: "Cloud PDF → DOCX conversion (not OCR). Credit-based (~4 credits per conversion). When off or failing, the built-in local converter takes over automatically.",
    keyLabel: "API key",
  },
};

const ORDER: ProviderId[] = ["googleVision", "azure", "ocrspace", "cloudConvert"];

const SETUP_SQL = `alter table public.admin_settings
  add column if not exists api_providers jsonb not null default '{}'::jsonb;`;

const makeTestBlob = (): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 160;
    const ctx = c.getContext("2d");
    if (!ctx) return reject(new Error("Canvas unavailable"));
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 640, 160);
    ctx.fillStyle = "#000000";
    ctx.font = "bold 64px Arial";
    ctx.fillText("Hello 123", 30, 100);
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create the test image"))), "image/png");
  });

const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });

type TestResult = { state: "idle" | "testing" | "ok" | "fail"; message: string };

function Inner() {
  const [loading, setLoading] = useState(true);
  const [setupNeeded, setSetupNeeded] = useState(false);
  const [providers, setProviders] = useState<Record<ProviderId, ProviderState> | null>(null);
  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [tests, setTests] = useState<Record<string, TestResult>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("admin_settings")
        .select("api_providers")
        .eq("id", 1)
        .maybeSingle();
      if (error) {
        setSetupNeeded(true);
        setLoading(false);
        return;
      }
      const raw = (data?.api_providers ?? {}) as Record<string, any>;
      const next = {} as Record<ProviderId, ProviderState>;
      ORDER.forEach((id) => {
        const r = raw?.[id];
        const base = BUILT_IN_DEFAULTS[id];
        next[id] = {
          enabled: typeof r?.enabled === "boolean" ? r.enabled : base.enabled,
          apiKey: typeof r?.apiKey === "string" && r.apiKey.trim() ? r.apiKey : base.apiKey,
          endpoint:
            typeof r?.endpoint === "string" && r.endpoint.trim() ? r.endpoint : base.endpoint || "",
          source: r ? "saved" : "builtin",
        };
      });
      setProviders(next);
      setLoading(false);
    })();
  }, []);

  const patch = (id: ProviderId, part: Partial<ProviderState>) =>
    setProviders((prev) => (prev ? { ...prev, [id]: { ...prev[id], ...part } } : prev));

  const save = async () => {
    if (!providers) return;
    setSaving(true);
    const payload: Record<string, { enabled: boolean; apiKey: string; endpoint?: string }> = {};
    ORDER.forEach((id) => {
      const p = providers[id];
      payload[id] = { enabled: p.enabled, apiKey: p.apiKey.trim() };
      if (PROVIDERS[id].needsEndpoint) payload[id].endpoint = p.endpoint.trim();
    });
    const { error } = await supabase.from("admin_settings").update({ api_providers: payload }).eq("id", 1);
    setSaving(false);
    if (error) {
      setSetupNeeded(true);
      toast.error("Save failed — the api_providers column is missing. Run the one-time SQL below first.");
      return;
    }
    setProviders((prev) => {
      if (!prev) return prev;
      const out = {} as Record<ProviderId, ProviderState>;
      ORDER.forEach((id) => (out[id] = { ...prev[id], source: "saved" }));
      return out;
    });
    toast.success("API settings saved — the site picks them up on the next page load.");
  };

  const setTest = (id: ProviderId, t: TestResult) => setTests((prev) => ({ ...prev, [id]: t }));

  const runTest = async (id: ProviderId) => {
    if (!providers) return;
    const p = providers[id];
    const key = p.apiKey.trim();
    if (!key) return setTest(id, { state: "fail", message: "No key entered yet." });
    if (PROVIDERS[id].needsEndpoint && !p.endpoint.trim())
      return setTest(id, { state: "fail", message: "No endpoint entered yet." });
    setTest(id, { state: "testing", message: "Testing…" });
    try {
      let message = "";
      if (id === "cloudConvert") {
        const resp = await fetch("https://api.cloudconvert.com/v2/users/me", {
          headers: { Authorization: `Bearer ${key}` },
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const j = await resp.json();
        message = `Working — credits left: ${j?.data?.credits ?? "?"}.`;
      } else {
        const blob = await makeTestBlob();
        let text = "";
        if (id === "ocrspace") {
          const form = new FormData();
          form.append("apikey", key);
          form.append("base64Image", await blobToDataUrl(blob));
          form.append("OCREngine", "2");
          form.append("scale", "true");
          const resp = await fetch("https://api.ocr.space/parse/image", { method: "POST", body: form });
          const j = await resp.json();
          if (!resp.ok || j?.IsErroredOnProcessing)
            throw new Error(j?.ErrorMessage?.[0] || `HTTP ${resp.status}`);
          text = j?.ParsedResults?.[0]?.ParsedText || "";
        } else if (id === "azure") {
          const endpoint = p.endpoint.trim().replace(/\/+$/, "");
          const resp = await fetch(
            `${endpoint}/computervision/imageanalysis:analyze?api-version=2024-02-01&features=read`,
            {
              method: "POST",
              headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/octet-stream" },
              body: blob,
            }
          );
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const j = await resp.json();
          const lines: string[] = [];
          for (const b of j?.readResult?.blocks || [])
            for (const l of b?.lines || []) if (l?.text) lines.push(l.text);
          text = lines.join(" ");
        } else {
          const dataUrl = await blobToDataUrl(blob);
          const content = dataUrl.replace(/^data:[^;]+;base64,/, "");
          const resp = await fetch(
            `https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                requests: [
                  { image: { content }, features: [{ type: "DOCUMENT_TEXT_DETECTION" }] },
                ],
              }),
            }
          );
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const j = await resp.json();
          text = j?.responses?.[0]?.fullTextAnnotation?.text || "";
        }
        if (!/hello/i.test(text)) throw new Error(`Key responded but read unexpected text: "${text.slice(0, 40)}"`);
        message = `Working — test image read correctly: "${text.trim().slice(0, 40)}".`;
      }
      setTest(id, { state: "ok", message });
    } catch (e) {
      setTest(id, { state: "fail", message: e instanceof Error ? e.message : "Test failed" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="flex items-center justify-between mb-2">
          <Link to="/admin" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <Button onClick={save} disabled={saving || loading || !providers} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save all settings
          </Button>
        </div>

        <h1 className="text-2xl font-bold text-foreground mb-1">API Providers</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Switch each API on/off and edit its key here. OCR order: Google Vision → Azure → OCR.space →
          built-in server → local engine. A provider only runs when it is ON and has a key; any failure
          silently falls through to the next one, so the tools never break. Settings apply on the next
          page load. Keys are used from the visitor's browser (like the Supabase publishable key) — prefer
          free-tier / restricted keys.
        </p>

        {setupNeeded && (
          <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-4 mb-6">
            <p className="text-sm font-semibold text-foreground mb-1">One-time setup needed</p>
            <p className="text-sm text-muted-foreground mb-3">
              The <code>api_providers</code> column does not exist yet, so settings cannot be saved. Run
              this once in Supabase → SQL Editor → New query, then reload this page:
            </p>
            <div className="flex items-start gap-2">
              <pre className="flex-1 overflow-auto rounded-md bg-background border border-border p-3 text-xs">{SETUP_SQL}</pre>
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  navigator.clipboard.writeText(SETUP_SQL);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading settings…
          </div>
        ) : (
          <div className="space-y-4">
            {ORDER.map((id) => {
              const meta = PROVIDERS[id];
              const p = providers?.[id];
              if (!p) return null;
              const t = tests[id];
              return (
                <div key={id} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <h2 className="text-base font-semibold text-foreground">{meta.title}</h2>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {p.source === "saved" ? "Saved in panel" : "Built-in default"}
                      </span>
                      <Switch checked={p.enabled} onCheckedChange={(v) => patch(id, { enabled: v })} />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{meta.desc}</p>

                  {meta.needsEndpoint && (
                    <div className="mb-3">
                      <Label className="text-xs">Endpoint</Label>
                      <Input
                        value={p.endpoint}
                        onChange={(e) => patch(id, { endpoint: e.target.value })}
                        placeholder="https://your-resource.cognitiveservices.azure.com"
                        className="mt-1 font-mono text-xs"
                      />
                    </div>
                  )}

                  <div>
                    <Label className="text-xs">{meta.keyLabel}</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        type={showKey[id] ? "text" : "password"}
                        value={p.apiKey}
                        onChange={(e) => patch(id, { apiKey: e.target.value })}
                        placeholder="Paste key…"
                        className="font-mono text-xs"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowKey((prev) => ({ ...prev, [id]: !prev[id] }))}
                      >
                        {showKey[id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button variant="outline" onClick={() => runTest(id)} disabled={t?.state === "testing"} className="gap-2 shrink-0">
                        {t?.state === "testing" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />}
                        Test
                      </Button>
                    </div>
                  </div>

                  {t && t.state !== "idle" && (
                    <p className={`mt-3 text-xs ${t.state === "ok" ? "text-emerald-600 dark:text-emerald-400" : t.state === "fail" ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`}>
                      {t.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminApis() {
  return (
    <AdminGuard>
      <Inner />
    </AdminGuard>
  );
}
