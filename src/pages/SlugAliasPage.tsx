import { Fragment, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { englishSlug, legacyLocaleRedirect } from "@/i18n/locales";
import { supabase } from "@/integrations/supabase/client";
import { ROUTE_ELEMENTS } from "@/lib/routeElements";
import NotFound from "./NotFound";
import { resolvePageAlias } from "@/utils/resolvePageAlias";

/**
 * Catch-all for admin-set slugs. When an admin renames a page's path in
 * Admin -> Page SEO (e.g. the ES merge-pdf row from /es/merge-pdf to
 * /es/unir-pdf), AdminPages records an alias row mapping the new path to the
 * real route. This page resolves that alias and renders the base page AT the
 * alias URL — the URL stays the slug the admin set, and the page itself shows.
 * This is not a redirect: nothing navigates away.
 *
 * Resolution follows alias chains (repeated renames: A -> B -> C) up to 5
 * hops, with a visited set so a cycle can never loop forever. If the alias
 * table does not exist yet (migration not run), if the lookup fails, or if no
 * chain reaches a real route, it falls through to the normal 404 page — never
 * a crash, never a blank page.
 */
/** Admin aliases created before slugs were translated still point at old
 *  English-slug locale paths (/es/merge-pdf); map those to the new route. */
const ROUTES_WITH_LEGACY: Record<string, ReactNode> = { ...ROUTE_ELEMENTS };
for (const [path, el] of Object.entries(ROUTE_ELEMENTS)) {
  const m = path.match(/^\/(es|fr|pt|ru)(\/[^/]+)$/);
  if (!m) continue;
  const en = englishSlug(m[1], m[2]);
  if (en !== m[2]) ROUTES_WITH_LEGACY[`/${m[1]}${en}`] = el;
}

async function resolveAliasElement(startPath: string): Promise<ReactNode | null> {
  return resolvePageAlias(startPath, ROUTES_WITH_LEGACY, async (current) => {
    const candidates = current === "/" ? ["/"] : [current, current + "/"];
    const { data } = await supabase
      .from("page_slug_aliases")
      .select("base_path")
      .eq("enabled", true)
      .in("path", candidates)
      .limit(1);
    const base = (data?.[0] as { base_path: string } | undefined)?.base_path;
    if (!base) return null;
    return base;
  });
}

const SlugAliasPage = () => {
  const { pathname, search, hash } = useLocation();
  const legacy = legacyLocaleRedirect(pathname);
  const [state, setState] = useState<{ status: "checking" | "done"; element: ReactNode | null }>({
    status: "checking",
    element: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "checking", element: null });
    resolveAliasElement(pathname)
      .then((element) => {
        if (!cancelled) setState({ status: "done", element });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "done", element: null });
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (legacy) return <Navigate to={legacy + search + hash} replace />;
  if (state.status === "checking") return null;
  if (state.element) {
    // Key by the alias URL so navigating between aliases remounts the page,
    // the way navigating between real routes does.
    return <Fragment key={pathname}>{state.element}</Fragment>;
  }
  // No alias (or table missing / lookup failed): the normal 404 page, which
  // itself still applies any enabled redirect row before rendering 404.
  return <NotFound />;
};

export default SlugAliasPage;
