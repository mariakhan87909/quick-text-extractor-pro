import React from 'react';
import { LayoutGrid, Languages, Download, ShieldCheck, Smartphone, Zap, Copy, Camera } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import ImageTranslatorTool from '@/components/tools/ImageTranslatorTool';
import { COPY } from '@/i18n/copy/image-translator';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [LayoutGrid, Camera, Languages, Zap, Copy, ShieldCheck, Smartphone, Download];

const ImageTranslator: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/image-translator"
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
      <ImageTranslatorTool />
    </ToolShell>
  );
};

export default ImageTranslator;
