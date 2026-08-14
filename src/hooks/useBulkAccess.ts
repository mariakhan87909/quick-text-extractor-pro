import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/**
 * Reads the admin-controlled monetisation switches and the user's plan.
 * - `locked`: bulk tool must not run until the user buys a plan.
 * - `freeImageLimit`: max images a free user may convert at once (null = unlimited).
 */
export function useBulkAccess() {
  const { user, loading: authLoading } = useAuth();
  const [settings, setSettings] = useState<{
    bulk_requires_payment: boolean;
    free_limit_enabled: boolean;
    free_image_limit: number;
  } | null>(null);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    let active = true;
    supabase
      .from("admin_settings")
      .select("bulk_requires_payment, free_limit_enabled, free_image_limit")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setSettings({
          bulk_requires_payment: !!data?.bulk_requires_payment,
          free_limit_enabled: data?.free_limit_enabled ?? true,
          free_image_limit: data?.free_image_limit ?? 5,
        });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!user) {
      setIsPremium(false);
      return;
    }
    supabase
      .from("profiles")
      .select("plan")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setIsPremium((data?.plan ?? "free") !== "free");
      });
    return () => {
      active = false;
    };
  }, [user]);

  const loading = settings === null || authLoading;

  return {
    loading,
    requiresPayment: !!settings?.bulk_requires_payment,
    isPremium,
    locked: !loading && !!settings?.bulk_requires_payment && !isPremium,
    freeImageLimit:
      !loading && settings?.free_limit_enabled && !isPremium ? settings.free_image_limit : null,
  };
}
