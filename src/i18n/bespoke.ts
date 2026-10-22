/**
 * Copy shape for the bespoke (hand-built) pages: PdfToText, PdfToWord,
 * ImageToPdf, ExtractImagesFromPdf (pdf-to-image) and BulkImageToText.
 * Their JSX renders entirely from one of these records per locale.
 * metaTitle/metaDescription must stay single-line with no double quotes
 * (scripts/prerender-meta.mjs extracts them with a regex).
 */
export interface BespokeCopy {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  twTitle: string;
  twDescription: string;
  appName: string;
  appDescription: string;
  featureList: string[];
  crumbName: string;
  h1Pre: string;
  h1Post: string;
  subtitle: string;
  whatH: string;
  whatParas: string[];
  /** Optional inline link rendered instead of whatParas[para]. */
  whatLink?: { para: number; pre: string; text: string; post: string };
  howH: string;
  howSub?: string;
  stepsStyle?: "cards" | "numbered";
  steps: { title: string; text: string }[];
  whyH: string;
  whySub?: string;
  features: { title: string; text: string }[];
  whoH?: string;
  whoSub?: string;
  audience?: { title: string; text: string }[];
  faqH: string;
  faqs: { q: string; a: string }[];
  howToName: string;
  howToSteps: { name: string; text: string }[];
}
