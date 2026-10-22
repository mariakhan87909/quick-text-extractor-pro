import React from 'react';
import { FileText, Zap, ShieldCheck, Type } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { TextToPdfTool } from '@/components/tools/TextTools';
import { COPY } from '@/i18n/copy/text-to-pdf';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Type, Zap, ShieldCheck, FileText];

const TextToPdf: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/text-to-pdf"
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
      <TextToPdfTool />
    </ToolShell>
  );
};

export default TextToPdf;
