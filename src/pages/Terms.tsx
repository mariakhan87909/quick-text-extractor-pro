import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ContentSeo from '@/components/tools/ContentSeo';
import LegalSections from '@/components/tools/LegalSections';
import { TERMS_COPY } from '@/i18n/copy/terms';
import type { LocaleCode } from '@/i18n/locales';

const Terms: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = TERMS_COPY[locale] ?? TERMS_COPY.en;
  return (
    <div className="min-h-screen bg-background">
      <ContentSeo
        slug="/terms"
        locale={locale}
        title={c.metaTitle}
        description={c.metaDescription}
        ogTitle={c.ogTitle}
        ogDescription={c.ogDescription}
        twTitle={c.twTitle}
        twDescription={c.twDescription}
        crumbName={c.crumbName}
      />
      <Header />

      <main className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{c.h1}</h1>
          <p className="text-xl text-muted-foreground">{c.intro}</p>
        </div>

        <div className="prose prose-lg max-w-none">
          <LegalSections sections={c.sections} locale={locale} />
        </div>
      </main>

      <RelatedLinks currentPath="/terms" locale={locale} />
      <Footer />
    </div>
  );
};

export default Terms;
