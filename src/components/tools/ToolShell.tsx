/**
 * Standard shell for every converter tool page: full SEO (title, description,
 * canonical, OG/Twitter, JSON-LD: WebApplication + FAQPage + HowTo +
 * BreadcrumbList), hero, feature cards, how-to steps, FAQ, then ToolsGrid +
 * Footer. Keeps all new tools consistent and search-ready.
 */
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ToolsGrid from '@/components/ToolsGrid';
import RelatedLinks from '@/components/RelatedLinks';
import { relatedLinksFor } from '@/i18n/related';
import { absoluteUrl } from '@/lib/site';
import { alternatePaths, bestPath, localeMeta, localePath, type LocaleCode } from '@/i18n/locales';
import { SHELL_CHROME } from '@/i18n/chrome';
import type { LucideIcon } from 'lucide-react';

export interface ToolFeature {
  icon: LucideIcon;
  title: string;
  text: string;
}
export interface ToolFaq {
  q: string;
  a: string;
}

interface ToolShellProps {
  compactHero?: boolean;
  path: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  ogImage?: string;
  children: React.ReactNode; // the converter UI
  features: ToolFeature[];
  howTo: string[];
  faqs: ToolFaq[];
  appName: string;
  appDescription: string;
  ratingValue?: string;
  ratingCount?: string;
  locale?: LocaleCode;
}

const ToolShell: React.FC<ToolShellProps> = (props) => {
  const locale: LocaleCode = props.locale ?? 'en';
  const chrome = SHELL_CHROME[locale];
  const canonical = absoluteUrl(localePath(locale, props.path));
  const alternates = alternatePaths(props.path);
  const ogImage = props.ogImage || absoluteUrl('/image-to-text/advance-image-to-text.png');

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: props.appName,
    url: canonical,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: props.appDescription,
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: props.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to use ${props.appName}`,
    step: props.howTo.map((text, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: text,
      text,
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: chrome.home, item: absoluteUrl(localePath(locale, '/')) },
      { '@type': 'ListItem', position: 2, name: props.title, item: canonical },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet htmlAttributes={{ lang: locale }}>
        <title>{props.metaTitle}</title>
        <meta name="description" content={props.metaDescription} />
        <meta name="keywords" content={props.keywords} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={canonical} />
        <meta property="og:locale" content={localeMeta(locale).og} />
        {alternates.length > 1 &&
          alternates.map((a) => (
            <link key={a.locale} rel="alternate" hrefLang={a.locale} href={absoluteUrl(a.path)} />
          ))}
        {alternates.length > 1 && (
          <link rel="alternate" hrefLang="x-default" href={absoluteUrl(props.path)} />
        )}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={props.metaTitle} />
        <meta property="og:description" content={props.metaDescription} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:site_name" content="Advance ImageToText" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={props.metaTitle} />
        <meta name="twitter:description" content={props.metaDescription} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(webAppSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(howToSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <Header />

      <main className="container mx-auto px-3 sm:px-4">
        {/* Hero */}
        <section className={props.compactHero ? 'py-6 sm:py-8 text-center max-w-4xl mx-auto' : 'py-10 sm:py-14 text-center max-w-4xl mx-auto'}>
          <span className="inline-block text-xs sm:text-sm font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary mb-4">
            {props.badge}
          </span>
          <h1 className={props.compactHero ? 'text-2xl font-bold text-foreground mb-2' : 'text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4'}>
            {props.heroTitle}
          </h1>
          <p className={props.compactHero ? 'text-sm text-muted-foreground leading-relaxed' : 'text-base sm:text-lg text-muted-foreground leading-relaxed'}>
            {props.heroSubtitle}
          </p>
        </section>

        {/* Converter UI */}
        <section className="pb-6">{props.children}</section>

        {/* Features */}
        <section className="py-10 sm:py-14">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-foreground mb-8">
            {chrome.whyUse(props.title.toLowerCase())}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto">
            {props.features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                    {Icon ? <Icon className="w-5 h-5" /> : null}
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How to */}
        <section className="py-8 sm:py-12 max-w-4xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-foreground mb-8">
            {chrome.howToUse(props.title.toLowerCase())}
          </h2>
          <ol className="space-y-4">
            {props.howTo.map((step, i) => (
              <li key={i} className="flex gap-4 bg-card border border-border rounded-xl p-4 sm:p-5">
                <span className="shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  {i + 1}
                </span>
                <p className="text-sm sm:text-base text-foreground pt-1">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section className="py-8 sm:py-12 max-w-4xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-foreground mb-8">
            {chrome.faq}
          </h2>
          <div className="space-y-3">
            {props.faqs.map((f, i) => (
              <details
                key={i}
                className="bg-card border border-border rounded-xl p-4 sm:p-5 group"
              >
                <summary className="font-semibold text-sm sm:text-base text-foreground cursor-pointer list-none flex justify-between items-center gap-2">
                  {f.q}
                  <span className="text-primary text-xl leading-none group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-sm text-muted-foreground leading-relaxed mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="pb-4">
          <p className="text-center text-sm text-muted-foreground">
            {chrome.morePrefix}{' '}
            <Link to={bestPath(locale, '/')} className="text-primary hover:underline font-medium">{chrome.imgTool}</Link>,{' '}
            <Link to={bestPath(locale, '/pdf-to-word')} className="text-primary hover:underline font-medium">{chrome.pdfWord}</Link>, {chrome.moreOr}{' '}
            <Link to={bestPath(locale, '/bulk-image-to-text')} className="text-primary hover:underline font-medium">{chrome.bulk}</Link> {chrome.moreSuffix}
          </p>
        </div>

        <RelatedLinks
          currentPath={props.path}
          locale={locale}
          links={relatedLinksFor(props.path)}
        />
      </main>

      <ToolsGrid locale={locale} />
      <Footer />
    </div>
  );
};

export default ToolShell;
