import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";

type Slot = "header" | "body_start" | "body_end" | "footer";

interface Row {
  id: string;
  slot: Slot;
  code: string;
  enabled: boolean;
}

const SLOT_INFO: Record<Slot, { title: string; desc: string; placeholder: string }> = {
  header: {
    title: "Header (inside <head>)",
    desc: "Analytics, verification meta tags, global CSS/JS in the document head.",
    placeholder: "<!-- Google Analytics, Search Console verification, etc. -->",
  },
  body_start: {
    title: "Body — Top (after opening <body>)",
    desc: "GTM noscript, top-of-page pixels, banners injected right after body opens.",
    placeholder: "<!-- Tag Manager noscript, chat widgets, etc. -->",
  },
  body_end: {
    title: "Body — Bottom (before </body>)",
    desc: "Deferred scripts, chat widgets, retargeting pixels.",
    placeholder: "<!-- Deferred scripts, remarketing pixels -->",
  },
  footer: {
    title: "Footer",
    desc: "Additional footer scripts or markup appended near the end of the page.",
    placeholder: "<!-- Footer scripts / widgets -->",
  },
};

function Inner() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("site_code_injection")
      .select("id, slot, code, enabled");
    if (error) toast.error(error.message);
    const order: Slot[] = ["header", "body_start", "body_end", "footer"];
    const sorted = ((data as Row[]) ?? []).sort(
      (a, b) => order.indexOf(a.slot) - order.indexOf(b.slot)
    );
    setRows(sorted);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const update = (id: string, patch: Partial<Row>) => {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };

  const save = async (row: Row) => {
    setSaving(row.id);
    const { error } = await supabase
      .from("site_code_injection")
      .update({ code: row.code, enabled: row.enabled })
      .eq("id", row.id);
    setSaving(null);
    if (error) toast.error(error.message);
    else toast.success(`${SLOT_INFO[row.slot].title} saved`);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => nav("/admin")}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <h1 className="text-lg font-bold">Admin · Code Injection</h1>
          </div>
          <Link to="/admin/ads"><Button variant="outline" size="sm">Ads Placement</Button></Link>
        </div>
      </header>
      <main className="container mx-auto p-4 space-y-6 max-w-4xl">
        <p className="text-sm text-muted-foreground">
          Paste any HTML/JS snippet (analytics, tag manager, verification, custom styles). Scripts run on every page.
        </p>
        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : (
          rows.map((row) => (
            <div key={row.id} className="border rounded-lg p-4 space-y-3 bg-card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold">{SLOT_INFO[row.slot].title}</h2>
                  <p className="text-xs text-muted-foreground">{SLOT_INFO[row.slot].desc}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Label htmlFor={`en-${row.id}`} className="text-xs">Enabled</Label>
                  <Switch
                    id={`en-${row.id}`}
                    checked={row.enabled}
                    onCheckedChange={(v) => update(row.id, { enabled: v })}
                  />
                </div>
              </div>
              <Textarea
                value={row.code}
                onChange={(e) => update(row.id, { code: e.target.value })}
                placeholder={SLOT_INFO[row.slot].placeholder}
                className="font-mono text-xs min-h-[160px]"
              />
              <div className="flex justify-end">
                <Button onClick={() => save(row)} disabled={saving === row.id} size="sm">
                  <Save className="h-4 w-4 mr-1" />
                  {saving === row.id ? "Saving…" : "Save"}
                </Button>
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default function AdminCodeInjection() {
  return <AdminGuard><Inner /></AdminGuard>;
}
