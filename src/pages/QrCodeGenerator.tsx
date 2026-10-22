import React from 'react';
import { QrCode, Link2, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { QrGeneratorTool } from '@/components/tools/ScanTools';
import { COPY } from '@/i18n/copy/qr-code-generator';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [Link2, QrCode, Zap, ShieldCheck];

const QrCodeGenerator: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/qr-code-generator"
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
      <QrGeneratorTool />
    </ToolShell>
  );
};

export default QrCodeGenerator;
