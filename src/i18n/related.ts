import type { RelatedLink } from '@/components/RelatedLinks';

// Curated internal-linking clusters (2026-10-26): every converter tool page
// links to its six closest neighbours — same input family, same output
// family, or the reverse conversion. Tool names stay in English on every
// locale (they are product names, like the footer's tool list); the
// RelatedLinks component resolves each slug to the visitor's locale path.
export const TOOL_NAMES: Record<string, string> = {
  '/': 'Image to Text Converter',
  '/bulk-image-to-text': 'Bulk Image to Text',
  '/pdf-to-text': 'PDF to Text',
  '/pdf-to-word': 'PDF to Word',
  '/image-to-pdf': 'Image to PDF',
  '/pdf-to-image': 'Extract Images from PDF',
  '/pdf-to-jpg': 'PDF to JPG',
  '/merge-pdf': 'Merge PDF',
  '/pdf-to-excel': 'PDF to Excel',
  '/pdf-to-csv': 'PDF to CSV',
  '/pdf-to-html': 'PDF to HTML',
  '/html-to-pdf': 'HTML to PDF',
  '/jpg-to-word': 'JPG to Word',
  '/jpg-to-excel': 'JPG to Excel',
  '/word-to-pdf': 'Word to PDF',
  '/word-to-jpg': 'Word to JPG',
  '/word-to-excel': 'Word to Excel',
  '/ppt-to-pdf': 'PPT to PDF',
  '/excel-to-jpg': 'Excel to JPG',
  '/excel-to-csv': 'Excel to CSV',
  '/excel-to-pdf': 'Excel to PDF',
  '/csv-to-excel': 'CSV to Excel',
  '/text-to-pdf': 'Text to PDF',
  '/text-to-word': 'Text to Word',
  '/text-to-image': 'Text to Image',
  '/invert-image': 'Invert Image',
  '/image-translator': 'Image Translator',
  '/qr-code-generator': 'QR Code Generator',
  '/qr-code-scanner': 'QR Code Scanner',
  '/barcode-scanner': 'Barcode Scanner',
};

export const RELATED_CLUSTERS: Record<string, string[]> = {
  '/pdf-to-jpg': ['/pdf-to-text', '/pdf-to-word', '/pdf-to-excel', '/pdf-to-csv', '/pdf-to-html', '/image-to-pdf'],
  '/merge-pdf': ['/pdf-to-word', '/pdf-to-text', '/image-to-pdf', '/pdf-to-jpg', '/html-to-pdf', '/word-to-pdf'],
  '/pdf-to-excel': ['/pdf-to-csv', '/pdf-to-text', '/pdf-to-word', '/jpg-to-excel', '/excel-to-pdf', '/csv-to-excel'],
  '/pdf-to-csv': ['/pdf-to-excel', '/excel-to-csv', '/csv-to-excel', '/pdf-to-text', '/jpg-to-excel', '/excel-to-pdf'],
  '/word-to-pdf': ['/pdf-to-word', '/word-to-jpg', '/word-to-excel', '/ppt-to-pdf', '/html-to-pdf', '/excel-to-pdf'],
  '/word-to-jpg': ['/word-to-pdf', '/jpg-to-word', '/pdf-to-jpg', '/excel-to-jpg', '/image-to-pdf', '/word-to-excel'],
  '/word-to-excel': ['/excel-to-pdf', '/excel-to-csv', '/excel-to-jpg', '/csv-to-excel', '/pdf-to-excel', '/jpg-to-excel'],
  '/ppt-to-pdf': ['/word-to-pdf', '/excel-to-pdf', '/html-to-pdf', '/pdf-to-word', '/image-to-pdf', '/merge-pdf'],
  '/pdf-to-html': ['/html-to-pdf', '/pdf-to-text', '/pdf-to-word', '/text-to-pdf', '/pdf-to-jpg', '/image-to-pdf'],
  '/html-to-pdf': ['/pdf-to-html', '/word-to-pdf', '/text-to-pdf', '/image-to-pdf', '/ppt-to-pdf', '/excel-to-pdf'],
  '/jpg-to-word': ['/word-to-jpg', '/pdf-to-word', '/jpg-to-excel', '/pdf-to-jpg', '/text-to-word', '/word-to-pdf'],
  '/jpg-to-excel': ['/pdf-to-excel', '/excel-to-jpg', '/jpg-to-word', '/pdf-to-jpg', '/csv-to-excel', '/excel-to-csv'],
  '/excel-to-jpg': ['/jpg-to-excel', '/pdf-to-jpg', '/word-to-jpg', '/excel-to-pdf', '/excel-to-csv', '/pdf-to-excel'],
  '/excel-to-csv': ['/csv-to-excel', '/pdf-to-csv', '/excel-to-pdf', '/excel-to-jpg', '/pdf-to-excel', '/jpg-to-excel'],
  '/csv-to-excel': ['/excel-to-csv', '/pdf-to-csv', '/pdf-to-excel', '/jpg-to-excel', '/excel-to-pdf', '/word-to-excel'],
  '/excel-to-pdf': ['/word-to-pdf', '/ppt-to-pdf', '/html-to-pdf', '/pdf-to-word', '/excel-to-jpg', '/text-to-pdf'],
  '/text-to-pdf': ['/text-to-word', '/text-to-image', '/pdf-to-text', '/html-to-pdf', '/word-to-pdf', '/image-to-pdf'],
  '/text-to-word': ['/text-to-pdf', '/word-to-pdf', '/jpg-to-word', '/pdf-to-word', '/text-to-image', '/pdf-to-text'],
  '/text-to-image': ['/image-to-pdf', '/invert-image', '/text-to-pdf', '/jpg-to-word', '/pdf-to-jpg', '/qr-code-generator'],
  '/invert-image': ['/text-to-image', '/image-to-pdf', '/pdf-to-jpg', '/jpg-to-word', '/image-translator', '/qr-code-generator'],
  '/qr-code-generator': ['/qr-code-scanner', '/barcode-scanner', '/text-to-image', '/image-to-pdf', '/invert-image', '/text-to-pdf'],
  '/qr-code-scanner': ['/qr-code-generator', '/barcode-scanner', '/bulk-image-to-text', '/image-translator', '/text-to-image', '/pdf-to-text'],
  '/barcode-scanner': ['/qr-code-scanner', '/qr-code-generator', '/bulk-image-to-text', '/image-translator', '/pdf-to-text', '/text-to-image'],
  '/image-translator': ['/bulk-image-to-text', '/pdf-to-text', '/text-to-image', '/invert-image', '/image-to-pdf', '/pdf-to-word'],
};

export function relatedLinksFor(slug: string): RelatedLink[] {
  const cluster = RELATED_CLUSTERS[slug];
  if (!cluster) return [];
  return cluster.map((to) => ({ to, label: TOOL_NAMES[to] ?? to }));
}
