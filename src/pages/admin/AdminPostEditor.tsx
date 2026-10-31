import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AdminGuard } from "@/components/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

// Last-saved/loaded values, used for the unsaved-changes guard. The touched
// flags are tracked so a discard can restore them, but they do not by
// themselves mark the post dirty.
interface SavedSnapshot {
  title: string;
  slug: string;
  slugTouched: boolean;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  canonicalTouched: boolean;
  content: string;
  featureImage: string;
  categoryId: string;
  published: boolean;
}

const EMPTY_SNAPSHOT: SavedSnapshot = {
  title: "",
  slug: "",
  slugTouched: false,
  excerpt: "",
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  canonicalTouched: false,
  content: "",
  featureImage: "",
  categoryId: "",
  published: false,
};

// Quill represents an empty editor as an empty paragraph; treat those
// serializations as empty so opening an empty post never looks "dirty".
const normContent = (h: string) => {
  const t = h.trim();
  return t === "" || t === "<p><br></p>" || t === "<p></p>" ? "" : t;
};

// Canonical URLs auto-derive from the slug for published posts unless the
// user overrides them. The snapshot must hold the DISPLAYED value (after
// the auto-sync effect settles), not the raw stored one: a published post
// with a blank stored canonical shows the auto URL in the field, so a
// snapshot of "" would look dirty the moment the effect fills it in.
const autoCanonicalFor = (slugVal: string) => {
  const s = slugify(slugVal);
  return s ? `https://www.advimagetotext.com/blog/${s}` : "";
};

const displayedCanonical = (stored: string, isPublished: boolean, slugVal: string) =>
  stored ? stored : isPublished ? autoCanonicalFor(slugVal) : "";

