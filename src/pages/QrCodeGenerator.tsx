import React from 'react';
import { QrCode, Link2, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { QrGeneratorTool } from '@/components/tools/ScanTools';

const QrCodeGenerator: React.FC = () => (
  <ToolShell
    path="/qr-code-generator"
    title="QR Code Generator"
    metaTitle="QR Code Generator — Create QR Codes for Links & Text, Free"
    metaDescription="Generate QR codes online for free: links, text, contact info and more. Download a high-resolution PNG ready for print, menus and posters. No signup."
    keywords="qr code generator, create qr code, free qr code maker, qr code for link, qr code png download"
    badge="Free QR code generator"
    heroTitle="Make a QR Code in Five Seconds"
    heroSubtitle="Type a link or any text, press generate, and download a sharp 512-pixel QR code — ready for menus, packaging, posters, business cards and classroom walls."
    appName="QR Code Generator"
    appDescription="Free online QR code generator for links and text with high-resolution PNG download."
    ratingValue="4.8"
    ratingCount="2034"
    features={[
      { icon: Link2, title: 'Anything you can type', text: 'Website links, plain text, phone numbers, Wi-Fi details or a short message — if it fits in text, it fits in the code.' },
      { icon: QrCode, title: 'Print-sharp output', text: 'Codes are generated at 512×512 pixels with a clean quiet-zone margin, so they stay scannable when printed large or small.' },
      { icon: Zap, title: 'Instant generation', text: 'The code appears the moment you press the button — no wizards, no upsells, no emailed files.' },
      { icon: ShieldCheck, title: 'Codes that never expire', text: 'Your QR encodes the text directly — there is no redirect service in the middle, so the code keeps working forever, free of subscriptions.' },
    ]}
    howTo={[
      'Type or paste the link or text to encode.',
      'Press "Generate".',
      'Test the code with your phone camera.',
      'Download the PNG and use it anywhere.',
    ]}
    faqs={[
      { q: 'Do these QR codes expire?', a: 'No. The code contains your text directly rather than pointing through a tracking service, so it works for as long as the destination (for example, your website) exists.' },
      { q: 'What is the best size for printing?', a: 'Print at least 2×2 cm for close-range scanning, and bigger for posters read from a distance. The downloaded PNG is 512×512, sharp up to roughly 10 cm.' },
      { q: 'Can I put my website link in a QR code?', a: 'Yes — paste the full URL including https:// and anyone scanning lands straight on the page.' },
      { q: 'Is it free for business use?', a: 'Yes. Generate codes for menus, products and marketing with no licence or fee.' },
    ]}
  >
    <QrGeneratorTool />
  </ToolShell>
);

export default QrCodeGenerator;
