ALTER TABLE public.admin_settings
  ADD COLUMN IF NOT EXISTS free_limit_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS free_image_limit integer NOT NULL DEFAULT 5;