DROP POLICY IF EXISTS "Anyone can insert a rating" ON public.ratings;
CREATE POLICY "Anyone can insert a valid rating"
ON public.ratings
FOR INSERT
TO anon, authenticated
WITH CHECK (
  rating BETWEEN 1 AND 5
  AND browser_id IS NOT NULL
  AND length(browser_id) BETWEEN 1 AND 128
);