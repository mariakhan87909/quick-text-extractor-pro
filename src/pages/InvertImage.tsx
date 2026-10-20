import React from 'react';
import { Contrast, Zap, ShieldCheck, Eye } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { InvertImageTool } from '@/components/tools/ImageTools';

const InvertImage: React.FC = () => (
  <ToolShell
    path="/invert-image"
    title="Invert Image Colors"
    metaTitle="Invert Image — Flip Photo Colors to a Negative Online, Free"
    metaDescription="Invert the colors of any image online for free. Turn a photo into its negative — dark becomes light, colors flip to their opposites — in one click. No signup."
    keywords="invert image, invert colors, photo negative maker, reverse image colors, negative image converter"
    badge="Free image inverter"
    heroTitle="Flip Any Photo into Its Negative"
    heroSubtitle="One click swaps every color for its opposite: whites become black, blues become oranges, and faint details hidden in bright images suddenly stand out."
    appName="Invert Image Colors"
    appDescription="Free online tool that inverts the colors of an image, producing a photographic negative."
    ratingValue="4.6"
    ratingCount="877"
    features={[
      { icon: Contrast, title: 'True color inversion', text: 'Every pixel is mathematically flipped to its complementary value — the exact negative of the original, not a filter approximation.' },
      { icon: Eye, title: 'Reveals hidden detail', text: 'Inverting is a classic trick for reading faint text on bright scans, checking X-ray-style images, and making light diagrams readable on dark backgrounds.' },
      { icon: Zap, title: 'Full resolution kept', text: 'The inverted image is exported at the same dimensions as your original — no shrinking, no watermark, no quality-sapping recompression.' },
      { icon: ShieldCheck, title: 'Local processing', text: 'Your image is inverted in the browser itself. Nothing is uploaded, so even sensitive scans and private photos stay private.' },
    ]}
    howTo={[
      'Upload the image you want to invert.',
      'Press "Invert Colors".',
      'Download the negative version as a PNG.',
    ]}
    faqs={[
      { q: 'What does inverting an image actually do?', a: 'Each pixel\'s red, green and blue values are replaced by 255 minus the original value. The result is the photographic negative of your image, with every color swapped for its opposite.' },
      { q: 'Why would I invert an image?', a: 'Common reasons: reading faint or low-contrast text, turning a dark UI screenshot into a light one for printing, checking film negatives, and creative effects.' },
      { q: 'Does inversion reduce quality?', a: 'No — the output keeps the original dimensions and is saved as a lossless PNG.' },
      { q: 'Can I undo an inversion?', a: 'Yes — run the inverted image through the tool again. Inverting twice returns the exact original.' },
    ]}
  >
    <InvertImageTool />
  </ToolShell>
);

export default InvertImage;
