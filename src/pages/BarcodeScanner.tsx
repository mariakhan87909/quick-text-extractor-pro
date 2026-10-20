import React from 'react';
import { ScanBarcode, Package, ShieldCheck, Zap } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { BarcodeScannerTool } from '@/components/tools/ScanTools';

const BarcodeScanner: React.FC = () => (
  <ToolShell
    path="/barcode-scanner"
    title="Barcode Scanner"
    metaTitle="Barcode Scanner — Read Product Barcodes Online, Free"
    metaDescription="Scan product barcodes online for free using your camera or a photo. Reads EAN, UPC, Code 128 and more, and shows the number instantly. No app needed."
    keywords="barcode scanner, scan barcode online, upc scanner, ean reader, product barcode lookup"
    badge="Free online barcode scanner"
    heroTitle="Read Product Barcodes Without an App"
    heroSubtitle="Point your camera at a product barcode — or upload a photo of one — and get the number instantly. Handy for stock checks, listings, and verifying what a code really says."
    appName="Barcode Scanner"
    appDescription="Free online barcode scanner reading EAN, UPC, Code 128 and other common formats from camera or photos."
    ratingValue="4.6"
    ratingCount="967"
    features={[
      { icon: ScanBarcode, title: 'All common formats', text: 'EAN-13, EAN-8, UPC-A, UPC-E, Code 128, Code 39, Code 93, ITF and Codabar — the formats used on retail products, books, parcels and inventory labels.' },
      { icon: Package, title: 'Built for quick stock work', text: 'Scan, copy the number, paste it into your listing or spreadsheet. Repeat. No app installs on shared or work devices.' },
      { icon: Zap, title: 'Continuous camera scanning', text: 'In camera mode the scanner watches continuously and locks onto the first code it sees — no shutter button to press.' },
      { icon: ShieldCheck, title: 'Images stay on your device', text: 'Decoding happens in the browser itself. Photos of your inventory are never uploaded.' },
    ]}
    howTo={[
      'Choose "Upload a photo" or "Use camera".',
      'Hold the barcode flat and well-lit in view.',
      'Copy the decoded number from the result box.',
    ]}
    faqs={[
      { q: 'Which browsers can scan barcodes?', a: 'Chrome and Edge (desktop and Android) ship the detection engine this tool uses. The page will let you know if your browser lacks it.' },
      { q: 'Why will it not read my barcode?', a: 'Blur, glare and steep angles are the usual culprits. Move closer, flatten the label, and add light — or photograph it and upload the photo instead.' },
      { q: 'Does it tell me the product name or price?', a: 'The scanner returns the barcode number itself. Product names and prices live in retailer databases; paste the number into your stock system or a search engine to look it up.' },
      { q: 'Can it scan QR codes too?', a: 'Yes, QR codes are included in the detection set — or use our dedicated QR Code Scanner for a focused tool.' },
    ]}
  >
    <BarcodeScannerTool />
  </ToolShell>
);

export default BarcodeScanner;
