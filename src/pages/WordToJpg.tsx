import React from 'react';
import { Image as ImageIcon, FileStack, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { WordToJpgTool } from '@/components/tools/OfficeTools';
import { COPY } from '@/i18n/copy/word-to-jpg';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [ImageIcon, FileStack, Zap, ShieldCheck];

const WordToJpg: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/word-to-jpg"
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
      <WordToJpgTool />
    </ToolShell>
  );
};

export default WordToJpg;
