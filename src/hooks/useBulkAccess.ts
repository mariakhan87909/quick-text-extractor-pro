import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/**
 * Reads the admin-controlled "bulk requires payment" switch and the user's plan.
 * `locked` = the bulk tool must not run until the user buys a plan.
 */
export function useBulkAccess() {
  const { user, loading: authLoading } = useAuth();
  const [requiresPayment, setRequiresPayment] = useState<boolean | null>(null);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    let active = true;
    supabase
      .from("admin_settings")
      .select("bulk_requires_payment")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setRequiresPayment(!!data?.bulk_requires_payment);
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

  const loading = requiresPayment === null || authLoading;

  return {
    loading,
    requiresPayment: !!requiresPayment,
    isPremium,
    locked: !loading && !!requiresPayment && !isPremium,
  };
}
