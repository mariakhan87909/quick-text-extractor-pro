
-- Create ratings table for OCR tool ratings
CREATE TABLE public.ratings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  browser_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert a rating (public tool, no auth)
CREATE POLICY "Anyone can insert a rating"
ON public.ratings
FOR INSERT
WITH CHECK (true);

-- Allow anyone to read ratings (for aggregate display)
CREATE POLICY "Anyone can read ratings"
ON public.ratings
FOR SELECT
USING (true);

-- Index for fast aggregation
CREATE INDEX idx_ratings_rating ON public.ratings (rating);

-- Index for browser_id uniqueness check
CREATE UNIQUE INDEX idx_ratings_browser_id ON public.ratings (browser_id);
