ALTER TABLE public.page_seo REPLICA IDENTITY FULL;
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.page_seo;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
END $$;