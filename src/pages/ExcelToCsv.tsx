import React from 'react';
import { FileSpreadsheet, Layers, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { ExcelToCsvTool } from '@/components/tools/ExcelTools';
import { COPY } from '@/i18n/copy/excel-to-csv';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Layers, FileSpreadsheet, Zap, ShieldCheck];

const ExcelToCsv: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/excel-to-csv"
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
      <ExcelToCsvTool />
    </ToolShell>
  );
};

export default ExcelToCsv;
