import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ContentSeo from '@/components/tools/ContentSeo';
import LegalSections from '@/components/tools/LegalSections';
import { PRIVACY_COPY } from '@/i18n/copy/privacy';
import type { LocaleCode } from '@/i18n/locales';

const Privacy: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = PRIVACY_COPY[locale] ?? PRIVACY_COPY.en;
  return (
    <div className="min-h-screen bg-background">
      <ContentSeo
        slug="/privacy"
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
          <div className="bg-card p-6 rounded-lg mb-8">
            <h2 className="text-2xl font-semibold mb-4">{c.glanceH}</h2>
            <p className="text-muted-foreground">
              <strong>{c.glanceText}</strong>
            </p>
          </div>

          <LegalSections sections={c.sections} />

          <div className="bg-muted/50 p-6 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>{c.updatedLine.split(':')[0]}:</strong> {c.updatedLine.split(':').slice(1).join(':').trim()}
              <br />
              <strong>{c.effectiveLine.split(':')[0]}:</strong> {c.effectiveLine.split(':').slice(1).join(':').trim()}
            </p>
          </div>
        </div>
      </main>

      <RelatedLinks currentPath="/privacy" locale={locale} />
      <Footer />
    </div>
  );
};

export default Privacy;
