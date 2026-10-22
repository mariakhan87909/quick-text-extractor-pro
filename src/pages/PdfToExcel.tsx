import React from 'react';
import { Table2, Columns3, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { PdfToExcelTool } from '@/components/tools/PdfTools';
import { COPY } from '@/i18n/copy/pdf-to-excel';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Columns3, Table2, Zap, ShieldCheck];

const PdfToExcel: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/pdf-to-excel"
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
      <PdfToExcelTool />
    </ToolShell>
  );
};

export default PdfToExcel;
