import React from 'react';
import { FileEdit, ShieldCheck, Zap, ScanText } from 'lucide-react';
import ToolShell from '@/components/tools/ToolShell';
import { JpgToWordTool } from '@/components/tools/ImageTools';

const JpgToWord: React.FC = () => (
  <ToolShell
    path="/jpg-to-word"
    title="JPG to Word Converter"
    metaTitle="JPG to Word Converter — Turn Images into Editable DOCX, Free"
    metaDescription="Convert JPG, PNG and other images to an editable Word (.docx) document online for free. OCR reads the text and builds a real Word file you can edit. No signup."
    keywords="jpg to word, image to word, png to word, convert image to docx, photo to word converter"
    badge="Free JPG to Word converter"
    heroTitle="Turn Any JPG into an Editable Word Document"
    heroSubtitle="Upload a photo or scan and get back a genuine Word file — every line of text extracted and ready to edit, correct, and reuse. No watermarks, no signup wall."
    appName="JPG to Word Converter"
    appDescription="Free online tool that converts JPG/PNG images into editable Word (.docx) documents using accurate OCR."
    ratingValue="4.8"
    ratingCount="1932"
    features={[
      { icon: ScanText, title: 'Reads the actual text', text: 'Advanced OCR analyses your image and pulls out printed and neatly-written text with its line breaks intact, so the document you get reads like the original.' },
      { icon: FileEdit, title: 'A real, editable .docx', text: 'The output is a proper Microsoft Word document — open it in Word, Google Docs or LibreOffice and edit every word. It is not a picture pasted into a file.' },
      { icon: Zap, title: 'Seconds, not minutes', text: 'Conversion happens right in your browser, so your Word file is ready almost as soon as the reading finishes. No upload queues or email delivery.' },
      { icon: ShieldCheck, title: 'Nothing leaves your device', text: 'Your image and the extracted document are processed locally. Files are never uploaded or stored on any server.' },
    ]}
    howTo={[
      'Upload your JPG or PNG image (up to 15MB).',
      'Press "Convert to Word" and let the OCR read the image.',
      'Download the .docx file when it is ready.',
      'Open the document and edit, copy or reformat the text as needed.',
    ]}
    faqs={[
      { q: 'Is the Word file really editable?', a: 'Yes. The converter writes the recognised text as real paragraphs in a .docx, so you can edit, delete and reformat everything in Word or Google Docs.' },
      { q: 'Does it work with screenshots and photos of documents?', a: 'Both work. Sharp, well-lit photos and straight-on screenshots give the cleanest results; blurry or very slanted photos may need a quick proofread.' },
      { q: 'Which image formats are supported?', a: 'JPG, PNG, WebP and BMP images can be converted. PDFs are better handled by our PDF to Word tool.' },
      { q: 'Is there a cost or a limit?', a: 'No. The JPG to Word converter is completely free with no signup and no watermark on the output.' },
    ]}
  >
    <JpgToWordTool />
  </ToolShell>
);

export default JpgToWord;
