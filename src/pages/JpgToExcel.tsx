import React from 'react';
import { Table2, Grid3x3, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { JpgToExcelTool } from '@/components/tools/ImageTools';
import { COPY } from '@/i18n/copy/jpg-to-excel';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Grid3x3, Table2, Zap, ShieldCheck];

const JpgToExcel: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/jpg-to-excel"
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
      <JpgToExcelTool />
    </ToolShell>
  );
};

export default JpgToExcel;
