import React, { useState, useEffect, useCallback } from 'react';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const BROWSER_ID_KEY = 'ocr_rating_browser_id';
const RATED_KEY = 'ocr_has_rated';

const getBrowserId = (): string => {
  let id = localStorage.getItem(BROWSER_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(BROWSER_ID_KEY, id);
  }
  return id;
};

interface RatingStats {
  totalRatings: number;
  averageRating: number;
}

const RatingWidget: React.FC = () => {
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [hasRated, setHasRated] = useState(false);
  const [stats, setStats] = useState<RatingStats>({ totalRatings: 0, averageRating: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const fetchStats = useCallback(async () => {
    const { data, error } = await supabase
      .from('ratings')
      .select('rating');
    
    if (!error && data && data.length > 0) {
      const total = data.length;
      const avg = data.reduce((sum, r) => sum + r.rating, 0) / total;
      setStats({ totalRatings: total, averageRating: Math.round(avg * 10) / 10 });
    }
  }, []);

  useEffect(() => {
    const rated = localStorage.getItem(RATED_KEY);
    if (rated) {
      setHasRated(true);
      setSelectedRating(parseInt(rated));
    }
    fetchStats();
  }, [fetchStats]);

  const handleRate = async (rating: number) => {
    if (hasRated || isSubmitting) return;
    setIsSubmitting(true);
    setSelectedRating(rating);

    const browserId = getBrowserId();
    const { error } = await supabase
      .from('ratings')
      .insert({ rating, browser_id: browserId });

    if (error) {
      if (error.code === '23505') {
        // Duplicate - already rated
        localStorage.setItem(RATED_KEY, String(rating));
        setHasRated(true);
        toast({ title: 'Already rated', description: 'You have already submitted a rating.' });
      } else {
        console.error('Rating error:', error);
        toast({ title: 'Error', description: 'Failed to submit rating. Please try again.', variant: 'destructive' });
        setSelectedRating(0);
      }
    } else {
      localStorage.setItem(RATED_KEY, String(rating));
      setHasRated(true);
      toast({ title: 'Thank you!', description: 'Your rating has been submitted.' });
      fetchStats();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col items-center gap-2 py-4 mt-2">
      <p className="text-sm font-medium text-foreground">
        {hasRated ? 'Thanks for rating!' : 'How was your experience?'}
      </p>
      
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= (hoveredStar || selectedRating);
          return (
            <button
              key={star}
              onClick={() => handleRate(star)}
              onMouseEnter={() => !hasRated && setHoveredStar(star)}
              onMouseLeave={() => !hasRated && setHoveredStar(0)}
              disabled={hasRated || isSubmitting}
              className={`p-0.5 transition-transform duration-150 ${
                !hasRated ? 'hover:scale-125 cursor-pointer' : 'cursor-default'
              }`}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            >
              <Star
                className={`h-7 w-7 transition-colors duration-150 ${
                  isFilled
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-muted-foreground/40'
                }`}
              />
            </button>
          );
        })}
      </div>

      {stats.totalRatings > 0 && (
        <p className="text-xs text-muted-foreground">
          {stats.averageRating} / 5 — {stats.totalRatings.toLocaleString()} rating{stats.totalRatings !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
};

export default RatingWidget;
