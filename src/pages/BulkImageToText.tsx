import React from 'react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';
import RelatedLinks from '@/components/RelatedLinks';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';
import PremiumBanner from '@/components/PremiumBanner';
import BulkPaywallGate from '@/components/BulkPaywallGate';
import BespokeSeo from '@/components/tools/BespokeSeo';
import { Card, CardContent } from '@/components/ui/card';
import { Images, Zap, Shield, Download, Layers, Timer, GraduationCap, Building, Scale, Globe } from 'lucide-react';
import { COPY } from '@/i18n/copy/bulk-image-to-text';
import type { LocaleCode } from '@/i18n/locales';

const STEP_ICONS = [Images, Zap, Download];
const FEATURE_ICONS = [Timer, Layers, Shield, Globe, Zap, Download];
const AUDIENCE_ICONS = [GraduationCap, Building, Scale, Images];

const BulkImageToText: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  const homePath = locale === 'en' ? '/' : `/${locale}`;
  return (
    <div className="min-h-screen bg-background">
      <BespokeSeo slug="/bulk-image-to-text" locale={locale} c={c} />

      <Header />

      <main>
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">
              <span className="text-primary">{c.h1Pre}</span> {c.h1Post}
            </h1>
            <p className="hidden lg:block text-muted-foreground max-w-3xl mx-auto mb-8 text-base px-[14px] font-medium">
              {c.subtitle}
            </p>
          </div>
          <PremiumBanner className="max-w-4xl mx-auto mb-6" />
          <BulkPaywallGate>
            <ImageToTextExtractor />
          </BulkPaywallGate>
          <AdSlot slot="tool_pages_below_input" className="mt-6 flex justify-center" />
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                {c.whatH}
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                {c.whatParas.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {c.whatLink && (
                  <p>
                    {c.whatLink.pre}
                    <Link to={homePath} className="text-violet-600 no-underline">{c.whatLink.text}</Link>
                    {c.whatLink.post}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                {c.howH}
              </h2>
            </div>
            <div className="grid gap-4 sm:gap-6 md:grid-cols-3 max-w-5xl mx-auto">
              {c.steps.map((s, i) => {
                const Icon = STEP_ICONS[i];
                return (
                  <Card key={s.title}>
                    <CardContent className="p-4 sm:p-6 text-center">
                      <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                        <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold mb-2">{s.title}</h3>
                      <p className="text-sm sm:text-base text-muted-foreground">{s.text}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                {c.whyH}
              </h2>
            </div>
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              {c.features.map((f, i) => {
                const Icon = FEATURE_ICONS[i];
                return (
                  <Card key={f.title}>
                    <CardContent className="p-4 sm:p-6 text-center">
                      <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                        <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold mb-2">{f.title}</h3>
                      <p className="text-sm sm:text-base text-muted-foreground">{f.text}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <AdSlot slot="tool_pages_mid" className="my-6 flex justify-center container mx-auto px-4" />

        {c.audience && c.whoH && (
          <section className="bg-muted/30 py-8 sm:py-16">
            <div className="container mx-auto px-2 sm:px-4">
              <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-6 text-center">
                  {c.whoH}
                </h2>
                <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
                  {c.audience.map((u, i) => {
                    const Icon = AUDIENCE_ICONS[i];
                    return (
                      <Card key={u.title}>
                        <CardContent className="p-4 sm:p-6">
                          <div className="flex items-start gap-3">
                            <Icon className="h-6 w-6 text-primary shrink-0 mt-1" />
                            <div>
                              <h3 className="text-base sm:text-lg font-semibold mb-1">{u.title}</h3>
                              <p className="text-sm sm:text-base text-muted-foreground">{u.text}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-6 sm:mb-10 text-center">
                {c.faqH}
              </h2>
              <div className="space-y-4 sm:space-y-6">
                {c.faqs.map((f) => (
                  <div key={f.q} className="border border-border rounded-lg p-4 sm:p-6">
                    <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">{f.q}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <RelatedLinks currentPath="/bulk-image-to-text" />
      </main>

      <AdSlot slot="tool_pages_bottom" className="my-6 flex justify-center container mx-auto px-4" />
      <Footer />
    </div>
  );
};

export default BulkImageToText;
