import React from 'react';
import { Code, LayoutTemplate, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PdfToHtmlTool } from '@/components/tools/PdfTools';
import { COPY } from '@/i18n/copy/pdf-to-html';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [LayoutTemplate, Code, Zap, ShieldCheck];

const PdfToHtml: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/pdf-to-html"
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
      <PdfToHtmlTool />
    </ToolShell>
  );
};

export default PdfToHtml;
