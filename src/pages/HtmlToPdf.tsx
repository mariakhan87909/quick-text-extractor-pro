import React from 'react';
import { Eye, Code, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { HtmlToPdfTool } from '@/components/tools/PdfTools';
import { COPY } from '@/i18n/copy/html-to-pdf';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Eye, Code, Zap, ShieldCheck];

const HtmlToPdf: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/html-to-pdf"
      title={c.title}
      metaTitle={c.metaTitle}
      metaDescription={c.metaDescription}
      keywords={c.keywords}
      badge={c.badge}
      heroTitle={c.heroTitle}
      heroSubtitle={c.heroSubtitle}
      appName={c.appName}
      appDescription={c.appDescription}
      features={c.features.map((f, i) => ({
        icon: ICONS[i],
        title: f.title,
        text: f.text,
      }))}
      howTo={c.howTo}
      faqs={c.faqs}
    >
      <HtmlToPdfTool />
    </ToolShell>
  );
};

export default HtmlToPdf;
