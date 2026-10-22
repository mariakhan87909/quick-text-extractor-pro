import React from 'react';
import { ScanBarcode, Package, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { BarcodeScannerTool } from '@/components/tools/ScanTools';
import { COPY } from '@/i18n/copy/barcode-scanner';
import type { LocaleCode } from '@/i18n/locales';

const ICONS = [ScanBarcode, Package, Zap, ShieldCheck];

const BarcodeScanner: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = COPY[locale] ?? COPY.en;
  return (
    <ToolShell
      locale={locale}
      path="/barcode-scanner"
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
      <BarcodeScannerTool />
    </ToolShell>
  );
};

export default BarcodeScanner;
