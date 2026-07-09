import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Plus, Trash2, Copy, Check, Download, Pencil, X, Save } from "lucide-react";
import { toast } from "sonner";

interface Redirect {
  id: string;
  source: string;
  destination: string;
  status_code: number;
  enabled: boolean;
  note: string | null;
  updated_at: string;
}

const STATUS_OPTIONS = [301, 302, 307, 308];

function Inner() {
  const [rows, setRows] = useState<Redirect[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [statusCode, setStatusCode] = useState<number>(301);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<Partial<Redirect>>({});

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("redirects")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data as Redirect[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const normSource = (s: string) => {
    const t = s.trim();
    if (!t) return "";
    return t.startsWith("/") ? t : "/" + t;
  };

  const add = async () => {
    const src = normSource(source);
    const dst = destination.trim();
    if (!src || !dst) return toast.error("Source and destination required");
    setSaving(true);
    const { error } = await supabase.from("redirects").insert({
      source: src,
      destination: dst,
      status_code: statusCode,
      note: note.trim() || null,
      enabled: true,
    });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Redirect added");
    setSource(""); setDestination(""); setNote(""); setStatusCode(301);
    load();
  };

  const del = async (id: string) => {
    if (!confirm("Delete this redirect?")) return;
    const { error } = await supabase.from("redirects").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); load(); }
  };

  const toggle = async (r: Redirect) => {
    const { error } = await supabase.from("redirects").update({ enabled: !r.enabled }).eq("id", r.id);
    if (error) toast.error(error.message);
    else load();
  };

  const startEdit = (r: Redirect) => {
    setEditId(r.id);
    setEditRow({ source: r.source, destination: r.destination, status_code: r.status_code, note: r.note ?? "" });
  };

  const saveEdit = async () => {
    if (!editId) return;
    const src = normSource((editRow.source as string) ?? "");
    const dst = ((editRow.destination as string) ?? "").trim();
    if (!src || !dst) return toast.error("Source and destination required");
    const { error } = await supabase.from("redirects").update({
      source: src,
      destination: dst,
      status_code: editRow.status_code ?? 301,
      note: ((editRow.note as string) ?? "").trim() || null,
    }).eq("id", editId);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setEditId(null); setEditRow({});
    load();
  };

  const enabledRows = rows.filter(r => r.enabled);

  const vercelJsonSnippet = JSON.stringify(
    enabledRows.map(r => ({
      source: r.source,
      destination: r.destination,
      permanent: r.status_code === 301 || r.status_code === 308,
      statusCode: r.status_code,
    })),
    null,
    2
  );

  const copySnippet = () => {
    navigator.clipboard.writeText(vercelJsonSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadSnippet = () => {
    const blob = new Blob([vercelJsonSnippet], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "redirects.json"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-2">
            <Link to="/admin"><Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4 mr-1" />Back</Button></Link>
            <h1 className="text-lg font-bold">Admin · Redirects</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 space-y-6 max-w-4xl">
        {/* Add form */}
        <div className="border rounded-lg p-4 bg-muted/20 space-y-3">
          <h2 className="font-semibold">Add redirect</h2>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
            <div className="md:col-span-4">
              <Label className="text-xs">Source (old path)</Label>
              <Input placeholder="/old-page" value={source} onChange={(e) => setSource(e.target.value)} />
            </div>
            <div className="md:col-span-5">
              <Label className="text-xs">Destination (new URL or path)</Label>
              <Input placeholder="/new-page or https://…" value={destination} onChange={(e) => setDestination(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <Label className="text-xs">Status</Label>
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
                value={statusCode}
                onChange={(e) => setStatusCode(Number(e.target.value))}
              >
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="md:col-span-1 flex items-end">
              <Button onClick={add} disabled={saving} className="w-full"><Plus className="h-4 w-4" /></Button>
            </div>
          </div>
          <div>
            <Label className="text-xs">Note (optional)</Label>
            <Input placeholder="Why this redirect?" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <p className="text-xs text-muted-foreground">
            301 = permanent (SEO transfer). 302/307 = temporary. 308 = permanent (preserves method).
          </p>
        </div>

        {/* List */}
        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <div className="text-center py-16 border rounded-lg">
            <p className="text-muted-foreground">No redirects yet.</p>
          </div>
        ) : (
          <div className="border rounded-lg divide-y">
            {rows.map((r) => (
              <div key={r.id} className="p-3">
                {editId === r.id ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                      <Input className="md:col-span-4" value={(editRow.source as string) ?? ""} onChange={(e) => setEditRow({ ...editRow, source: e.target.value })} />
                      <Input className="md:col-span-5" value={(editRow.destination as string) ?? ""} onChange={(e) => setEditRow({ ...editRow, destination: e.target.value })} />
                      <select
                        className="md:col-span-2 h-10 rounded-md border border-input bg-background px-2 text-sm"
                        value={editRow.status_code ?? 301}
                        onChange={(e) => setEditRow({ ...editRow, status_code: Number(e.target.value) })}
                      >
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <div className="md:col-span-1 flex gap-1">
                        <Button size="icon" onClick={saveEdit}><Save className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => { setEditId(null); setEditRow({}); }}><X className="h-4 w-4" /></Button>
                      </div>
                    </div>
                    <Input placeholder="Note" value={(editRow.note as string) ?? ""} onChange={(e) => setEditRow({ ...editRow, note: e.target.value })} />
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <code className="text-sm font-medium truncate">{r.source}</code>
                        <span className="text-xs text-muted-foreground">→</span>
                        <code className="text-sm truncate">{r.destination}</code>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted">{r.status_code}</span>
                      </div>
                      {r.note && <div className="text-xs text-muted-foreground truncate mt-0.5">{r.note}</div>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Switch checked={r.enabled} onCheckedChange={() => toggle(r)} />
                      <Button variant="ghost" size="icon" onClick={() => startEdit(r)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => del(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Export for vercel.json */}
        <div className="border rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="font-semibold">vercel.json redirects</h2>
              <p className="text-xs text-muted-foreground">Copy this into the <code>"redirects"</code> array in <code>vercel.json</code>, then redeploy for server-side (SEO) redirects.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copySnippet}>
                {copied ? <Check className="h-4 w-4 mr-1 text-green-600" /> : <Copy className="h-4 w-4 mr-1" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button variant="outline" size="sm" onClick={downloadSnippet}>
                <Download className="h-4 w-4 mr-1" />Download
              </Button>
            </div>
          </div>
          <pre className="text-xs bg-muted/40 p-3 rounded overflow-auto max-h-80 border">{vercelJsonSnippet}</pre>
        </div>
      </main>
    </div>
  );
}

export default function AdminRedirects() {
  return <AdminGuard><Inner /></AdminGuard>;
}
