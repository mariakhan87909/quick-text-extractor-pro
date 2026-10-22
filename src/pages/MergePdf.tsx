import React from 'react';
import { FileStack, ListOrdered, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { MergePdfTool } from '@/components/tools/PdfTools';
import { COPY } from '@/i18n/copy/merge-pdf';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [ListOrdered, FileStack, Zap, ShieldCheck];

const MergePdf: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/merge-pdf"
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
      <MergePdfTool />
    </ToolShell>
  );
};

export default MergePdf;
