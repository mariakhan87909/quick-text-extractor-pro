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
import { ArrowLeft, Plus, Pencil, Trash2, Crown } from "lucide-react";
import { toast } from "sonner";

interface Plan {
  id: string;
  placement: string;
  plan_key: string;
  name: string;
  price: string;
  period_label: string;
  description: string | null;
  features: string[];
  highlighted: boolean;
  sort_order: number;
  enabled: boolean;
}

const PLACEMENTS: { value: string; label: string }[] = [
  { value: "home", label: "Home page pricing section" },
  { value: "modal", label: "Bulk subscribe popup (Batch)" },
  { value: "limit", label: "Home page — limit exceed popup" },
  { value: "limit_bulk", label: "Bulk page — limit exceed popup" },
];

const empty = (placement: string): Plan => ({
  id: "",
  placement,
  plan_key: "",
  name: "",
  price: "$0",
  period_label: "monthly",
  description: "",
  features: [],
  highlighted: false,
  sort_order: 0,
  enabled: true,
});

function Inner() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [featuresText, setFeaturesText] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("pricing_plans")
      .select("*")
      .order("placement")
      .order("sort_order");
    if (error) toast.error(error.message);
    setPlans((data as Plan[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = (placement: string) => {
    const p = empty(placement);
    p.sort_order = plans.filter((x) => x.placement === placement).length + 1;
    setEditing(p);
    setFeaturesText("");
    setOpen(true);
  };

  const openEdit = (p: Plan) => {
    setEditing({ ...p });
    setFeaturesText((p.features || []).join("\n"));
    setOpen(true);
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.plan_key.trim()) return toast.error("Plan key is required");
    setSaving(true);
    const payload = {
      placement: editing.placement,
      plan_key: editing.plan_key.trim(),
      name: editing.name,
      price: editing.price,
      period_label: editing.period_label,
      description: editing.description || null,
      features: featuresText.split("\n").map((f) => f.trim()).filter(Boolean),
      highlighted: editing.highlighted,
      sort_order: Number(editing.sort_order) || 0,
      enabled: editing.enabled,
    };
    const { error } = editing.id
      ? await supabase.from("pricing_plans").update(payload).eq("id", editing.id)
      : await supabase.from("pricing_plans").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Plan saved");
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this plan?")) return;
    const { error } = await supabase.from("pricing_plans").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Plan deleted");
    load();
  };

  const toggle = async (p: Plan, enabled: boolean) => {
    const { error } = await supabase.from("pricing_plans").update({ enabled }).eq("id", p.id);
    if (error) return toast.error(error.message);
    setPlans((prev) => prev.map((x) => (x.id === p.id ? { ...x, enabled } : x)));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="flex items-center justify-between mb-6 gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => nav(-1)}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" /> Pricing Plans
            </h1>
          </div>
          <Link to="/admin"><Button variant="outline" size="sm">Admin Home</Button></Link>
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : (
          <div className="space-y-8">
            {PLACEMENTS.map((pl) => {
              const items = plans.filter((p) => p.placement === pl.value);
              return (
                <section key={pl.value}>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold">{pl.label}</h2>
                    <Button size="sm" onClick={() => openNew(pl.value)}>
                      <Plus className="h-4 w-4 mr-1" /> Add plan
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {items.length === 0 && (
                      <p className="text-sm text-muted-foreground">No plans yet.</p>
                    )}
                    {items.map((p) => (
                      <div key={p.id} className="border border-border rounded-lg p-3 flex items-center gap-3 flex-wrap">
                        <div className="flex-1 min-w-[200px]">
                          <div className="font-semibold">
                            {p.price} <span className="text-sm text-muted-foreground font-normal">/{p.period_label}</span>
                            {p.highlighted && <span className="ml-2 text-xs bg-primary/10 text-primary rounded px-2 py-0.5">Highlighted</span>}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {p.name || p.plan_key} · {p.features.length} features · order {p.sort_order}
                          </div>
                        </div>
                        <Switch checked={p.enabled} onCheckedChange={(v) => toggle(p, v)} />
                        <Button variant="outline" size="sm" onClick={() => openEdit(p)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => remove(p.id)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit plan" : "New plan"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div>
                <Label>Placement</Label>
                <select
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={editing.placement}
                  onChange={(e) => setEditing({ ...editing, placement: e.target.value })}
                >
                  {PLACEMENTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Plan key</Label>
                  <Input value={editing.plan_key} onChange={(e) => setEditing({ ...editing, plan_key: e.target.value })} placeholder="monthly" />
                </div>
                <div>
                  <Label>Name</Label>
                  <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Monthly" />
                </div>
                <div>
                  <Label>Price</Label>
                  <Input value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} placeholder="$40" />
                </div>
                <div>
                  <Label>Period label</Label>
                  <Input value={editing.period_label} onChange={(e) => setEditing({ ...editing, period_label: e.target.value })} placeholder="monthly" />
                </div>
              </div>
              <div>
                <Label>Description (optional)</Label>
                <Input value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <div>
                <Label>Features (one per line)</Label>
                <Textarea rows={6} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <Label>Sort order</Label>
                  <Input type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
                </div>
                <div className="flex items-center gap-4 pb-2">
                  <label className="flex items-center gap-2 text-sm">
                    <Switch checked={editing.highlighted} onCheckedChange={(v) => setEditing({ ...editing, highlighted: v })} />
                    Highlighted
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <Switch checked={editing.enabled} onCheckedChange={(v) => setEditing({ ...editing, enabled: v })} />
                    Enabled
                  </label>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminPricing() {
  return <AdminGuard><Inner /></AdminGuard>;
}
