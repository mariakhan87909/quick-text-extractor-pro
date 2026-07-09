import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, LogOut, Tag, ExternalLink, Link2, Copy, Check } from "lucide-react";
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
  useEffect(() => { load(); }, []);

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

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <h1 className="text-lg font-bold">Admin · Posts</h1>
          <div className="flex items-center gap-2">
            <Link to="/admin/categories"><Button variant="outline" size="sm"><Tag className="h-4 w-4 mr-1" />Categories</Button></Link>
            <Link to="/admin/new"><Button size="sm"><Plus className="h-4 w-4 mr-1" />New Post</Button></Link>
            <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4">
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
                  {p.published && (
                    <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer">
                      <Button variant="ghost" size="icon"><ExternalLink className="h-4 w-4" /></Button>
                    </a>
                  )}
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
