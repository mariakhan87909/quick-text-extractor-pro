
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TABLE public.site_code_injection (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot text NOT NULL UNIQUE CHECK (slot IN ('header','body_start','body_end','footer')),
  code text NOT NULL DEFAULT '',
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.site_code_injection TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_code_injection TO authenticated;
GRANT ALL ON public.site_code_injection TO service_role;

ALTER TABLE public.site_code_injection ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read enabled code injection"
  ON public.site_code_injection FOR SELECT
  USING (enabled = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert code injection"
  ON public.site_code_injection FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update code injection"
  ON public.site_code_injection FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete code injection"
  ON public.site_code_injection FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_site_code_injection_updated_at
  BEFORE UPDATE ON public.site_code_injection
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.site_code_injection (slot, code, enabled) VALUES
  ('header','',true),
  ('body_start','',true),
  ('body_end','',true),
  ('footer','',true)
ON CONFLICT (slot) DO NOTHING;

CREATE TABLE public.ads_placements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot text NOT NULL UNIQUE,
  name text NOT NULL,
  code text NOT NULL DEFAULT '',
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ads_placements TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ads_placements TO authenticated;
GRANT ALL ON public.ads_placements TO service_role;

ALTER TABLE public.ads_placements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read enabled ads"
  ON public.ads_placements FOR SELECT
  USING (enabled = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert ads"
  ON public.ads_placements FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update ads"
  ON public.ads_placements FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete ads"
  ON public.ads_placements FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_ads_placements_updated_at
  BEFORE UPDATE ON public.ads_placements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.ads_placements (slot, name, code, enabled) VALUES
  ('home_top','Home - Above tool','',true),
  ('home_below_tool','Home - Below tool','',true),
  ('home_bottom','Home - Bottom of page','',true),
  ('blog_top','Blog post - Top','',true),
  ('blog_in_article','Blog post - In article','',true),
  ('blog_bottom','Blog post - Bottom','',true),
  ('sidebar','Sidebar','',true),
  ('tool_pages_top','Tool pages - Top','',true),
  ('tool_pages_bottom','Tool pages - Bottom','',true)
ON CONFLICT (slot) DO NOTHING;
