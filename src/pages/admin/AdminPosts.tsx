import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, LogOut, Tag, ExternalLink, Link2, Copy, Check, Settings, ArrowRightLeft, FileText, Search, Code2, Megaphone , Crown, KeyRound} from "lucide-react";
import { toast } from "sonner";

interface Post {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  published_at: string | null;
  updated_at: string;
  category_id: string | null;
}

function Inner() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminSlug, setAdminSlug] = useState("");
  const [slugInput, setSlugInput] = useState("");
  const [savingSlug, setSavingSlug] = useState(false);
  const [copied, setCopied] = useState(false);
  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("posts")
      .select("id, slug, title, published, published_at, updated_at, category_id")
      .order("updated_at", { ascending: false });
    if (error) toast.error(error.message);
    setPosts((data as Post[]) ?? []);
    setLoading(false);
  };

  const loadSettings = async () => {
    const { data } = await supabase
      .from("admin_settings")
      .select("admin_slug")
      .eq("id", 1)
      .maybeSingle();
    const s = (data as any)?.admin_slug ?? "";
    setAdminSlug(s);
    setSlugInput(s);
  };

  useEffect(() => { load(); loadSettings(); }, []);

  const saveSlug = async () => {
    const clean = slugInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    if (clean && ["admin", "blog", "about", "contact", "features", "privacy", "es", "fr", "ru", "pt"].includes(clean)) {
      return toast.error("This slug is reserved. Pick another.");
    }
    setSavingSlug(true);
    const { error } = await supabase
      .from("admin_settings")
      .update({ admin_slug: clean || null, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setSavingSlug(false);
    if (error) return toast.error(error.message);
    setAdminSlug(clean);
    setSlugInput(clean);
    toast.success(clean ? "Custom admin URL saved" : "Custom admin URL cleared");
  };

  const del = async (id: string) => {
    if (!confirm("Delete this post permanently?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); load(); }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    nav("/admin/login");
  };

  const customUrl = adminSlug ? `${window.location.origin}/${adminSlug}` : "";
  const copyUrl = () => {
    if (!customUrl) return;
    navigator.clipboard.writeText(customUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <h1 className="text-lg font-bold">Admin · Posts</h1>
          <div className="flex items-center gap-2">
            <Link to="/admin/seo-audit"><Button variant="outline" size="sm"><Search className="h-4 w-4 mr-1" />SEO Audit</Button></Link>
            <Link to="/admin/pages"><Button variant="outline" size="sm"><FileText className="h-4 w-4 mr-1" />Pages SEO</Button></Link>
            <Link to="/admin/code-injection"><Button variant="outline" size="sm"><Code2 className="h-4 w-4 mr-1" />Code Injection</Button></Link>
            <Link to="/admin/ads"><Button variant="outline" size="sm"><Megaphone className="h-4 w-4 mr-1" />Ads</Button></Link>
            <Link to="/admin/pricing"><Button variant="outline" size="sm"><Crown className="h-4 w-4 mr-1" />Pricing</Button></Link>
            <Link to="/admin/categories"><Button variant="outline" size="sm"><Tag className="h-4 w-4 mr-1" />Categories</Button></Link>
            <Link to="/admin/redirects"><Button variant="outline" size="sm"><ArrowRightLeft className="h-4 w-4 mr-1" />Redirects</Button></Link>
            <Link to="/admin/settings"><Button variant="outline" size="sm"><Settings className="h-4 w-4 mr-1" />Settings</Button></Link>
            <Link to="/admin/apis"><Button variant="outline" size="sm"><KeyRound className="h-4 w-4 mr-1" />APIs</Button></Link>
            <Link to="/admin/new"><Button size="sm"><Plus className="h-4 w-4 mr-1" />New Post</Button></Link>
            <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 space-y-6">
        {/* Custom Admin URL settings */}
        <div className="border rounded-lg p-4 bg-muted/20">
          <div className="flex items-center gap-2 mb-2">
            <Link2 className="h-4 w-4" />
            <h2 className="font-semibold">Custom Admin URL</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Set a secret slug to reach the admin panel from a custom URL (e.g. <code>/mysecret</code>).
            The default <code>/admin</code> still works.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-end">
            <div className="flex-1 w-full">
              <Label className="text-xs">Slug (letters, numbers, dashes)</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{window.location.origin}/</span>
                <Input value={slugInput} onChange={(e) => setSlugInput(e.target.value)} placeholder="my-secret-panel" />
              </div>
            </div>
            <Button onClick={saveSlug} disabled={savingSlug}>
              {savingSlug ? "Saving…" : "Save"}
            </Button>
          </div>
          {customUrl && (
            <div className="mt-3 flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Active URL:</span>
              <a href={customUrl} className="text-primary underline break-all">{customUrl}</a>
              <button onClick={copyUrl} className="p-1 rounded hover:bg-muted">
                {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 border rounded-lg">
            <p className="text-muted-foreground mb-4">No posts yet.</p>
            <Link to="/admin/new"><Button><Plus className="h-4 w-4 mr-1" />Create first post</Button></Link>
          </div>
        ) : (
          <div className="border rounded-lg divide-y">
            {posts.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-3 gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-medium truncate">{p.title}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${p.published ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>
                      {p.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground truncate">/blog/{p.slug}</div>
                </div>
                <div className="flex items-center gap-1">
                  <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" title={p.published ? "View post" : "Preview draft"}>
                    <Button variant="ghost" size="icon"><ExternalLink className="h-4 w-4" /></Button>
                  </a>
                  <Link to={`/admin/edit/${p.id}`}>
                    <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                  </Link>
                  <Button variant="ghost" size="icon" onClick={() => del(p.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminPosts() {
  return <AdminGuard><Inner /></AdminGuard>;
}
