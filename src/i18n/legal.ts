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
}

export interface LegalSection {
  h: string;
  blocks: LegalBlock[];
}
