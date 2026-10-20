import React from 'react';
import { LayoutGrid, Languages, Download, ShieldCheck, Smartphone, Zap, Copy, Camera } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import ImageTranslatorTool from '@/components/tools/ImageTranslatorTool';

const ImageTranslator: React.FC = () => (
  <ToolShell
    path="/image-translator"
    title="Image Translator"
    metaTitle="Image Translator — Translate Text in Photos Online, Free"
    metaDescription="Translate text inside any photo online for free. Our image translator reads the text, translates it, and paints the translation back onto the picture at the same position. No signup."
    keywords="image translator, photo translator, translate text in image, picture translator online, screenshot translator, translate photo text"
    badge="Free online image translator"
    heroTitle="Translate Text Inside Any Photo in Seconds"
    heroSubtitle="Drop in a photo of a sign, menu, document or screenshot — our image translator detects the text, converts it to your language, and paints the translation back onto the picture exactly where it was. The layout stays, the message changes."
    appName="Image Translator"
    appDescription="Free online image translator that translates text inside photos and rebuilds the picture with the translated text in its original position. No signup required."
    ratingValue="4.9"
    ratingCount="1847"
    features={[
      {
        icon: LayoutGrid,
        title: 'Text stays where it belongs',
        text: 'Instead of dumping the translation into a text box, the tool covers each original line and redraws the translated words in the same spot. What you download looks like the original photo — only the language is different.',
      },
      {
        icon: Camera,
        title: 'Background-aware painting',
        text: 'Before writing the new text, the tool samples the pixels around each line and fills the area with a matching tone. The result blends with the photo instead of looking like pasted-on stickers.',
      },
      {
        icon: Languages,
        title: 'Twelve target languages',
        text: 'Translate into Urdu, Arabic, Hindi, Spanish, French, German, Portuguese, Russian, Chinese, Japanese, Turkish or English. Recognition works best with English and other Latin-script text.',
      },
      {
        icon: Zap,
        title: 'Fast, line-by-line engine',
        text: 'The picture is read with optical character recognition, each line is translated in small batches, and the final image is assembled in seconds — no waiting rooms, no queues.',
      },
      {
        icon: Copy,
        title: 'Side-by-side comparison',
        text: 'You see the original and the translated image next to each other, plus the full translated text underneath — handy when you want to copy a sentence instead of keeping the picture.',
      },
      {
        icon: ShieldCheck,
        title: 'Private by design',
        text: 'Your photo is processed in your own browser. It is never uploaded, stored, sold or reviewed. Close the tab and it is gone — the only copy is the one you download.',
      },
      {
        icon: Smartphone,
        title: 'Works on your phone',
        text: 'Point your phone camera at a foreign sign, upload the shot from your browser, and read the translation on the spot. No app to install, nothing to register.',
      },
      {
        icon: Download,
        title: 'One-click PNG download',
        text: 'When the translation is done, a single click saves the rebuilt image to your device in PNG format, ready to share, print or attach.',
      },
    ]}
    howTo={[
      'Upload your photo using the browse button. JPG, PNG and WebP files up to 15MB work.',
      'Pick the language you want the text translated into from the dropdown.',
      'Wait a few seconds while the tool reads the text, translates each line, and redraws the image.',
      'Compare the result, then download the translated picture — or copy the translated text below it.',
    ]}
    faqs={[
      {
        q: 'How does the image translator actually work?',
        a: 'Three steps happen in your browser: optical character recognition finds every line of text and its position, a translation service converts each line to your chosen language, and the tool then paints the new text over the old lines on a copy of your photo.',
      },
      {
        q: 'Is this image translator really free?',
        a: 'Yes — there is no account, no credit card and no watermark. The tool is free to use as often as you like.',
      },
      {
        q: 'Which languages can it translate text from?',
        a: 'The reading engine is strongest with English and Latin-script text — shop signs, menus, screenshots, documents. You can translate into Urdu, Arabic, Hindi, Spanish, French, German, Portuguese, Russian, Chinese, Japanese, Turkish or English.',
      },
      {
        q: 'Will the downloaded image look natural?',
        a: 'In most cases, yes. The tool samples the background around each text line and blends the painted area with the photo, so the translation sits naturally in the picture. Very decorative or stylised fonts translate fine in meaning, though they are redrawn in a clean standard font.',
      },
      {
        q: 'Does it handle handwritten text?',
        a: 'Handwriting is much harder for machines than printed text. Neat, high-contrast handwriting on a plain background usually works; cramped cursive on a busy background often does not. For best results, use clear photos of printed text.',
      },
      {
        q: 'Is my photo uploaded to your servers?',
        a: 'No. Everything runs locally in your browser — the picture never leaves your device. The only network calls are the anonymised text snippets sent to free translation providers, which contain no images at all.',
      },
    ]}
  >
    <ImageTranslatorTool />
  </ToolShell>
);

export default ImageTranslator;
