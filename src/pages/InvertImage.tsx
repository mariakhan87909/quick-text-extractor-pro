import React from 'react';
import { Contrast, Zap, ShieldCheck, Eye } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { InvertImageTool } from '@/components/tools/ImageTools';
import { COPY } from '@/i18n/copy/invert-image';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Contrast, Eye, Zap, ShieldCheck];

const InvertImage: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/invert-image"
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
      <InvertImageTool />
    </ToolShell>
  );
};

export default InvertImage;
