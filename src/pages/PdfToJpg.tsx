import React from 'react';
import { Image as ImageIcon, Zap, ShieldCheck, FileStack } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PdfToJpgTool } from '@/components/tools/PdfTools';
import { COPY } from '@/i18n/copy/pdf-to-jpg';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [ImageIcon, FileStack, Zap, ShieldCheck];

const PdfToJpg: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/pdf-to-jpg"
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
      <PdfToJpgTool />
    </ToolShell>
  );
};

export default PdfToJpg;
