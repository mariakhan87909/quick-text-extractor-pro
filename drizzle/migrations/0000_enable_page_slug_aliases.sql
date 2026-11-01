CREATE TABLE public.page_slug_aliases (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), path text NOT NULL UNIQUE, base_path text NOT NULL,
 enabled boolean NOT NULL DEFAULT true, note text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.page_slug_aliases TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.page_slug_aliases TO authenticated;
GRANT ALL ON public.page_slug_aliases TO service_role;
ALTER TABLE public.page_slug_aliases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read enabled aliases" ON public.page_slug_aliases FOR SELECT USING (enabled = true);
CREATE POLICY "Admins can read all aliases" ON public.page_slug_aliases FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert aliases" ON public.page_slug_aliases FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update aliases" ON public.page_slug_aliases FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete aliases" ON public.page_slug_aliases FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER page_slug_aliases_set_updated_at BEFORE UPDATE ON public.page_slug_aliases FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE FUNCTION public.record_page_slug_change() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE real_path text; existing_base text;
BEGIN
 IF NEW.path IS NOT DISTINCT FROM OLD.path THEN RETURN NEW; END IF;
 SELECT base_path INTO real_path FROM public.page_slug_aliases WHERE path = OLD.path AND enabled = true;
 real_path := COALESCE(real_path, OLD.path);
 IF NEW.path = real_path THEN RETURN NEW; END IF;
 SELECT base_path INTO existing_base FROM public.page_slug_aliases WHERE path = NEW.path;
 IF existing_base IS NOT NULL AND existing_base <> real_path THEN RAISE EXCEPTION 'This slug is already used by another page'; END IF;
 INSERT INTO public.page_slug_aliases(path, base_path, enabled, note) VALUES (NEW.path, real_path, true, 'Auto-created on slug change')
 ON CONFLICT (path) DO UPDATE SET base_path = EXCLUDED.base_path, enabled = true;
 RETURN NEW;
END; $$;
CREATE TRIGGER page_seo_record_slug_change AFTER UPDATE OF path ON public.page_seo FOR EACH ROW EXECUTE FUNCTION public.record_page_slug_change();