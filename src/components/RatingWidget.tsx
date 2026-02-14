import React, { useState, useEffect, useCallback } from 'react';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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

  const fetchStatus = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('submit-rating', {
        method: 'GET',
      });
      if (!error && data) {
        setHasRated(data.hasRated);
        setSelectedRating(data.userRating || 0);
        setStats({ totalRatings: data.totalRatings, averageRating: data.averageRating });
      }
    } catch (e) {
      console.error('Failed to fetch rating status:', e);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const handleRate = async (rating: number) => {
    if (hasRated || isSubmitting) return;
    setIsSubmitting(true);
    setSelectedRating(rating);

    try {
      const { data, error } = await supabase.functions.invoke('submit-rating', {
        method: 'POST',
        body: { rating },
      });

      if (error || (data && data.error === 'already_rated')) {
        setHasRated(true);
      } else if (data?.success) {
        setHasRated(true);
        fetchStatus();
      } else {
        setSelectedRating(0);
      }
    } catch (e) {
      console.error('Rating error:', e);
      setSelectedRating(0);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col items-center gap-2 py-4 mt-2">
      <p className="text-sm font-medium text-foreground">
        How was your experience?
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

      {hasRated && (
        <p className="text-xs text-green-600 dark:text-green-400">Thanks for rating!</p>
      )}

      {stats.totalRatings > 0 && (
        <p className="text-xs text-muted-foreground">
          {stats.averageRating} / 5 — {stats.totalRatings.toLocaleString()} rating{stats.totalRatings !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
};

export default RatingWidget;
