import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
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
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background z-20">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <Link to="/admin" className="flex items-center gap-2 text-sm">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <div className="flex items-center gap-2">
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
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 max-w-4xl space-y-6">
        <div>
          <Label>Title</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post title" className="text-lg" />
        </div>

        <div>
          <Label>Slug (URL)</Label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">/blog/</span>
            <Input value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} placeholder="my-post" />
          </div>
        </div>

        <div>
          <Label>Category</Label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full h-10 border rounded-md px-3 bg-background"
          >
            <option value="">— None —</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Link to="/admin/categories" className="text-xs text-primary underline">Manage categories</Link>
        </div>

        <div>
          <Label>Feature Image</Label>
          {featureImage ? (
            <div className="relative inline-block">
              <img src={featureImage} alt="feature" className="max-h-48 rounded-md border" />
              <button onClick={() => setFeatureImage("")} className="absolute top-1 right-1 bg-background border rounded-full p-1">
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/30">
              {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6 text-muted-foreground" />}
              <span className="text-sm text-muted-foreground mt-2">Click to upload feature image</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onFeatureUpload(e.target.files[0])} />
            </label>
          )}
        </div>

        <div>
          <Label>Excerpt</Label>
          <Textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={2} placeholder="Short summary shown on the blog listing" />
        </div>

        <div>
          <Label>Content</Label>
          <RichEditor value={content} onChange={setContent} />
        </div>

        <div className="border-t pt-6 space-y-4">
          <h3 className="font-semibold">SEO</h3>
          <div>
            <Label>Meta Title <span className="text-xs text-muted-foreground">({metaTitle.length}/60)</span></Label>
            <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} maxLength={70} placeholder={title} />
          </div>
          <div>
            <Label>Meta Description <span className="text-xs text-muted-foreground">({metaDescription.length}/160)</span></Label>
            <Textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} maxLength={180} rows={3} placeholder={excerpt} />
          </div>
          <div>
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
        </div>
      </main>
    </div>
  );
}

export default function AdminPostEditor() {
  return <AdminGuard><Inner /></AdminGuard>;
}
