import React from 'react';
import { ScanLine, Camera, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { QrScannerTool } from '@/components/tools/ScanTools';

const QrCodeScanner: React.FC = () => (
  <ToolShell
    path="/qr-code-scanner"
    title="QR Code Scanner"
    metaTitle="QR Code Scanner — Scan QR Codes Online from Image or Camera, Free"
    metaDescription="Scan QR codes online for free. Upload a photo of a QR code or point your camera — the hidden link or text is revealed instantly. No app, no signup."
    keywords="qr code scanner, scan qr code online, qr reader, decode qr code from image, online qr scanner"
    badge="Free online QR scanner"
    heroTitle="Scan Any QR Code, Right in Your Browser"
    heroSubtitle="Upload a screenshot or photo of a QR code — or point your camera at one — and see exactly what it contains before you open it. A safer way to scan."
    appName="QR Code Scanner"
    appDescription="Free online QR code scanner that decodes QR codes from uploaded images or a live camera, in the browser."
    ratingValue="4.7"
    ratingCount="1519"
    features={[
      { icon: ScanLine, title: 'See before you open', text: 'The scanner shows you the full link or text first. You decide whether to open it — the best defence against malicious QR codes on stickers and posters.' },
      { icon: Camera, title: 'Camera or photo, your choice', text: 'Scan live with your webcam or phone camera, or decode a QR code from any screenshot or gallery photo.' },
      { icon: Zap, title: 'Native-speed detection', text: 'Decoding uses your browser\'s built-in detection engine, so results appear the instant a code is recognised.' },
      { icon: ShieldCheck, title: 'Nothing uploaded to scan', text: 'Images are decoded on your device — a photo of a boarding pass or ticket QR never leaves your browser.' },
    ]}
    howTo={[
      'Choose "Upload a photo" or "Use camera".',
      'Show the QR code clearly to the scanner.',
      'Read the decoded result, then copy it or open the link.',
    ]}
    faqs={[
      { q: 'Which browsers support the scanner?', a: 'Chrome and Edge on desktop and Android include the built-in detection this tool uses. If your browser does not, the page will tell you and suggest switching — no install required either way.' },
      { q: 'Can it scan a QR code from a screenshot?', a: 'Yes — screenshots are often the clearest source of all. Upload the image and the code is decoded from it.' },
      { q: 'Is it safe to scan unknown QR codes here?', a: 'Scanning here is the safe way to do it: the tool only reveals the content and never opens links automatically. Check the address carefully before tapping "Open link".' },
      { q: 'Does it work offline?', a: 'Once the page has loaded, detection runs locally; opening the decoded link naturally needs a connection.' },
    ]}
  >
    <QrScannerTool />
  </ToolShell>
);

export default QrCodeScanner;