function Inner() {
  const { id } = useParams();
  const nav = useNavigate();
  const location = useLocation();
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
  const [saved, setSaved] = useState<SavedSnapshot>(EMPTY_SNAPSHOT);
  const [guardOpen, setGuardOpen] = useState(false);
  const pendingNavRef = useRef<{ to: string; proceed: () => void } | null>(null);

  // While true, the next content change is Quill's mount-time normalization
  // echo for a just-loaded (or just-restored) post: react-quill-new applies
  // the HTML through the clipboard on mount and reports back getSemanticHTML,
  // which can differ in string form from the stored HTML. Adopt that echo
  // as the baseline instead of flagging it as a user edit. A timeout clears
  // the flag for the no-echo case (already-stable HTML) so real edits are
  // never swallowed — the echo fires synchronously during mount, while a
  // user cannot type before the editor has painted.
  const normalizePendingRef = useRef(false);
  const armNormalizeAdoption = useCallback(() => {
    normalizePendingRef.current = true;
    window.setTimeout(() => { normalizePendingRef.current = false; }, 0);
  }, []);

  const handleContentChange = useCallback((html: string) => {
    setContent(html);
    if (normalizePendingRef.current) {
      normalizePendingRef.current = false;
      setSaved((prev) => ({ ...prev, content: html }));
    }
  }, []);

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
        // Treat as "auto" if blank or matches the auto-derived URL for the saved slug.
        // The field (and the snapshot) must hold the DISPLAYED canonical: for a
        // published post with a blank stored canonical the auto-sync effect
        // fills in the auto URL, and snapshotting "" would read as dirty.
        const autoForSaved = autoCanonicalFor(data.slug);
        const shownCanonical = displayedCanonical(savedCanonical, data.published, data.slug);
        setCanonicalUrl(shownCanonical);
        setCanonicalTouched(!!savedCanonical && savedCanonical !== autoForSaved);
        setContent(data.content ?? "");
        setFeatureImage(data.feature_image ?? "");
        setCategoryId(data.category_id ?? "");
        setPublished(data.published);
        setSaved({
          title: data.title,
          slug: slugify(data.slug),
          slugTouched: true,
          excerpt: data.excerpt ?? "",
          metaTitle: data.meta_title ?? "",
          metaDescription: data.meta_description ?? "",
          canonicalUrl: shownCanonical,
          canonicalTouched: !!savedCanonical && savedCanonical !== autoForSaved,
          content: data.content ?? "",
          featureImage: data.feature_image ?? "",
          categoryId: data.category_id ?? "",
          published: data.published,
        });
        armNormalizeAdoption();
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

  const save = async (publishNow?: boolean, opts?: { skipNavigate?: boolean }): Promise<boolean> => {
    if (!title.trim() || !slug.trim()) { toast.error("Title and slug required"); return false; }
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
      if (error) { toast.error(error.message); setSaving(false); return false; }
      postId = data.id; postSlug = data.slug;
    } else {
      const { error } = await supabase.from("posts").update(payload).eq("id", id!);
      if (error) { toast.error(error.message); setSaving(false); return false; }
    }

    // Slug change on an existing published post: keep the old URL working by
    // creating (or updating) a 301 redirect from the old blog URL to the new
    // one, so old links never land on Page Not Found. This must never fail
    // the save itself, so errors are only logged. Drafts are skipped: their
    // old URL was never public.
    if (!isNew && saved?.slug && saved.slug !== payload.slug && finalPublished) {
      const oldPath = `/blog/${saved.slug}`;
      const newPath = `/blog/${payload.slug}`;
      supabase
        .from("redirects")
        .upsert(
          { source: oldPath, destination: newPath, status_code: 301, enabled: true, note: "Auto-created on slug change" },
          { onConflict: "source" },
        )
        .then(({ error }) => {
          if (error) console.error("Auto-redirect creation failed:", error.message);
        });
    }

    toast.success("Saved");
    setPublished(finalPublished);
    // Reset the dirty baseline to exactly what was stored (slug stored
    // slugified, canonical stored trimmed), so the guard does not fire
    // for the save's own follow-up navigation. The canonical baseline is
    // the DISPLAYED value: with auto mode on, the effect refills the auto
    // URL after setPublished, so snapshotting a blank stored value would
    // read as dirty (e.g. publishing a draft whose canonical was blank).
    setSaved({
      title,
      slug: payload.slug,
      slugTouched,
      excerpt,
      metaTitle,
      metaDescription,
      canonicalUrl: displayedCanonical(payload.canonical_url ?? "", finalPublished, payload.slug),
      canonicalTouched,
      content,
      featureImage: featureImage || "",
      categoryId: categoryId || "",
      published: finalPublished,
    });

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
    if (isNew && postId && !opts?.skipNavigate) nav(`/admin/edit/${postId}`);
    return true;
  };

  // --- Unsaved-changes guard ---
  // Dirty when any field differs from its last-saved/loaded values. Slug
  // and canonical are compared normalized (slugified / trimmed) because
  // save() stores them that way.
  const isDirty = useMemo(() => {
    if (loading) return false;
    return (
      title !== saved.title ||
      slugify(slug) !== saved.slug ||
      excerpt !== saved.excerpt ||
      metaTitle !== saved.metaTitle ||
      metaDescription !== saved.metaDescription ||
      canonicalUrl.trim() !== saved.canonicalUrl ||
      normContent(content) !== normContent(saved.content) ||
      featureImage !== saved.featureImage ||
      categoryId !== saved.categoryId ||
      published !== saved.published
    );
  }, [loading, title, slug, excerpt, metaTitle, metaDescription, canonicalUrl, content, featureImage, categoryId, published, saved]);

  const resetToSnapshot = useCallback((snap: SavedSnapshot) => {
    setTitle(snap.title);
    setSlug(snap.slug);
    setSlugTouched(snap.slugTouched);
    setExcerpt(snap.excerpt);
    setMetaTitle(snap.metaTitle);
    setMetaDescription(snap.metaDescription);
    setCanonicalUrl(snap.canonicalUrl);
    setCanonicalTouched(snap.canonicalTouched);
    setContent(snap.content);
    setFeatureImage(snap.featureImage);
    setCategoryId(snap.categoryId);
    setPublished(snap.published);
    // Restoring content re-applies it through Quill, which may echo back a
    // normalized form — adopt that echo as the baseline (same as on load)
    // so a just-discarded editor does not instantly read as dirty again.
    armNormalizeAdoption();
  }, [armNormalizeAdoption]);

  // Called by AdminLayout instead of navigating when the user clicks a
  // sidebar/footer navigation item. Navigation only happens via proceed(),
  // so the dialog can save or discard first.
  const requestNavigation = useCallback((to: string, proceed: () => void) => {
    if (!isDirty) { proceed(); return; }
    pendingNavRef.current = { to, proceed };
    setGuardOpen(true);
  }, [isDirty]);

  const cancelGuard = useCallback(() => {
    pendingNavRef.current = null;
    setGuardOpen(false);
  }, []);

  const discardGuard = useCallback(() => {
    const pending = pendingNavRef.current;
    pendingNavRef.current = null;
    setGuardOpen(false);
    if (!pending) return;
    // Navigating to the page we are already on does not unmount the
    // editor, so discard the visible edits explicitly.
    if (pending.to === location.pathname) resetToSnapshot(saved);
    pending.proceed();
  }, [location.pathname, resetToSnapshot, saved]);

  const saveGuard = useCallback(async () => {
    const ok = await save(false, { skipNavigate: true });
    if (!ok) return; // validation/API error already toasted; stay in dialog
    const pending = pendingNavRef.current;
    pendingNavRef.current = null;
    setGuardOpen(false);
    if (!pending) return;
    // Saving then "continuing" to a fresh New Post page should leave a
    // clean editor behind (same-page navigation does not unmount).
    if (pending.to === location.pathname && isNew) resetToSnapshot(EMPTY_SNAPSHOT);
    pending.proceed();
  }, [location.pathname, isNew, resetToSnapshot]);

  // Tab close / refresh / same-tab URL typing: browsers only allow a
  // generic prompt here, but it still prevents silent data loss.
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  return (
    <AdminLayout
      title={isNew ? "New Post" : "Edit Post"}
      interceptNavigation={requestNavigation}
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
              <Link
                to="/admin/categories"
                onClick={(e) => {
                  if (isDirty) {
                    e.preventDefault();
                    pendingNavRef.current = {
                      to: "/admin/categories",
                      proceed: () => nav("/admin/categories"),
                    };
                    setGuardOpen(true);
                  }
                }}
                className="block text-xs text-primary hover:underline"
              >
                Manage categories
              </Link>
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
            <RichEditor value={content} onChange={handleContentChange} />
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

      <AlertDialog
        open={guardOpen}
        onOpenChange={(open) => { if (!open) cancelGuard(); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes in this post. Do you want to save them before leaving?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button onClick={saveGuard} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Save
            </Button>
            <Button variant="outline" onClick={discardGuard} disabled={saving}>Don't save</Button>
            <Button variant="ghost" onClick={cancelGuard} disabled={saving}>Cancel</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}

export default function AdminPostEditor() {
  return <AdminGuard><Inner /></AdminGuard>;
}
