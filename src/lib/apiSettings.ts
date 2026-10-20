import { supabase } from '@/integrations/supabase/client';
import { OCR_SPACE_API_KEY } from '@/lib/ocrSpaceConfig';
import { GOOGLE_VISION_API_KEY } from '@/lib/visionConfig';
import { CLOUDCONVERT_API_KEY } from '@/lib/cloudConvertConfig';

// Per-API provider settings (user request 2026-10-20): every external API
// the site uses can be switched ON/OFF and have its key (and Azure
// endpoint) edited from Admin -> API Providers. The panel saves into the
// `api_providers` jsonb column of the single-row `admin_settings` table
// (one-time SQL in supabase/migrations/20261020133000_api_providers_settings.sql).
//
// Resolution rule per provider: a value SAVED in the panel wins; anything
// not saved falls back to the built-in config in src/lib/*Config.ts. If
// the column/table is missing or the read fails, the site behaves exactly
// as it did before this system existed. An empty saved key never erases
// the built-in key — clear the built-in config to fully retire a key.
export interface ApiProviderConfig {
  enabled: boolean;
  apiKey: string;
  endpoint?: string;
}

export interface ApiSettings {
  ocrspace: ApiProviderConfig;
  azure: ApiProviderConfig;
  googleVision: ApiProviderConfig;
  cloudConvert: ApiProviderConfig;
}

export const BUILT_IN_DEFAULTS: ApiSettings = {
  ocrspace: { enabled: !!OCR_SPACE_API_KEY, apiKey: OCR_SPACE_API_KEY || '' },
  azure: { enabled: false, apiKey: '', endpoint: '' },
  googleVision: { enabled: !!GOOGLE_VISION_API_KEY, apiKey: GOOGLE_VISION_API_KEY || '' },
  cloudConvert: { enabled: !!CLOUDCONVERT_API_KEY, apiKey: CLOUDCONVERT_API_KEY || '' },
};

type RawProvider = { enabled?: unknown; apiKey?: unknown; endpoint?: unknown };
type RawMap = Partial<Record<keyof ApiSettings, RawProvider>>;

const mergeOne = (base: ApiProviderConfig, raw?: RawProvider): ApiProviderConfig => {
  if (!raw || typeof raw !== 'object') return base;
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : base.enabled,
    apiKey: typeof raw.apiKey === 'string' && raw.apiKey.trim() ? raw.apiKey.trim() : base.apiKey,
    endpoint:
      typeof raw.endpoint === 'string' && raw.endpoint.trim() ? raw.endpoint.trim() : base.endpoint,
  };
};

let cached: Promise<ApiSettings> | null = null;

export const getApiSettings = (): Promise<ApiSettings> => {
  if (!cached) {
    cached = (async () => {
      try {
        const { data, error } = await supabase
          .from('admin_settings')
          .select('api_providers')
          .eq('id', 1)
          .maybeSingle();
        if (error || !data?.api_providers) return BUILT_IN_DEFAULTS;
        const raw = data.api_providers as RawMap;
        return {
          ocrspace: mergeOne(BUILT_IN_DEFAULTS.ocrspace, raw.ocrspace),
          azure: mergeOne(BUILT_IN_DEFAULTS.azure, raw.azure),
          googleVision: mergeOne(BUILT_IN_DEFAULTS.googleVision, raw.googleVision),
          cloudConvert: mergeOne(BUILT_IN_DEFAULTS.cloudConvert, raw.cloudConvert),
        };
      } catch {
        return BUILT_IN_DEFAULTS;
      }
    })();
  }
  return cached;
};
