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
  { path: "/image-translator", label: "Image Translator", group: "tools" },
  { path: "/jpg-to-word", label: "JPG to Word", group: "tools" },
  { path: "/jpg-to-excel", label: "JPG to Excel", group: "tools" },
  { path: "/text-to-pdf", label: "Text to PDF", group: "tools" },
  { path: "/text-to-word", label: "Text to Word", group: "tools" },
  { path: "/text-to-image", label: "Text to Image", group: "tools" },
  { path: "/invert-image", label: "Invert Image", group: "tools" },
  { path: "/pdf-to-jpg", label: "PDF to JPG", group: "tools" },
  { path: "/merge-pdf", label: "Merge PDF", group: "tools" },
  { path: "/split-pdf", label: "Split PDF", group: "tools" },
  { path: "/pdf-to-html", label: "PDF to HTML", group: "tools" },
  { path: "/html-to-pdf", label: "HTML to PDF", group: "tools" },
  { path: "/pdf-to-excel", label: "PDF to Excel", group: "tools" },
  { path: "/pdf-to-csv", label: "PDF to CSV", group: "tools" },
  { path: "/word-to-pdf", label: "Word to PDF", group: "tools" },
  { path: "/word-to-jpg", label: "Word to JPG", group: "tools" },
  { path: "/word-to-excel", label: "Word to Excel", group: "tools" },
  { path: "/ppt-to-pdf", label: "PPT to PDF", group: "tools" },
  { path: "/excel-to-jpg", label: "Excel to JPG", group: "tools" },
  { path: "/excel-to-csv", label: "Excel to CSV", group: "tools" },
  { path: "/csv-to-excel", label: "CSV to Excel", group: "tools" },
  { path: "/excel-to-pdf", label: "Excel to PDF", group: "tools" },
  { path: "/qr-code-generator", label: "QR Code Generator", group: "tools" },
  { path: "/qr-code-scanner", label: "QR Code Scanner", group: "tools" },
  { path: "/barcode-scanner", label: "Barcode Scanner", group: "tools" },

  { path: "/es", label: "Spanish Home", group: "language" },
  { path: "/fr", label: "French Home", group: "language" },
  { path: "/ru", label: "Russian Home", group: "language" },
  { path: "/pt", label: "Portuguese Home", group: "language" },

  { path: "/account", label: "My Account", group: "info" },
  { path: "/about", label: "About", group: "info" },
  { path: "/contact", label: "Contact", group: "info" },
  { path: "/privacy", label: "Privacy Policy", group: "info" },
  { path: "/terms", label: "Terms & Conditions", group: "info" },
];

export const SITE_ROUTE_PATHS = SITE_ROUTES.map((r) => r.path);

export const routeLabel = (path: string) =>
  SITE_ROUTES.find((r) => r.path === path)?.label ?? "";
