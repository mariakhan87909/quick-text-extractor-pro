// Google Cloud Vision API key (client-side).
//
// This key is baked into the public JS bundle BY DESIGN — the same pattern
// as the Supabase publishable key. It is only safe because, in Google Cloud
// Console, the key is restricted to:
//   (a) API restriction: Cloud Vision API only, and
//   (b) Application restriction: HTTP referrers of this site's domains only
//       (https://www.advimagetotext.com/* and https://advimagetotext.com/*).
// Never reuse this key anywhere else. To rotate it, replace the value here
// (or set VITE_GOOGLE_VISION_API_KEY in the host's env, which wins).
// An empty key disables the Vision provider entirely — OCR then silently
// uses the Supabase function / local engine as before.
export const GOOGLE_VISION_API_KEY: string =
  (import.meta as any).env?.VITE_GOOGLE_VISION_API_KEY || '';
