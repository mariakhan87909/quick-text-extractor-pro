-- API provider settings (Admin -> API Providers panel).
--
-- Adds ONE jsonb column to the existing single-row admin_settings table.
-- The panel stores per-API settings there:
--   { "ocrspace":    { "enabled": bool, "apiKey": "..." },
--     "azure":       { "enabled": bool, "apiKey": "...", "endpoint": "https://..." },
--     "googleVision":{ "enabled": bool, "apiKey": "..." },
--     "cloudConvert":{ "enabled": bool, "apiKey": "..." } }
-- The public site reads this column (same row it already reads for the
-- free-image limit) and falls back to the keys baked into the app for
-- anything not saved — so running this changes nothing until an admin
-- saves settings in the panel.
--
-- Run ONCE in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).
alter table public.admin_settings
  add column if not exists api_providers jsonb not null default '{}'::jsonb;
