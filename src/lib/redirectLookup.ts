import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const normalizePath = (pathname: string) =>
  pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

/**
 * Looks up an enabled row in the `redirects` table for the current path and
 * navigates to its destination when one matches. This makes Admin → Redirects
 * work at runtime for every page type (blog posts, tools, info pages) without
 * waiting for a manual vercel.json export: an old URL after a slug change
 * lands on the new page instead of Page Not Found.
 *
 * Returns true while the lookup is running or a redirect is in progress, so
 * callers can hold their 404 UI until the outcome is known. Returns false
 * when no redirect matches (caller renders its normal 404 UI).
 */
export function useRedirectLookup(enabled: boolean): boolean {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [pending, setPending] = useState(enabled);

  useEffect(() => {
    if (!enabled) {
      setPending(false);
      return;
    }
    setPending(true);
    let cancelled = false;
    const normalized = normalizePath(pathname);
    // Match the stored source with or without a trailing slash.
    const candidates = normalized === "/" ? ["/"] : [normalized, normalized + "/"];
    supabase
      .from("redirects")
      .select("source, destination")
      .eq("enabled", true)
      .in("source", candidates)
      .limit(1)
      .then(
        ({ data }) => {
        if (cancelled) return;
        const dest = (data?.[0] as { source: string; destination: string } | undefined)?.destination?.trim();
        if (!dest) {
          setPending(false);
          return;
        }
        // Loop guard: never redirect a path to itself.
        if (normalizePath(dest) === normalized) {
          setPending(false);
          return;
        }
        if (dest.startsWith("http://") || dest.startsWith("https://") || dest.startsWith("//")) {
          window.location.assign(dest);
          return;
        }
        if (dest.startsWith("/")) {
          navigate(dest, { replace: true });
          return;
        }
        // Anything else is not a usable destination; fall through to 404.
        setPending(false);
      },
      () => {
        if (!cancelled) setPending(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [pathname, enabled, navigate]);

  return pending;
}
