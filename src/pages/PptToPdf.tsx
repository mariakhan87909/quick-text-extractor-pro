import React from 'react';
import { Presentation, FileText, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PptToPdfTool } from '@/components/tools/OfficeTools';
import { COPY } from '@/i18n/copy/ppt-to-pdf';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Presentation, FileText, Zap, ShieldCheck];

const PptToPdf: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/ppt-to-pdf"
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
      <PptToPdfTool />
    </ToolShell>
  );
};

export default PptToPdf;
