import React from 'react';
import { FileText, Table2, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { ExcelToPdfTool } from '@/components/tools/ExcelTools';
import { COPY } from '@/i18n/copy/excel-to-pdf';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Table2, FileText, Zap, ShieldCheck];

const ExcelToPdf: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/excel-to-pdf"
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
      <ExcelToPdfTool />
    </ToolShell>
  );
};

export default ExcelToPdf;
