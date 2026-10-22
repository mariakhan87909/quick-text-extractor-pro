import React from 'react';
import { Table2, LayoutGrid, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { WordToExcelTool } from '@/components/tools/OfficeTools';
import { COPY } from '@/i18n/copy/word-to-excel';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Table2, LayoutGrid, Zap, ShieldCheck];

const WordToExcel: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/word-to-excel"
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
      <WordToExcelTool />
    </ToolShell>
  );
};

export default WordToExcel;
