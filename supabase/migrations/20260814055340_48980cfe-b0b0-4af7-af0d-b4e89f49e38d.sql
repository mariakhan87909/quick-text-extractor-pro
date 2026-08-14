ALTER TABLE public.admin_settings ADD COLUMN IF NOT EXISTS bulk_requires_payment boolean NOT NULL DEFAULT false;
INSERT INTO public.admin_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;