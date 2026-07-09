
CREATE TABLE public.admin_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  admin_slug text UNIQUE,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.admin_settings TO anon, authenticated;
GRANT ALL ON public.admin_settings TO service_role;

ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read admin settings"
  ON public.admin_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can update admin settings"
  ON public.admin_settings FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

INSERT INTO public.admin_settings (id) VALUES (1) ON CONFLICT DO NOTHING;
