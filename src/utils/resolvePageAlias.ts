export const normalizeAliasPath = (pathname: string) =>
  pathname !== "/" ? pathname.replace(/\/+$/, "") : pathname;

/** Resolve renamed pages without navigating away; bound chains and reject cycles. */
export async function resolvePageAlias<T>(
  startPath: string,
  routes: Record<string, T>,
  lookup: (path: string) => Promise<string | null>,
): Promise<T | null> {
  const visited = new Set<string>();
  let current = normalizeAliasPath(startPath);
  for (let hop = 0; hop < 5; hop++) {
    if (visited.has(current)) return null;
    visited.add(current);
    const base = await lookup(current);
    if (!base) return null;
    const normalizedBase = normalizeAliasPath(base.trim());
    if (Object.prototype.hasOwnProperty.call(routes, normalizedBase)) return routes[normalizedBase];
    current = normalizedBase;
  }
  return null;
}