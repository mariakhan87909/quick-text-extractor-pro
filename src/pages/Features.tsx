import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ContentSeo from '@/components/tools/ContentSeo';
import { FileText, Zap, Shield, Globe, Download, Smartphone, Eye, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FEATURES_COPY } from '@/i18n/copy/features';
import type { LocaleCode } from '@/i18n/locales';

const CARD_ICONS = [Zap, Eye, Globe, Shield, Download, Smartphone, FileText, Settings, Zap];

const Features: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = FEATURES_COPY[locale] ?? FEATURES_COPY.en;
  return (
    <div className="min-h-screen bg-background">
      <ContentSeo
        slug="/features"
        locale={locale}
        title={c.metaTitle}
        description={c.metaDescription}
        ogTitle={c.ogTitle}
        ogDescription={c.ogDescription}
        twTitle={c.twTitle}
        twDescription={c.twDescription}
        crumbName={c.crumbName}
        keywords={c.keywords}
        faqs={c.faqs}
      />
      <Header />

      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{c.h1}</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{c.intro}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {c.cards.map((card, i) => {
            const Icon = CARD_ICONS[i];
            return (
              <Card key={card.title}>
                <CardHeader>
                  <div className="bg-primary/10 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>{card.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{card.text}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-16 bg-muted/30 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-center mb-8">{c.specsH}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {c.specs.map((spec) => (
              <div key={spec.title}>
                <h3 className="text-lg font-semibold mb-4">{spec.title}</h3>
                <ul className="space-y-2 text-muted-foreground">
                  {spec.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <RelatedLinks currentPath="/features" locale={locale} />
      </main>

      <Footer />
    </div>
  );
};

export default Features;
