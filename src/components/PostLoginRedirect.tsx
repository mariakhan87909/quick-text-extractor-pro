import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

/**
 * Wrap the entire app. After OAuth (Google) we come back to the app origin
 * ("/"). If a `post_login_redirect` was stored before sign-in AND a session
 * exists, jump to that path.
 */
export default function PostLoginRedirect({ children }: { children: React.ReactNode }) {
  const nav = useNavigate();

  useEffect(() => {
    const attempt = async () => {
      const target = sessionStorage.getItem("post_login_redirect");
      if (!target) return;
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        sessionStorage.removeItem("post_login_redirect");
        nav(target, { replace: true });
      }
    };
    attempt();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      const target = sessionStorage.getItem("post_login_redirect");
      if (s && target) {
        sessionStorage.removeItem("post_login_redirect");
        nav(target, { replace: true });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [nav]);

  return <>{children}</>;
}
