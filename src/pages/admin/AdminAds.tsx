import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { ArrowLeft, Plus, Pencil, Trash2, Copy, Check, Eye, Monitor, Smartphone, Tablet } from "lucide-react";
import { toast } from "sonner";
import AdPreviewRenderer from "@/components/AdPreviewRenderer";

interface Ad {
  id: string;
  slot: string;
  name: string;
  code: string;
  enabled: boolean;
}

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9_]+/g, "_").replace(/^_|_$/g, "");
}

function Inner() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Ad | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState<Ad | null>(null);
  const [previewAll, setPreviewAll] = useState(false);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("ads_placements")
      .select("id, slot, name, code, enabled")
      .order("slot");
    if (error) toast.error(error.message);
    setAds((data as Ad[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing({ id: "", slot: "", name: "", code: "", enabled: true });
    setOpen(true);
  };
  const openEdit = (a: Ad) => { setEditing({ ...a }); setOpen(true); };

  const save = async () => {
    if (!editing) return;
    const name = editing.name.trim();
    const slot = slugify(editing.slot || name);
    if (!name || !slot) return toast.error("Name and slot are required");
    setSaving(true);
    if (editing.id) {
      const { error } = await supabase
        .from("ads_placements")
        .update({ slot, name, code: editing.code, enabled: editing.enabled })
        .eq("id", editing.id);
      if (error) return toast.error(error.message), setSaving(false);
    } else {
      const { error } = await supabase
        .from("ads_placements")
        .insert({ slot, name, code: editing.code, enabled: editing.enabled });
      if (error) return toast.error(error.message), setSaving(false);
    }
    setSaving(false);
    setOpen(false);
    setEditing(null);
    toast.success("Ad placement saved");
    load();
  };

  const del = async (id: string) => {
    if (!confirm("Delete this ad placement?")) return;
    const { error } = await supabase.from("ads_placements").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); load(); }
  };

  const copySnippet = (slot: string) => {
    const snippet = `<AdSlot slot="${slot}" />`;
    navigator.clipboard.writeText(snippet);
    setCopied(slot);
    setTimeout(() => setCopied(null), 1500);
  };

  const toggle = async (a: Ad, enabled: boolean) => {
    setAds((r) => r.map((x) => (x.id === a.id ? { ...x, enabled } : x)));
    const { error } = await supabase.from("ads_placements").update({ enabled }).eq("id", a.id);
    if (error) toast.error(error.message);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => nav("/admin")}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <h1 className="text-lg font-bold">Admin · Ads Placement</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreviewAll(true)}>
              <Eye className="h-4 w-4 mr-1" />Preview All
            </Button>
            <Link to="/admin/code-injection"><Button variant="outline" size="sm">Code Injection</Button></Link>
            <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1" />New Placement</Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 space-y-4 max-w-5xl">
        <p className="text-sm text-muted-foreground">
          Manage ad slots (AdSense, Ezoic, custom banners). Paste ad code and toggle on/off without redeploying.
        </p>
        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : (
          <div className="border rounded-lg divide-y">
            {ads.map((a) => (
              <div key={a.id} className="p-3 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[220px]">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{a.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted font-mono">{a.slot}</span>
                  </div>
                  <div className="text-xs text-muted-foreground truncate max-w-[500px]">
                    {a.code ? `${a.code.slice(0, 90)}${a.code.length > 90 ? "…" : ""}` : "— No code —"}
                  </div>
                </div>
                <button
                  onClick={() => copySnippet(a.slot)}
                  className="text-xs px-2 py-1 rounded border hover:bg-muted flex items-center gap-1"
                  title="Copy JSX snippet"
                >
                  {copied === a.slot ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                  {`<AdSlot slot="${a.slot}" />`}
                </button>
                <div className="flex items-center gap-2">
                  <Switch checked={a.enabled} onCheckedChange={(v) => toggle(a, v)} />
                  <Button variant="ghost" size="icon" onClick={() => setPreviewing(a)} title="Preview live rendering">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(a)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => del(a.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
            {ads.length === 0 && (
              <div className="p-8 text-center text-muted-foreground text-sm">
                No ad placements yet. Click “New Placement”.
              </div>
            )}
          </div>
        )}
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit Ad Placement" : "New Ad Placement"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="e.g. Home - Below tool"
                />
              </div>
              <div>
                <Label>Slot key (unique identifier)</Label>
                <Input
                  value={editing.slot}
                  onChange={(e) => setEditing({ ...editing, slot: e.target.value })}
                  placeholder="home_below_tool"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Used as <code>{`<AdSlot slot="..." />`}</code>. Lowercase letters, digits, underscores.
                </p>
              </div>
              <div>
                <Label>Ad code (HTML / JS)</Label>
                <Textarea
                  value={editing.code}
                  onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                  className="font-mono text-xs min-h-[180px]"
                  placeholder="<script async src='https://pagead2.googlesyndication.com/...'></script>&#10;<ins class='adsbygoogle' ...></ins>"
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={editing.enabled}
                  onCheckedChange={(v) => setEditing({ ...editing, enabled: v })}
                />
                <Label>Enabled</Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Single-slot Preview */}
      <Dialog open={!!previewing} onOpenChange={(v) => !v && setPreviewing(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Preview: {previewing?.name}{" "}
              <span className="text-xs font-mono text-muted-foreground ml-2">{previewing?.slot}</span>
            </DialogTitle>
          </DialogHeader>
          {previewing && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground">Status:</span>
                <span className={`px-1.5 py-0.5 rounded ${previewing.enabled ? "bg-green-100 text-green-700" : "bg-muted"}`}>
                  {previewing.enabled ? "Enabled" : "Disabled (preview bypasses)"}
                </span>
                {!previewing.code?.trim() && (
                  <span className="text-destructive">No ad code set</span>
                )}
              </div>
              <div className="border rounded-lg p-4 bg-muted/20 min-h-[120px]">
                {previewing.code?.trim() ? (
                  <AdPreviewRenderer code={previewing.code} />
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Empty code — paste ad HTML/JS in edit to see it render here.
                  </p>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Note: some ad networks (AdSense/Ezoic) only serve on the live domain and may show blank in preview.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPreviewing(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* All-slots Preview */}
      <Dialog open={previewAll} onOpenChange={setPreviewAll}>
        <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Preview All Ad Slots</DialogTitle>
          </DialogHeader>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs text-muted-foreground">Device:</span>
            <Button variant={device === "desktop" ? "default" : "outline"} size="sm" onClick={() => setDevice("desktop")}>
              <Monitor className="h-3.5 w-3.5 mr-1" />Desktop
            </Button>
            <Button variant={device === "tablet" ? "default" : "outline"} size="sm" onClick={() => setDevice("tablet")}>
              <Tablet className="h-3.5 w-3.5 mr-1" />Tablet
            </Button>
            <Button variant={device === "mobile" ? "default" : "outline"} size="sm" onClick={() => setDevice("mobile")}>
              <Smartphone className="h-3.5 w-3.5 mr-1" />Mobile
            </Button>
          </div>
          <div
            className="mx-auto space-y-4 transition-all"
            style={{ maxWidth: device === "mobile" ? 380 : device === "tablet" ? 768 : "100%" }}
          >
            {ads.map((a) => (
              <div key={a.id} className="border rounded-lg p-3 bg-card">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{a.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted">{a.slot}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${a.enabled ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                      {a.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>
                <div className="border rounded bg-muted/20 p-3 min-h-[80px]">
                  {a.code?.trim() ? (
                    <AdPreviewRenderer code={a.code} />
                  ) : (
                    <p className="text-xs text-muted-foreground text-center py-4">— No code —</p>
                  )}
                </div>
              </div>
            ))}
            {ads.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-6">No ad placements yet.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPreviewAll(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminAds() {
  return <AdminGuard><Inner /></AdminGuard>;
}
