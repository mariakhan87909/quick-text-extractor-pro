import React from 'react';
import { ScanLine, Camera, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { QrScannerTool } from '@/components/tools/ScanTools';
import { COPY } from '@/i18n/copy/qr-code-scanner';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [ScanLine, Camera, Zap, ShieldCheck];

const QrCodeScanner: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/qr-code-scanner"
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
      <QrScannerTool />
    </ToolShell>
  );
};

export default QrCodeScanner;
