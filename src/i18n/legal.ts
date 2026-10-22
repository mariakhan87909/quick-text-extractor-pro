/** Shared block model for legal pages (Privacy, Terms). */
export interface LegalItem {
  b?: string;
  t: string;
}

export interface LegalBlock {
  p?: string;
  h3?: string;
  ul?: LegalItem[];
  ulPlain?: boolean;
  /** Rich paragraph: text parts with optional internal links ({ t, to }). */
  parts?: { t: string; to?: string; mail?: boolean }[];
}

export interface LegalSection {
  h: string;
  blocks: LegalBlock[];
}
