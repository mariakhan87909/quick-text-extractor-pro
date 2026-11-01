import React, { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import SlugAliasPage from "@/pages/SlugAliasPage";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

/**
 * Matches "/:maybeAdminSlug". If the segment equals the admin_settings.admin_slug,
 * redirect to /admin (which will show login or dashboard depending on auth).
 * Otherwise resolve public page aliases before rendering 404.
 */
export default function CustomAdminRoute() {
  const { maybeAdminSlug } = useParams();
  const [state, setState] = useState<"loading" | "match" | "nomatch">("loading");

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    (async () => {
      const { data } = await supabase
        .from("admin_settings")
        .select("admin_slug")
        .eq("id", 1)
        .maybeSingle();
      if (cancelled) return;
      const slug = (data as any)?.admin_slug;
      if (slug && maybeAdminSlug && slug.toLowerCase() === maybeAdminSlug.toLowerCase()) {
        setState("match");
      } else {
        setState("nomatch");
      }
    })();
    return () => { cancelled = true; };
  }, [maybeAdminSlug]);

  if (state === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  if (state === "match") return <Navigate to="/admin" replace />;
  // Single-segment page slugs share this route with the custom admin URL.
  return <SlugAliasPage />;
}
