import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface RatingStats {
  ratingValue: string;
  reviewCount: string;
}

export const useRatingStats = (): RatingStats => {
  const [stats, setStats] = useState<RatingStats>({ ratingValue: '4.8', reviewCount: '100' });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('submit-rating', {
          method: 'GET',
        });
        if (!error && data && data.totalRatings > 0) {
          setStats({
            ratingValue: data.averageRating.toString(),
            reviewCount: data.totalRatings.toString()
          });
        }
      } catch (e) {
        console.error('Failed to fetch rating stats:', e);
      }
    };
    fetchStats();
  }, []);

  return stats;
};
