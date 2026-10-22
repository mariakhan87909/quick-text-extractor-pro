import React from 'react';
import { Image as ImageIcon, Share2, ShieldCheck, Type } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { TextToImageTool } from '@/components/tools/TextTools';
import { COPY } from '@/i18n/copy/text-to-image';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Type, Share2, ImageIcon, ShieldCheck];

const TextToImage: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/text-to-image"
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
      <TextToImageTool />
    </ToolShell>
  );
};

export default TextToImage;
