import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_URL } from '@/lib/site';
import { alternatePaths, localeMeta, type LocaleCode } from '@/i18n/locales';
import { SHELL_CHROME } from '@/i18n/chrome';

export interface ContentSeoProps {
  slug: string;
  locale: LocaleCode;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  twTitle: string;
  twDescription: string;
  crumbName: string;
  keywords?: string;
  faqs?: { q: string; a: string }[];
}

/**
 * Shared SEO head for localized content pages (About, Features, Contact,
 * Privacy, Terms): localized title/meta/canonical, full hreflang cluster,
 * og:locale, breadcrumb schema and optional FAQ schema.
 */
const ContentSeo: React.FC<ContentSeoProps> = ({
  slug, locale, title, description, ogTitle, ogDescription, twTitle, twDescription, crumbName, keywords, faqs,
}) => {
  const meta = localeMeta(locale);
  const canonical = `${SITE_URL}${slug === '/' ? meta.prefix || '/' : `${meta.prefix}${slug}`}`;
  const homeUrl = `${SITE_URL}${meta.prefix || '/'}`;
  const alternates = alternatePaths(slug);

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SHELL_CHROME[locale].home, item: homeUrl },
      { '@type': 'ListItem', position: 2, name: crumbName, item: canonical },
    ],
  };
  const faqSchema = faqs && faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  } : null;

  return (
    <Helmet htmlAttributes={{ lang: locale }}>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      {alternates.length > 1 && alternates.map((a) => (
        <link key={a.locale} rel="alternate" hrefLang={a.locale} href={`${SITE_URL}${a.path}`} />
      ))}
      {alternates.length > 1 && (
        <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${slug}`} />
      )}

      <meta property="og:type" content="website" />
      <meta property="og:title" content={ogTitle} />
      <meta property="og:description" content={ogDescription} />
      <meta property="og:url" content={canonical} />
      <meta property="og:site_name" content="Advance ImageToText" />
      <meta property="og:locale" content={meta.og} />

      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={twTitle} />
      <meta name="twitter:description" content={twDescription} />

      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="robots" content="index, follow" />

      <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
    </Helmet>
  );
};

export default ContentSeo;
