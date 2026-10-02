# Project rules

- OCR links/emails are verified by two independent link-only reads (Astra + Gemini) that vote against the primary read per link in `supabase/functions/ocr` — random Google Docs/Sheets IDs have no dictionary context, so one read alone drops or swaps glyphs.
- Precision OCR uploads are sent as lossless PNG — JPEG artifacts blur thin glyphs (1/l/I, O/0) inside link IDs.
