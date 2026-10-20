# Project rules

- OCR links/emails are verified by two independent link-only reads (Astra + Gemini) that vote against the primary read per link in `supabase/functions/ocr` — random Google Docs/Sheets IDs have no dictionary context, so one read alone drops or swaps glyphs.
- Precision OCR uploads are sent as lossless PNG — JPEG artifacts blur thin glyphs (1/l/I, O/0) inside link IDs.
- Client OCR never hard-fails on AI-credit/rate errors: `src/utils/ocrExtraction.ts` tries the server function once (best-effort), then ALWAYS falls back to the credit-free local ensemble engine (multi-variant preprocessing x multi-PSM Tesseract + word-confidence line voting + digit-only re-read for numeric lines). Never reintroduce a throw on 402/429, and never add dictionary/grammar "correction" of extracted text — OCR output must stay literal.
- Translation follows the same pattern (`src/utils/translateText.ts`): server function best-effort first, then a free client-side chain (Google Translate gtx → MyMemory → Lingva) on any failure. URLs/emails are placeholder-protected during translation so they are never corrupted. Never surface a raw edge-function/credit error to the user.
