CREATE TABLE public.pricing_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  placement text NOT NULL DEFAULT 'home',
  plan_key text NOT NULL,
  name text NOT NULL DEFAULT '',
  price text NOT NULL DEFAULT '',
  period_label text NOT NULL DEFAULT 'monthly',
  description text,
  features text[] NOT NULL DEFAULT '{}',
  highlighted boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.pricing_plans TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pricing_plans TO authenticated;
GRANT ALL ON public.pricing_plans TO service_role;

ALTER TABLE public.pricing_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read enabled pricing plans" ON public.pricing_plans
FOR SELECT USING (enabled = true OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins insert pricing plans" ON public.pricing_plans
FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins update pricing plans" ON public.pricing_plans
FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins delete pricing plans" ON public.pricing_plans
FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER pricing_plans_set_updated_at
BEFORE UPDATE ON public.pricing_plans
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.pricing_plans (placement, plan_key, name, price, period_label, description, features, highlighted, sort_order) VALUES
('home','basic','Basic','$6','monthly','Perfect for light users', ARRAY['70 images per submission','100,000 Total Credits','File size upto 30 MB','No Daily Limit','5X faster conversion','No ads & captcha'], false, 1),
('home','pro','Pro','$9','monthly','Best for professionals', ARRAY['70 images per submission','100,000 Total Credits','File size upto 30 MB','No Daily Limit','5X faster conversion','No ads & captcha'], false, 2),
('home','premium','Premium','$40','monthly','Maximum power', ARRAY['70 images per submission','100,000 Total Credits','File size upto 30 MB','No Daily Limit','5X faster conversion','No ads & captcha'], true, 3),
('modal','monthly','Monthly','$40','monthly',NULL, ARRAY['1000 Images per Batch','5X Faster Conversion','1,200,000 Total Credits','No Daily Limit','File size up to 30 MB','No ads & captcha'], false, 1),
('modal','yearly','Yearly','$200','yearly',NULL, ARRAY['1000 Images per Batch','5X Faster Conversion','1,200,000 Total Credits','No Daily Limit','File size up to 30 MB','No ads & captcha'], true, 2),
('limit','monthly','Monthly','$40','monthly',NULL, ARRAY['1000 images per submission','1,200,000 Total Credits','File size upto 30 MB','No Daily Limit','5X faster conversion','No ads & captcha'], false, 1),
('limit','yearly','Yearly','$200','yearly',NULL, ARRAY['1000 images per submission','1,200,000 Total Credits','File size upto 30 MB','No Daily Limit','5X faster conversion','No ads & captcha'], false, 2);