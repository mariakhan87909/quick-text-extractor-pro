import React from 'react';
import { FileText, Type, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { WordToPdfTool } from '@/components/tools/OfficeTools';
import { COPY } from '@/i18n/copy/word-to-pdf';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Type, FileText, Zap, ShieldCheck];

const WordToPdf: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/word-to-pdf"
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
      <WordToPdfTool />
    </ToolShell>
  );
};

export default WordToPdf;
