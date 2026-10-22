import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_URL } from '@/lib/site';
import { alternatePaths, localeMeta, localePath, type LocaleCode } from '@/i18n/locales';
import { SHELL_CHROME } from '@/i18n/chrome';
import type { BespokeCopy } from '@/i18n/bespoke';

interface Props {
  slug: string;
  locale: LocaleCode;
  c: BespokeCopy;
}

/**
 * Full SEO head for a bespoke page in one locale: localized title/meta,
 * canonical, Open Graph, the complete hreflang cluster for the page family,
 * and WebApplication + BreadcrumbList + HowTo + FAQPage JSON-LD, all fed
 * from the page's localized copy record.
 */
const BespokeSeo: React.FC<Props> = ({ slug, locale, c }) => {
  const url = SITE_URL + localePath(locale, slug);
  const homeUrl = locale === 'en' ? `${SITE_URL}/` : SITE_URL + localePath(locale, '/');
  const alternates = alternatePaths(slug);
  return (
    <Helmet htmlAttributes={{ lang: locale }}>
      <title>{c.metaTitle}</title>
      <meta name="description" content={c.metaDescription} />
      <link rel="canonical" href={url} />

      {alternates.map((a) => (
        <link key={a.locale} rel="alternate" hrefLang={a.locale} href={SITE_URL + a.path} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={SITE_URL + slug} />

      <meta property="og:type" content="website" />
      <meta property="og:title" content={c.ogTitle} />
      <meta property="og:description" content={c.ogDescription} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="Advance ImageToText" />
      <meta property="og:locale" content={localeMeta(locale).og} />
      <meta property="og:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={c.twTitle} />
      <meta name="twitter:description" content={c.twDescription} />
      <meta name="twitter:image" content={`${SITE_URL}/image-to-text/advance-image-to-text.png`} />

      <meta name="keywords" content={c.keywords} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: c.appName,
          description: c.appDescription,
          url,
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'Web Browser',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          featureList: c.featureList,
        })}
      </script>

      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: SHELL_CHROME[locale].home, item: homeUrl },
            { '@type': 'ListItem', position: 2, name: c.crumbName, item: url },
          ],
        })}
      </script>

      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: c.howToName,
          totalTime: 'PT1M',
          step: c.howToSteps.map((s, i) => ({
            '@type': 'HowToStep',
            position: i + 1,
            name: s.name,
            text: s.text,
            url,
          })),
        })}
      </script>

      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: c.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        })}
      </script>
    </Helmet>
  );
};

export default BespokeSeo;
