import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Trash2, Pencil, Save, X, ExternalLink, Upload, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { uploadPostImage } from "@/components/RichEditor";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { SITE_ROUTES, routeLabel } from "@/lib/siteRoutes";

interface PageSeo {
  id: string;
  path: string;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  og_image: string | null;
  robots: string | null;
  keywords: string | null;
  updated_at: string;
}

/** Languages managed in Page SEO. English has no URL prefix; the rest live under /{code}. */
const LOCALE_TABS = [
  { code: "en", label: "English", prefix: "" },
  { code: "es", label: "Español", prefix: "/es" },
  { code: "fr", label: "Français", prefix: "/fr" },
  { code: "pt", label: "Português", prefix: "/pt" },
  { code: "ru", label: "Русский", prefix: "/ru" },
] as const;

type LocaleCode = (typeof LOCALE_TABS)[number]["code"];

const LOCALE_PREFIXES: string[] = LOCALE_TABS.filter((t) => t.prefix !== "").map((t) => t.prefix);

/** Which language tab a stored path belongs to (paths without a prefix count as English). */
const pathLocale = (path: string): LocaleCode => {
  for (const p of LOCALE_PREFIXES) {
    if (path === p || path.startsWith(p + "/")) return p.slice(1) as LocaleCode;
  }
  return "en";
};

/**
 * Base routes that have a page in every language (verified against the live
 * sitemap): every site route except the homepage itself, /blog (posts are
 * managed in the post editor), /account (not a public SEO page), and the
 * language homepages (which are the tab roots themselves).
 */
const LOCALIZABLE_BASE_PATHS = SITE_ROUTES.map((r) => r.path).filter(
  (p) => p !== "/" && p !== "/blog" && p !== "/account" && !LOCALE_PREFIXES.includes(p),
);

/** Full page set for one language tab: English keeps its own routes; other languages get home + prefixed routes. */
const localePaths = (prefix: string): string[] =>
  prefix === ""
    ? SITE_ROUTES.map((r) => r.path).filter((p) => pathLocale(p) === "en")
    : [prefix, ...LOCALIZABLE_BASE_PATHS.map((p) => prefix + p)];

/** Friendly label for a row: base page label plus the language for non-English rows. */
const labelFor = (path: string) => {
  const loc = pathLocale(path);
  const base = loc === "en" ? path : path.slice(("/" + loc).length);
  return { label: routeLabel(base), loc };
};


const empty: Partial<PageSeo> = {
  path: "", meta_title: "", meta_description: "", canonical_url: "", og_image: "", robots: "", keywords: "",
};

