import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

interface Category { id: string; name: string; slug: string; }

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 60);

function Inner() {
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState("");

  const load = async () => {
    const { data } = await supabase.from("categories").select("*").order("name");
    setCats((data as Category[]) ?? []);
  };
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!name.trim()) return;
    const slug = slugify(name);
    const { error } = await supabase.from("categories").insert({ name: name.trim(), slug });
    if (error) toast.error(error.message);
    else { setName(""); load(); }
  };
  const del = async (id: string) => {
    if (!confirm("Delete category?")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) toast.error(error.message); else load();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <Link to="/admin" className="flex items-center gap-2 text-sm"><ArrowLeft className="h-4 w-4" /> Back</Link>
          <h1 className="font-bold">Categories</h1>
          <div />
        </div>
      </header>
      <main className="container mx-auto max-w-xl p-4 space-y-4">
        <div className="flex gap-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" onKeyDown={(e) => e.key === "Enter" && add()} />
          <Button onClick={add}><Plus className="h-4 w-4 mr-1" />Add</Button>
        </div>
        <div className="border rounded-lg divide-y">
          {cats.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground text-center">No categories yet</p>
          ) : cats.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-3">
              <div>
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.slug}</div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => del(c.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function AdminCategories() {
  return <AdminGuard><Inner /></AdminGuard>;
}
