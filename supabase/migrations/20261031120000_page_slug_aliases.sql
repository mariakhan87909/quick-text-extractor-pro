-- Page slug aliases: lets an admin-set slug serve the real page.
-- When an admin renames a page's path in Admin -> Page SEO (e.g. the ES
-- merge-pdf row from /es/merge-pdf to /es/unir-pdf), AdminPages upserts a row
-- here mapping the new path to the real route. The site's catch-all route
-- (SlugAliasPage) resolves the alias and renders the base page AT the alias
-- URL, so the page itself shows at the slug the admin set. No redirect: the
-- URL stays the alias.
-- Run once in the Supabase SQL Editor. Safe to run before the code deploys:
-- until then nothing reads this table.

CREATE TABLE public.page_slug_aliases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL UNIQUE,
  base_path text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.page_slug_aliases TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.page_slug_aliases TO authenticated;
GRANT ALL ON public.page_slug_aliases TO service_role;

ALTER TABLE public.page_slug_aliases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read enabled aliases" ON public.page_slug_aliases
  FOR SELECT USING (enabled = true);
CREATE POLICY "Admins can read all aliases" ON public.page_slug_aliases
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert aliases" ON public.page_slug_aliases
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update aliases" ON public.page_slug_aliases
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete aliases" ON public.page_slug_aliases
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER page_slug_aliases_set_updated_at
  BEFORE UPDATE ON public.page_slug_aliases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed: the ES merge-pdf slug was already renamed in Page SEO from
-- /es/merge-pdf to /es/unir-pdf before this table existed, so no alias was
-- recorded for it. This row makes /es/unir-pdf serve the merge-pdf tool.
INSERT INTO public.page_slug_aliases (path, base_path, note)
VALUES ('/es/unir-pdf', '/es/merge-pdf', 'Seed: ES merge-pdf slug renamed in Page SEO')
ON CONFLICT (path) DO NOTHING;