function Inner() {
  const [rows, setRows] = useState<PageSeo[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<LocaleCode>("en");
  const activePrefix = LOCALE_TABS.find((t) => t.code === activeTab)?.prefix ?? "";
  const visibleRows = rows.filter((r) => pathLocale(r.path) === activeTab);
  const [editId, setEditId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<Partial<PageSeo>>(empty);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [syncing, setSyncing] = useState(false);

  const fetchRows = async () => {
    const { data, error } = await supabase.from("page_seo").select("*").order("path");
    if (error) toast.error(error.message);
    const list = (data as PageSeo[]) ?? [];
    setRows(list);
    return list;
  };

  /** Auto-add any page of the given language tab that isn't in Page SEO yet. */
  const syncRoutes = async (prefix: string, silent = false) => {
    setSyncing(true);
    try {
      const existing = await fetchRows();
      const have = new Set(existing.map((r) => r.path));
      const missing = localePaths(prefix).filter((p) => !have.has(p));
      if (missing.length === 0) {
        if (!silent) toast.success("All pages already in sync");
        return;
      }
      const { error } = await supabase
        .from("page_seo")
        .insert(missing.map((path) => ({ path })));
      if (error) {
        if (!silent) toast.error(error.message);
        return;
      }
      toast.success(`${missing.length} new page${missing.length > 1 ? "s" : ""} added to Page SEO`);
      await fetchRows();
    } finally {
      setSyncing(false);
    }
  };

  const load = async (prefix: string) => {
    setLoading(true);
    await syncRoutes(prefix, true);
    setLoading(false);
  };
  useEffect(() => { load(""); }, []);

  const switchTab = (code: LocaleCode) => {
    setActiveTab(code);
    load(LOCALE_TABS.find((t) => t.code === code)?.prefix ?? "");
  };

  const startNew = () => { setDraft({ ...empty, path: activePrefix }); setEditId("new"); };
  const startEdit = (r: PageSeo) => { setDraft({ ...r }); setEditId(r.id); };
  const cancel = () => { setEditId(null); setDraft(empty); };

  const normPath = (p: string) => {
    let x = (p || "").trim();
    if (!x) return "";
    if (!x.startsWith("/")) x = "/" + x;
    if (x !== "/" && x.endsWith("/")) x = x.slice(0, -1);
    return x;
  };

  const save = async () => {
    const path = normPath(draft.path || "");
    if (!path) return toast.error("Path required (e.g. /about)");
    setSaving(true);
    const payload = {
      path,
      meta_title: (draft.meta_title || "").trim() || null,
      meta_description: (draft.meta_description || "").trim() || null,
      canonical_url: (draft.canonical_url || "").trim() || null,
      og_image: (draft.og_image || "").trim() || null,
      robots: (draft.robots || "").trim() || null,
      keywords: (draft.keywords || "").trim() || null,
    };
    let err;
    if (editId === "new") {
      ({ error: err } = await supabase.from("page_seo").insert(payload));
    } else {
      ({ error: err } = await supabase.from("page_seo").update(payload).eq("id", editId!));
    }
    setSaving(false);
    if (err) return toast.error(err.message);
    // Slug change on an existing row: record an alias from the new path to the
    // old (real) route, so the page itself serves at the new slug
    // (SlugAliasPage renders the base page at the alias URL). This must never
    // fail the save itself, and it no-ops until the page_slug_aliases table
    // exists (migration). New rows have no old path, so nothing to alias.
    if (editId !== "new") {
      const original = rows.find((r) => r.id === editId);
      if (original && original.path !== path) {
        supabase
          .from("page_slug_aliases")
          .upsert(
            { path, base_path: original.path, enabled: true, note: "Auto-created on slug change" },
            { onConflict: "path" },
          )
          .then(({ error: aliasError }) => {
            if (aliasError) console.error("Slug alias creation failed:", aliasError.message);
          });
      }
    }
    toast.success("Saved");
    cancel(); load(activePrefix);
  };

  const del = async (id: string) => {
    if (!confirm("Delete SEO overrides for this page?")) return;
    const doomed = rows.find((r) => r.id === id);
    const { error } = await supabase.from("page_seo").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted");
      // If this row's path had an auto-created alias, remove it too so the
      // alias doesn't keep serving a page whose SEO row is gone. Never blocks.
      if (doomed) {
        supabase
          .from("page_slug_aliases")
          .delete()
          .eq("path", doomed.path)
          .then(({ error: aliasError }) => {
            if (aliasError) console.error("Slug alias cleanup failed:", aliasError.message);
          });
      }
      load(activePrefix);
    }
  };

  const renderFormBody = () => (
    <div className="space-y-3">
      <div>
        <Label className="text-xs">Path *</Label>
        <Input
          list="page-paths"
          placeholder="/about"
          value={draft.path ?? ""}
          onChange={(e) => setDraft({ ...draft, path: e.target.value })}
        />
        <datalist id="page-paths">
          {localePaths(activePrefix).map(p => <option key={p} value={p} />)}
        </datalist>
        <p className="text-[11px] text-muted-foreground mt-1">Full URL: {SITE_URL}{normPath(draft.path || "") || "/…"}</p>
      </div>
      <div>
        <Label className="text-xs">Meta Title <span className="text-muted-foreground">({(draft.meta_title || "").length}/60)</span></Label>
        <Input maxLength={80} value={draft.meta_title ?? ""} onChange={(e) => setDraft({ ...draft, meta_title: e.target.value })} />
      </div>
      <div>
        <Label className="text-xs">Meta Description <span className="text-muted-foreground">({(draft.meta_description || "").length}/160)</span></Label>
        <Textarea rows={3} maxLength={300} value={draft.meta_description ?? ""} onChange={(e) => setDraft({ ...draft, meta_description: e.target.value })} />
      </div>
      <div>
        <Label className="text-xs">Meta Keywords <span className="text-muted-foreground">(comma separated)</span></Label>
        <Textarea rows={2} placeholder="image to text, ocr, extract text from image" value={draft.keywords ?? ""} onChange={(e) => setDraft({ ...draft, keywords: e.target.value })} />
      </div>
      <div>
        <Label className="text-xs">Canonical URL (absolute or path)</Label>
        <Input placeholder={`${SITE_URL}${normPath(draft.path || "") || "/"}`} value={draft.canonical_url ?? ""} onChange={(e) => setDraft({ ...draft, canonical_url: e.target.value })} />
        <p className="text-[11px] text-muted-foreground mt-1">Leave blank to auto-use the page's own URL.</p>
      </div>
      <div>
        <Label className="text-xs">OG / Social Image</Label>
        <div className="flex gap-2">
          <Input placeholder="https://…/preview.jpg" value={draft.og_image ?? ""} onChange={(e) => setDraft({ ...draft, og_image: e.target.value })} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "image/*";
              input.onchange = async () => {
                const file = input.files?.[0];
                if (!file) return;
                try {
                  setUploading(true);
                  const url = await uploadPostImage(file);
                  setDraft((d) => ({ ...d, og_image: url }));
                  toast.success("Image uploaded");
                } catch (e: any) {
                  toast.error(e.message ?? "Upload failed");
                } finally {
                  setUploading(false);
                }
              };
              input.click();
            }}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          </Button>
        </div>
        {draft.og_image && (
          <img src={draft.og_image} alt="OG preview" className="mt-2 h-24 rounded border object-cover" />
        )}
      </div>
      <div>
        <Label className="text-xs">Robots (optional)</Label>
        <Input placeholder="index, follow" value={draft.robots ?? ""} onChange={(e) => setDraft({ ...draft, robots: e.target.value })} />
      </div>
    </div>
  );

  return (
    <AdminLayout
      title="Pages SEO"
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => syncRoutes(activePrefix, false)} disabled={syncing}>
            {syncing ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}
            Sync pages
          </Button>
          <Button size="sm" onClick={startNew}><Plus className="h-4 w-4 mr-1" />Add page</Button>
        </>
      }
    >

      <main className="container mx-auto p-4 space-y-6 max-w-4xl">
        <p className="text-sm text-muted-foreground">
          Override meta title, description, canonical URL, and social image for any page path on the site
          (like <code>/</code>, <code>/about</code>, <code>/pdf-to-word</code>). Use the language tabs to manage each
          language's pages separately (like <code>/es/pdf-to-word</code>). Blog posts are managed inside each post's editor.
        </p>
        <p className="text-xs text-muted-foreground">
          Opening a language tab automatically adds that language's pages here ({localePaths(activePrefix).length} pages in this language).
          Use “Sync pages” to refresh the current tab manually.
        </p>
        <Tabs value={activeTab} onValueChange={(v) => switchTab(v as LocaleCode)}>
          <TabsList>
            {LOCALE_TABS.map((t) => (
              <TabsTrigger key={t.code} value={t.code}>{t.label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <p className="text-sm font-medium">
          {loading
            ? "Loading pages…"
            : `Total pages: ${visibleRows.length} · Canonical set: ${visibleRows.filter((r) => (r.canonical_url || "").trim()).length}`}
        </p>

        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : visibleRows.length === 0 ? (
          <div className="text-center py-16 border rounded-lg">
            <p className="text-muted-foreground mb-4">No page SEO overrides yet.</p>
            <Button onClick={startNew}><Plus className="h-4 w-4 mr-1" />Add your first page</Button>
          </div>
        ) : (
          <div className="border rounded-lg divide-y">
            {visibleRows.map((r) => {
              const { label, loc } = labelFor(r.path);
              return (
              <div key={r.id} className="p-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-medium">{r.path}</code>
                    {label && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{label}</span>
                    )}
                    {loc !== "en" && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">{loc.toUpperCase()}</span>
                    )}
                    <a href={r.path} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  {r.meta_title && <div className="text-sm truncate">{r.meta_title}</div>}
                  {r.meta_description && <div className="text-xs text-muted-foreground truncate">{r.meta_description}</div>}
                  {r.canonical_url && <div className="text-[11px] text-primary truncate">canonical: {absoluteUrl(r.canonical_url)}</div>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => startEdit(r)} aria-label={`Edit SEO for ${r.path}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => del(r.id)} aria-label={`Delete SEO for ${r.path}`}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </main>

      <Dialog open={editId !== null} onOpenChange={(o) => { if (!o) cancel(); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId === "new" ? "Add page SEO" : "Edit page SEO"}</DialogTitle>
          </DialogHeader>
          {renderFormBody()}
          <DialogFooter>
            <Button variant="ghost" onClick={cancel}><X className="h-4 w-4 mr-1" />Cancel</Button>
            <Button onClick={save} disabled={saving}><Save className="h-4 w-4 mr-1" />{saving ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

export default function AdminPages() {
  return <AdminGuard><Inner /></AdminGuard>;
}
