import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import RichEditor, { uploadPostImage } from "@/components/RichEditor";

interface Category { id: string; name: string; slug: string; }

const slugify = (s: string) =>
  s.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

function Inner() {
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id;
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [cats, setCats] = useState<Category[]>([]);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [canonicalTouched, setCanonicalTouched] = useState(false);
  const [content, setContent] = useState("");
  const [featureImage, setFeatureImage] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [published, setPublished] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    supabase.from("categories").select("*").order("name").then(({ data }) => {
      setCats((data as Category[]) ?? []);
    });
    if (!isNew) {
      supabase.from("posts").select("*").eq("id", id).maybeSingle().then(({ data, error }) => {
        if (error || !data) { toast.error("Post not found"); nav("/admin"); return; }
        // Trashed posts are not editable: send the admin to the Trash view to restore first.
        if ((data as any).deleted_at) { toast.error("This post is in Trash — restore it from the Trash view to edit it."); nav("/admin?view=trash"); return; }
        setTitle(data.title);
        setSlug(data.slug); setSlugTouched(true);
        setExcerpt(data.excerpt ?? "");
        setMetaTitle(data.meta_title ?? "");
        setMetaDescription(data.meta_description ?? "");
        const savedCanonical = (data as any).canonical_url ?? "";
        setCanonicalUrl(savedCanonical);
        // Treat as "auto" if blank or matches the auto-derived URL for the saved slug
        const autoForSaved = `https://www.advimagetotext.com/blog/${data.slug}`;
        setCanonicalTouched(!!savedCanonical && savedCanonical !== autoForSaved);
        setContent(data.content ?? "");
        setFeatureImage(data.feature_image ?? "");
        setCategoryId(data.category_id ?? "");
        setPublished(data.published);
        setLoading(false);
      });
    }
  }, [id]);

  useEffect(() => {
    if (!slugTouched) setSlug(slugify(title));
  }, [title, slugTouched]);

  // Auto-sync canonical URL to slug + published status, unless the user
  // has manually overridden it. Clearing the field re-enables auto mode.
  useEffect(() => {
    if (canonicalTouched) return;
    const s = slugify(slug);
    setCanonicalUrl(published && s ? `https://www.advimagetotext.com/blog/${s}` : "");
  }, [slug, published, canonicalTouched]);


  const onFeatureUpload = async (f: File) => {
    setUploading(true);
    try {
      const url = await uploadPostImage(f);
      setFeatureImage(url);
      toast.success("Feature image uploaded");
    } catch (e: any) { toast.error(e.message); }
    finally { setUploading(false); }
  };

  const save = async (publishNow?: boolean) => {
    if (!title.trim() || !slug.trim()) return toast.error("Title and slug required");
    setSaving(true);
    const finalPublished = publishNow ?? published;
    const payload: any = {
      title, slug: slugify(slug), excerpt, content,
      feature_image: featureImage || null,
      meta_title: metaTitle || null,
      meta_description: metaDescription || null,
      canonical_url: canonicalUrl.trim() || null,
      category_id: categoryId || null,
      published: finalPublished,
      published_at: finalPublished ? new Date().toISOString() : null,
    };

    let postId = id;
    let postSlug = payload.slug;
    if (isNew) {
      const { data: { user } } = await supabase.auth.getUser();
      payload.author_id = user?.id;
      const { data, error } = await supabase.from("posts").insert(payload).select("id, slug").single();
      if (error) { toast.error(error.message); setSaving(false); return; }
      postId = data.id; postSlug = data.slug;
    } else {
      const { error } = await supabase.from("posts").update(payload).eq("id", id!);
      if (error) { toast.error(error.message); setSaving(false); return; }
    }

    toast.success("Saved");
    setPublished(finalPublished);

    if (finalPublished) {
      const urls = [
        `https://www.advimagetotext.com/blog/${postSlug}`,
        `https://www.advimagetotext.com/blog`,
      ];
      supabase.functions.invoke("indexnow-ping", { body: { urls } })
        .then(({ error }) => {
          if (error) console.warn("IndexNow:", error);
          else toast.success("Search engines pinged (IndexNow)");
        });
    }
    setSaving(false);
    if (isNew && postId) nav(`/admin/edit/${postId}`);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <AdminLayout
      title={isNew ? "New Post" : "Edit Post"}
      actions={
        <>
          <div className="flex items-center gap-2 text-sm mr-2">
            <Switch checked={published} onCheckedChange={setPublished} />
            <span>{published ? "Published" : "Draft"}</span>
          </div>
          {!isNew && slug && (
            <a href={`/blog/${slugify(slug)}`} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">Preview</Button>
            </a>
          )}
          <Button variant="outline" size="sm" onClick={() => save(false)} disabled={saving}>Save Draft</Button>
          <Button size="sm" onClick={() => save(true)} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
            Publish & Index Now
          </Button>
        </>
      }
    >

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 space-y-8">
        {/* Title — the hero field, large and borderless like a real editor */}
        <div className="space-y-2">
          <Label className="text-muted-foreground">Title</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post title" className="h-auto border-0 border-b-2 rounded-none bg-transparent px-0 py-3 text-2xl font-bold shadow-none placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-0 sm:text-3xl" />
        </div>

        {/* Post details card: URL + category side by side, then feature image + excerpt */}
        <section className="rounded-xl border bg-card p-5 shadow-sm space-y-5 sm:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Post details</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Slug (URL)</Label>
              <div className="flex items-stretch">
                <span className="flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">/blog/</span>
                <Input value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} placeholder="my-post" className="rounded-l-none" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 border rounded-md px-3 bg-background focus:outline-none focus:ring-2 focus:ring-ring/60"
              >
                <option value="">— None —</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <Link to="/admin/categories" className="block text-xs text-primary hover:underline">Manage categories</Link>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Feature Image</Label>
            {featureImage ? (
              <div className="relative inline-block overflow-hidden rounded-lg border bg-muted shadow-sm">
                <img src={featureImage} alt="feature" className="max-h-64 w-auto" />
                <button onClick={() => setFeatureImage("")} className="absolute top-2 right-2 bg-background/90 border rounded-full p-1.5 shadow-sm hover:bg-background">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors hover:bg-muted/40 hover:border-primary/40 sm:p-10">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5 text-muted-foreground" />}
                </span>
                <span className="text-sm font-medium mt-3">Click to upload feature image</span>
                <span className="text-xs text-muted-foreground mt-1">PNG, JPG or WebP</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onFeatureUpload(e.target.files[0])} />
              </label>
            )}
          </div>

          <div className="space-y-2">
            <Label>Excerpt</Label>
            <Textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={3} placeholder="Short summary shown on the blog listing" />
          </div>
        </section>

        {/* Content — the hero writing surface */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold">Content</h2>
          <div className="overflow-hidden rounded-xl border bg-background shadow-sm transition-shadow focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-ring/40 [&_.ql-toolbar.ql-snow]:border-x-0 [&_.ql-toolbar.ql-snow]:border-t-0 [&_.ql-toolbar.ql-snow]:border-b [&_.ql-toolbar.ql-snow]:bg-muted/40 [&_.ql-container.ql-snow]:border-0 [&_.ql-editor]:h-[420px] [&_.ql-editor]:overflow-y-auto [&_.ql-editor]:px-4 [&_.ql-editor]:py-4 [&_.ql-editor]:text-[15px] [&_.ql-editor]:leading-relaxed sm:[&_.ql-editor]:h-[520px] sm:[&_.ql-editor]:px-6">
            <RichEditor value={content} onChange={setContent} />
          </div>
        </section>

        {/* SEO card */}
        <section className="rounded-xl border bg-card p-5 shadow-sm space-y-5 sm:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">SEO</h2>
          <div className="space-y-2">
            <Label>Meta Title <span className="text-xs text-muted-foreground">({metaTitle.length}/60)</span></Label>
            <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} maxLength={70} placeholder={title} />
          </div>
          <div className="space-y-2">
            <Label>Meta Description <span className="text-xs text-muted-foreground">({metaDescription.length}/160)</span></Label>
            <Textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} maxLength={180} rows={3} placeholder={excerpt} />
          </div>
          <div className="space-y-2">
            <Label>Canonical URL <span className="text-xs text-muted-foreground">(optional override)</span></Label>
            <Input
              value={canonicalUrl}
              onChange={(e) => {
                const v = e.target.value;
                setCanonicalUrl(v);
                setCanonicalTouched(v.trim().length > 0);
              }}
              placeholder={`https://www.advimagetotext.com/blog/${slug || "your-slug"}`}
            />
            <p className="text-[11px] text-muted-foreground mt-1">Leave blank to auto-use the blog post URL. Enter a full https:// URL or a path like <code>/blog/other-slug</code>.</p>
          </div>
        </section>
      </main>
    </AdminLayout>
  );
}

export default function AdminPostEditor() {
  return <AdminGuard><Inner /></AdminGuard>;
}
