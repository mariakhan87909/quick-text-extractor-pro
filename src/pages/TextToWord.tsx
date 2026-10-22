import React from 'react';
import { FileEdit, Zap, ShieldCheck, PenLine } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { TextToWordTool } from '@/components/tools/TextTools';
import { COPY } from '@/i18n/copy/text-to-word';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [PenLine, Zap, FileEdit, ShieldCheck];

const TextToWord: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/text-to-word"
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
      <TextToWordTool />
    </ToolShell>
  );
};

export default TextToWord;
