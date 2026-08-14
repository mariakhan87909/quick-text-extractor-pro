import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PricingPlan {
  id: string;
  placement: string;
  plan_key: string;
  name: string;
  price: string;
  period_label: string;
  description: string | null;
  features: string[];
  highlighted: boolean;
  sort_order: number;
  enabled: boolean;
}

export function usePricingPlans(placement: 'home' | 'modal' | 'limit' | 'limit_bulk') {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data } = await supabase
        .from('pricing_plans')
        .select('*')
        .eq('placement', placement)
        .eq('enabled', true)
        .order('sort_order', { ascending: true });
      if (!active) return;
      setPlans((data as PricingPlan[]) || []);
      setLoading(false);
    };
    load();

    const channel = supabase
      .channel(`pricing-plans-${placement}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pricing_plans' }, load)
      .subscribe();

    const onFocus = () => load();
    const onVisible = () => { if (document.visibilityState === 'visible') load(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    const interval = window.setInterval(load, 30000);

    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [placement]);

  return { plans, loading };
}
