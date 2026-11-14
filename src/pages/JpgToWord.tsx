import React from 'react';
import { FileEdit, ShieldCheck, Zap, ScanText, ClipboardCheck } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { JpgToWordTool } from '@/components/tools/ImageTools';
import { COPY } from '@/i18n/copy/jpg-to-word';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [ScanText, FileEdit, Zap, ShieldCheck, ClipboardCheck];

const JpgToWord: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/jpg-to-word"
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
      <JpgToWordTool />
    </ToolShell>
  );
};
export default JpgToWord;
