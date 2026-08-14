/**
 * Single source of truth for every public page on the site.
 *
 * ➜ Jab bhi koi NAYA page banao, uska path yahan add kar do.
 *    Admin → Page SEO khud-ba-khud us page ko list kar lega
 *    (auto-sync on load), taake meta title/description/canonical
 *    wahin se manage ho sakein.
 *
 * Admin routes and dynamic routes (like /blog/:id) are excluded on purpose.
 */
export interface SiteRoute {
  path: string;
  label: string;
  /** Group used only for display/ordering in the admin list. */
  group: "main" | "tools" | "language" | "info";
}

export const SITE_ROUTES: SiteRoute[] = [
  { path: "/", label: "Home", group: "main" },
  { path: "/features", label: "Features", group: "main" },
  { path: "/blog", label: "Blog", group: "main" },

  { path: "/bulk-image-to-text", label: "Bulk Image to Text", group: "tools" },
  { path: "/pdf-to-text", label: "PDF to Text", group: "tools" },
  { path: "/pdf-to-word", label: "PDF to Word", group: "tools" },
  { path: "/pdf-to-image", label: "PDF to Image", group: "tools" },
  { path: "/image-to-pdf", label: "Image to PDF", group: "tools" },

  { path: "/es", label: "Spanish Home", group: "language" },
  { path: "/fr", label: "French Home", group: "language" },
  { path: "/ru", label: "Russian Home", group: "language" },
  { path: "/pt", label: "Portuguese Home", group: "language" },

  { path: "/account", label: "My Account", group: "info" },
  { path: "/about", label: "About", group: "info" },
  { path: "/contact", label: "Contact", group: "info" },
  { path: "/privacy", label: "Privacy Policy", group: "info" },
];

export const SITE_ROUTE_PATHS = SITE_ROUTES.map((r) => r.path);

export const routeLabel = (path: string) =>
  SITE_ROUTES.find((r) => r.path === path)?.label ?? "";
