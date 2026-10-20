import React from 'react';
import { FileEdit, Zap, ShieldCheck, PenLine } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { TextToWordTool } from '@/components/tools/TextTools';

const TextToWord: React.FC = () => (
  <ToolShell
    path="/text-to-word"
    title="Text to Word Converter"
    metaTitle="Text to Word — Convert Plain Text to a DOCX File, Free"
    metaDescription="Convert plain text into a Microsoft Word (.docx) document online for free. Paste your text and download an editable Word file in one click. No signup."
    keywords="text to word, txt to docx, convert text to word, plain text to word document"
    badge="Free text to Word converter"
    heroTitle="Turn Plain Text into an Editable Word File"
    heroSubtitle="Paste any text — notes, transcripts, drafts — and download it as a proper Word document, each line a real paragraph you can style, share and keep editing."
    appName="Text to Word Converter"
    appDescription="Free online tool that wraps plain text into an editable Microsoft Word (.docx) document."
    ratingValue="4.7"
    ratingCount="1044"
    features={[
      { icon: PenLine, title: 'Built for editing', text: 'Every line becomes a genuine Word paragraph, so once you download the file you can apply headings, fonts and formatting in Word or Google Docs right away.' },
      { icon: Zap, title: 'One-click conversion', text: 'Paste, click, download. The .docx is assembled locally in your browser, so there is nothing to wait for.' },
      { icon: FileEdit, title: 'Standard .docx format', text: 'The output opens in Microsoft Word, Google Docs, LibreOffice and Apple Pages without conversion errors or strange encoding.' },
      { icon: ShieldCheck, title: 'Private by default', text: 'Your text is processed on your own device and never transmitted or stored anywhere.' },
    ]}
    howTo={[
      'Paste or type your text in the box.',
      'Use blank lines where you want bigger paragraph spacing.',
      'Press "Download Word (.docx)".',
      'Open the file in Word or Google Docs and style it as you like.',
    ]}
    faqs={[
      { q: 'What is the difference between this and copying into Word myself?', a: 'Speed and cleanliness: the tool creates a correctly-structured .docx with proper paragraph spacing that opens anywhere, even on devices without Word — and it does it in one click.' },
      { q: 'Can I paste text from an OCR result?', a: 'Absolutely — that is one of its best uses. Clean up extracted text here, download the .docx, and finish editing in your word processor.' },
      { q: 'Is there a character limit?', a: 'No practical limit for normal documents. Very large texts (hundreds of pages) still work but take a moment longer to package.' },
      { q: 'Does it cost anything?', a: 'No — free, with no signup and no watermark.' },
    ]}
  >
    <TextToWordTool />
  </ToolShell>
);

export default TextToWord;
