// Canonical production domain used for all canonical / og:url tags.
// Never derive canonicals from window.location.origin — preview & lovable.app
// subdomains would leak into <link rel="canonical">.
export const SITE_URL = "https://www.advimagetotext.com";

export const absoluteUrl = (path: string) => {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return SITE_URL + (path.startsWith("/") ? path : "/" + path);
};
