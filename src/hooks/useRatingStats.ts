import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface RatingStats {
  ratingValue: string;
  reviewCount: string;
}

export const useRatingStats = (): RatingStats => {
  const [stats, setStats] = useState<RatingStats>({ ratingValue: '4.8', reviewCount: '100' });

  useEffect(() => {
    const fetch = async () => {
      const { data, error } = await supabase
        .from('ratings')
        .select('rating');
      
      if (!error && data && data.length > 0) {
        const total = data.length;
        const avg = data.reduce((sum, r) => sum + r.rating, 0) / total;
        setStats({
          ratingValue: (Math.round(avg * 10) / 10).toString(),
          reviewCount: total.toString()
        });
      }
    };
    fetch();
  }, []);

  return stats;
};
