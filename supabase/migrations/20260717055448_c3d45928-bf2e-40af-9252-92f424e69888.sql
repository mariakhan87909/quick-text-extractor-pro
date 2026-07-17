GRANT SELECT ON public.ads_placements TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.ads_placements TO authenticated;
GRANT ALL ON public.ads_placements TO service_role;

GRANT SELECT ON public.site_code_injection TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_code_injection TO authenticated;
GRANT ALL ON public.site_code_injection TO service_role;