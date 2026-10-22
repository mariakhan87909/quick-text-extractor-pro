/**
 * Locale registry for the multilingual SEO rollout (Phase B, 2026-10-22).
 *
 * English is the default (no prefix). Other locales live under a prefix:
 * /es/<slug>, /fr/<slug>, /pt/<slug>, /ru/<slug>. A slug appears in
 * LOCALIZED_SLUGS only once its translated copy module exists — hreflang
 * alternates and language-switcher targets are derived from this map, so a
 * page never advertises a locale version that does not exist.
 */
export const LOCALES = [
  { code: 'en', label: 'English', short: 'EN', og: 'en_US', prefix: '' },
  { code: 'es', label: 'Español', short: 'ES', og: 'es_ES', prefix: '/es' },
  { code: 'fr', label: 'Français', short: 'FR', og: 'fr_FR', prefix: '/fr' },
  { code: 'pt', label: 'Português', short: 'PT', og: 'pt_PT', prefix: '/pt' },
  { code: 'ru', label: 'Русский', short: 'RU', og: 'ru_RU', prefix: '/ru' },
] as const;

export type LocaleCode = (typeof LOCALES)[number]['code'];

export const NON_EN_LOCALES = LOCALES.filter((l) => l.code !== 'en');

/** Copy shape every localized ToolShell page provides per locale. */
export interface ToolCopy {
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  appName: string;
  appDescription: string;
  features: { title: string; text: string }[];
  howTo: string[];
  faqs: { q: string; a: string }[];
}

/** slug -> locales that have a real translated version (en is implicit). */
export const LOCALIZED_SLUGS: Record<string, LocaleCode[]> = {
  '/jpg-to-word': ['es', 'fr', 'pt', 'ru'],
  '/pdf-to-jpg': ['es', 'fr', 'pt', 'ru'],
  '/merge-pdf': ['es', 'fr', 'pt', 'ru'],
  '/pdf-to-excel': ['es', 'fr', 'pt', 'ru'],
  '/pdf-to-csv': ['es', 'fr', 'pt', 'ru'],
  '/word-to-pdf': ['es', 'fr', 'pt', 'ru'],
  '/word-to-jpg': ['es', 'fr', 'pt', 'ru'],
  '/word-to-excel': ['es', 'fr', 'pt', 'ru'],
  '/ppt-to-pdf': ['es', 'fr', 'pt', 'ru'],
  '/pdf-to-html': ['es', 'fr', 'pt', 'ru'],
  '/html-to-pdf': ['es', 'fr', 'pt', 'ru'],
  '/jpg-to-excel': ['es', 'fr', 'pt', 'ru'],
  '/excel-to-jpg': ['es', 'fr', 'pt', 'ru'],
  '/excel-to-csv': ['es', 'fr', 'pt', 'ru'],
  '/csv-to-excel': ['es', 'fr', 'pt', 'ru'],
  '/excel-to-pdf': ['es', 'fr', 'pt', 'ru'],
  '/text-to-pdf': ['es', 'fr', 'pt', 'ru'],
  '/text-to-word': ['es', 'fr', 'pt', 'ru'],
  '/text-to-image': ['es', 'fr', 'pt', 'ru'],
  '/invert-image': ['es', 'fr', 'pt', 'ru'],
  '/qr-code-generator': ['es', 'fr', 'pt', 'ru'],
  '/qr-code-scanner': ['es', 'fr', 'pt', 'ru'],
  '/barcode-scanner': ['es', 'fr', 'pt', 'ru'],
  '/image-translator': ['es', 'fr', 'pt', 'ru'],
  '/bulk-image-to-text': ['es', 'fr', 'pt', 'ru'],
  '/pdf-to-text': ['es', 'fr', 'pt', 'ru'],
  '/pdf-to-word': ['es', 'fr', 'pt', 'ru'],
  '/image-to-pdf': ['es', 'fr', 'pt', 'ru'],
  '/pdf-to-image': ['es', 'fr', 'pt', 'ru'],
  '/about': ['es', 'fr', 'pt', 'ru'],
  '/features': ['es', 'fr', 'pt', 'ru'],
  '/contact': ['es', 'fr', 'pt', 'ru'],
  '/privacy': ['es', 'fr', 'pt', 'ru'],
  '/terms': ['es', 'fr', 'pt', 'ru'],
};

export function localeMeta(code: LocaleCode) {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}

export function isLocalized(slug: string, locale: LocaleCode): boolean {
  if (locale === 'en') return true;
  return (LOCALIZED_SLUGS[slug] ?? []).includes(locale);
}

/** '/es/pdf-to-text' -> { locale: 'es', slug: '/pdf-to-text' }; '/es' -> slug '/'. */
export function splitPath(pathname: string): { locale: LocaleCode; slug: string } {
  const m = pathname.match(/^\/(es|fr|pt|ru)(\/.*)?$/);
  if (m) return { locale: m[1] as LocaleCode, slug: m[2] ?? '/' };
  return { locale: 'en', slug: pathname };
}

/** Path of `slug` in `locale` (no existence check — see bestPath). */
export function localePath(locale: LocaleCode, slug: string): string {
  const prefix = localeMeta(locale).prefix;
  if (slug === '/') return prefix === '' ? '/' : prefix;
  return prefix + slug;
}

/** Localized path when that version exists, otherwise the English path. */
export function bestPath(locale: LocaleCode, slug: string): string {
  return isLocalized(slug, locale) ? localePath(locale, slug) : slug;
}

/** Every existing version of a slug (en first) — the hreflang cluster. */
export function alternatePaths(slug: string): { locale: LocaleCode; path: string }[] {
  const out: { locale: LocaleCode; path: string }[] = [
    { locale: 'en', path: slug },
  ];
  for (const l of NON_EN_LOCALES) {
    if (isLocalized(slug, l.code)) {
      out.push({ locale: l.code, path: localePath(l.code, slug) });
    }
  }
  return out;
}
