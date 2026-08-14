ALTER TABLE public.pricing_plans REPLICA IDENTITY FULL;
DO $$ BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.pricing_plans;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END;
END $$;
GRANT SELECT ON public.pricing_plans TO anon, authenticated;
GRANT ALL ON public.pricing_plans TO service_role;