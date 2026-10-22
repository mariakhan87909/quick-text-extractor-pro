import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ContentSeo from '@/components/tools/ContentSeo';
import { ShieldCheck, Layers, MousePointerClick, Scale } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_URL } from '@/lib/site';
import { ABOUT_COPY } from '@/i18n/copy/about';
import type { LocaleCode } from '@/i18n/locales';

const CARD_ICONS = [ShieldCheck, Layers, MousePointerClick, Scale];

const About: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = ABOUT_COPY[locale] ?? ABOUT_COPY.en;
  return (
    <div className="min-h-screen bg-background">
      <ContentSeo
        slug="/about"
        locale={locale}
        title={c.metaTitle}
        description={c.metaDescription}
        ogTitle={c.ogTitle}
        ogDescription={c.ogDescription}
        twTitle={c.twTitle}
        twDescription={c.twDescription}
        crumbName={c.crumbName}
        faqs={c.faqs}
      />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Advance ImageToText',
            description: c.orgDescription,
            url: SITE_URL,
            email: 'support@advimagetotext.com',
            logo: `${SITE_URL}/lovable-uploads/b88190c0-8ec7-49db-b343-741f331944d5.png`,
          })}
        </script>
      </Helmet>
      <Header />

      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{c.h1}</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{c.intro}</p>
        </div>

        <div className="mb-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">{c.whyH}</h2>
            {c.whyParas.map((p, i) => (
              <p key={i} className={`text-lg text-muted-foreground leading-relaxed ${i < c.whyParas.length - 1 ? 'mb-6' : ''}`}>{p}</p>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {c.cards.map((card, i) => {
            const Icon = CARD_ICONS[i];
            return (
              <Card key={card.title}>
                <CardContent className="p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{card.title}</h3>
                  <p className="text-muted-foreground">{card.text}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="bg-muted/30 rounded-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">{c.howH}</h2>
          <div className="max-w-4xl mx-auto">
            {c.howParas.map((p, i) => (
              <p key={i} className={`text-lg text-muted-foreground leading-relaxed ${i < c.howParas.length - 1 ? 'mb-6' : ''}`}>{p}</p>
            ))}
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">{c.limitsH}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {c.limits.map((l) => (
              <div key={l.title}>
                <h3 className="text-xl font-semibold mb-4">{l.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{l.text}</p>
              </div>
            ))}
            <div>
              <h3 className="text-xl font-semibold mb-4">{c.talk.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {c.talk.pre}
                <a href="mailto:support@advimagetotext.com" className="text-primary hover:underline">
                  support@advimagetotext.com
                </a>
                {c.talk.post}
              </p>
            </div>
          </div>
        </div>
        <RelatedLinks currentPath="/about" locale={locale} />
      </main>

      <Footer />
    </div>
  );
};

export default About;
