import React from 'react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';
import RelatedLinks from '@/components/RelatedLinks';
import PdfImageExtractor from '@/components/PdfImageExtractor';
import ToolsGrid from '@/components/ToolsGrid';
import BespokeSeo from '@/components/tools/BespokeSeo';
import { Card, CardContent } from '@/components/ui/card';
import { ImageIcon, Zap, Shield, Layers, Download, Smartphone, GraduationCap, Building, Palette, Globe, Newspaper, FileText } from 'lucide-react';
import { COPY } from '@/i18n/copy/pdf-to-image';
import { bestPath, type LocaleCode } from '@/i18n/locales';
import type { RichPart } from '@/i18n/bespoke';

const AUDIENCE_ICONS = [Palette, Newspaper, GraduationCap, Building, Globe, FileText];
const FEATURE_ICONS = [ImageIcon, Shield, Zap, Layers, Download, Smartphone];

const ExtractImagesFromPdf: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  const resolve = (to: string) => (to === '/' ? (locale === 'en' ? '/' : `/${locale}`) : bestPath(locale, to));
  const renderParts = (parts: RichPart[], cls: string) => (
    <>
      {parts.map((p, i) =>
        p.to ? (
          <Link key={i} to={resolve(p.to)} className={cls}>{p.t}</Link>
        ) : (
          <React.Fragment key={i}>{p.t}</React.Fragment>
        ),
      )}
    </>
  );
  const richPara = (idx: number) => c.whatRich?.find((r) => r.para === idx);
  const richFaq = (idx: number) => c.faqRich?.find((r) => r.idx === idx);

  return (
    <div className="min-h-screen bg-background">
      <BespokeSeo slug="/pdf-to-image" locale={locale} c={c} />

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
          <PdfImageExtractor />
          <AdSlot slot="tool_pages_below_input" className="mt-6 flex justify-center" />
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-4 sm:mb-6">
                {c.whatH}
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                {c.whatParas.map((p, i) => {
                  const rich = richPara(i);
                  return (
                    <p key={i}>
                      {rich ? renderParts(rich.parts, 'text-primary hover:underline font-medium') : p}
                    </p>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <ToolsGrid locale={locale} />

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                {c.howH}
              </h2>
              {c.howSub && (
                <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                  {c.howSub}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              {c.steps.map((s, i) => (
                <div key={s.title} className="text-center px-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">{i + 1}</div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">{s.title}</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {c.audience && c.whoH && (
          <section className="py-8 sm:py-16">
            <div className="container mx-auto px-2 sm:px-4">
              <div className="text-center mb-8 sm:mb-12">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                  {c.whoH}
                </h2>
                {c.whoSub && (
                  <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                    {c.whoSub}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
                {c.audience.map((u, i) => {
                  const Icon = AUDIENCE_ICONS[i];
                  return (
                    <Card key={u.title}>
                      <CardContent className="p-4 sm:p-6">
                        <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                          <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                        </div>
                        <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">{u.title}</h3>
                        <p className="text-sm sm:text-base text-muted-foreground">{u.text}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <AdSlot slot="tool_pages_mid" className="my-6 flex justify-center container mx-auto px-4" />

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                {c.whyH}
              </h2>
              {c.whySub && (
                <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                  {c.whySub}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              {c.features.map((f, i) => {
                const Icon = FEATURE_ICONS[i];
                return (
                  <Card key={f.title}>
                    <CardContent className="p-4 sm:p-6">
                      <div className="bg-primary/10 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mb-3">
                        <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold mb-2">{f.title}</h3>
                      <p className="text-sm text-muted-foreground">{f.text}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-6 sm:mb-10 text-center px-2">
                {c.faqH}
              </h2>
              <div className="space-y-4 sm:space-y-6">
                {c.faqs.map((f, i) => {
                  const rich = richFaq(i);
                  return (
                    <div key={f.q} className="border border-border rounded-xl p-4 sm:p-6">
                      <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">{f.q}</h3>
                      <p className="text-sm sm:text-base text-muted-foreground">
                        {rich ? renderParts(rich.parts, 'text-primary hover:underline') : f.a}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
        <RelatedLinks currentPath="/pdf-to-image" />
      </main>

      <AdSlot slot="tool_pages_bottom" className="my-6 flex justify-center container mx-auto px-4" />
      <Footer />
    </div>
  );
};

export default ExtractImagesFromPdf;
