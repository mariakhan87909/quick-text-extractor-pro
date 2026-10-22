import React from 'react';
import { FileSpreadsheet, Braces, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { CsvToExcelTool } from '@/components/tools/ExcelTools';
import { COPY } from '@/i18n/copy/csv-to-excel';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Braces, FileSpreadsheet, Zap, ShieldCheck];

const CsvToExcel: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/csv-to-excel"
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
      <CsvToExcelTool />
    </ToolShell>
  );
};

export default CsvToExcel;
