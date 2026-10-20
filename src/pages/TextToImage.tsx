import React from 'react';
import { Image as ImageIcon, Share2, ShieldCheck, Type } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { TextToImageTool } from '@/components/tools/TextTools';

const TextToImage: React.FC = () => (
  <ToolShell
    path="/text-to-image"
    title="Text to Image Generator"
    metaTitle="Text to Image — Turn Words into a Shareable Picture, Free"
    metaDescription="Convert text into a clean, shareable PNG image online for free. Perfect for quotes, announcements and social posts. Type, click, download. No signup."
    keywords="text to image, words to picture, quote image maker, text to png, convert text to image"
    badge="Free text to image maker"
    heroTitle="Make Your Words Into a Picture Worth Sharing"
    heroSubtitle="Type a quote, a verse, an announcement or a reminder and download it as a crisp, high-resolution image — light or dark style — ready for social media, messaging or printing."
    appName="Text to Image Generator"
    appDescription="Free online tool that renders typed text into a clean PNG image, in light or dark style."
    ratingValue="4.7"
    ratingCount="1365"
    features={[
      { icon: Type, title: 'Clean, readable typography', text: 'Your text is set in an elegant serif face with generous line spacing, automatically wrapped to fit the frame — no design skills needed.' },
      { icon: Share2, title: 'Made for sharing', text: 'The 1080px-wide PNG looks sharp on WhatsApp, Instagram, Facebook and X, and prints clearly too.' },
      { icon: ImageIcon, title: 'Light or dark style', text: 'Choose a bright clean card or a dramatic dark background with one toggle, whichever suits the mood of your words.' },
      { icon: ShieldCheck, title: 'Nothing is uploaded', text: 'The image is drawn on a canvas inside your browser — your text never travels to a server.' },
    ]}
    howTo={[
      'Type or paste the text you want in the picture.',
      'Optionally switch on the dark background.',
      'Press "Download Image (PNG)".',
      'Share the image anywhere you like.',
    ]}
    faqs={[
      { q: 'What size is the generated image?', a: 'Images are 1080 pixels wide, with the height adjusting to fit your text — a standard size that displays crisply on social feeds and in chats.' },
      { q: 'Can I write in Urdu or Arabic?', a: 'Yes, the browser renders right-to-left scripts too. Type your text as usual; the image will contain exactly what you wrote.' },
      { q: 'Is there a watermark?', a: 'No watermark, no logo, no attribution required. The image is yours.' },
      { q: 'Is it free for commercial posts?', a: 'Yes — use the images for your business pages, classes or products without restriction.' },
    ]}
  >
    <TextToImageTool />
  </ToolShell>
);

export default TextToImage;
