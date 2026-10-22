/**
 * Translation — credit-free first-class chain (same pattern as OCR).
 *
 * 1) Supabase `translate` edge function (Lovable AI) — best-effort, only when
 *    credits exist (usually higher quality).
 * 2) On ANY server failure (402 credits exhausted, 429, 500, network, empty
 *    result), a chain of free client-side providers is tried in order:
 *       Google Translate (unofficial gtx endpoint) → MyMemory → Lingva mirrors
 *
 * URLs and emails are placeholder-protected so translation never corrupts them.
 * The user never sees a credit error anymore — translation always resolves
 * client-side unless every provider fails.
 */
import { supabase } from '@/integrations/supabase/client';

const FETCH_TIMEOUT_MS = 20000;

const GTX_LANG_MAP: Record<string, string> = { zh: 'zh-CN' };
const MYMEMORY_LANG_MAP: Record<string, string> = { zh: 'zh-CN' };
const LINGVA_HOSTS = ['https://lingva.ml', 'https://lingva.garudalinux.org'];

// Alphanumeric placeholder tokens translators tend to leave untouched.
const makePlaceholder = (i: number) => `ZXQX${i}XQXZ`;
const PLACEHOLDER_RE = /ZXQX\s*(\d+)\s*XQXZ/gi;
const PROTECTED_TOKEN_RE =
  /(?:https?:\/\/[^\s]+|www\.[^\s]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

export const translateText = async (
  text: string,
  targetCode: string,
  targetName: string,
  sourceCode?: string
): Promise<string> => {
  if (!text || !text.trim()) return text;

  // 1) Server best-effort.
  const serverResult = await tryServerTranslate(text, targetName);
  if (serverResult) return serverResult;

  // 2) Free chain.
  const providers: Array<(t: string, code: string, src?: string) => Promise<string>> = [
    translateViaGoogleGtx,
    translateViaMyMemory,
    translateViaLingva,
  ];

  let lastError: unknown = null;
  for (const provider of providers) {
    try {
      const out = await provider(text, targetCode, sourceCode);
      if (out && out.trim()) return out;
    } catch (err) {
      lastError = err;
    }
  }
  console.error('All translation providers failed:', lastError);
  throw new Error('Translation failed. Please check your connection and try again.');
};

const tryServerTranslate = async (text: string, targetName: string): Promise<string | null> => {
  try {
    const { data, error } = await supabase.functions.invoke('translate', {
      body: { text, targetLanguage: targetName },
    });
    if (error) {
      console.warn('Server translate unavailable — using free providers:', error);
      return null;
    }
    const translated = typeof data?.translatedText === 'string' ? data.translatedText : '';
    if (!translated.trim()) {
      console.warn('Server translate returned empty text — using free providers');
      return null;
    }
    return translated;
  } catch (err) {
    console.warn('Server translate error — using free providers:', err);
    return null;
  }
};

const fetchJson = async (url: string, timeoutMs: number = FETCH_TIMEOUT_MS): Promise<any> => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
};

// Split into paragraph-based chunks that each fit under maxLen characters.
// Paragraph breaks are preserved between chunks.
const chunkText = (text: string, maxLen: number): string[] => {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  for (const para of paragraphs) {
    let rest = para;
    while (rest.length > maxLen) {
      let cut = rest.lastIndexOf(' ', maxLen);
      if (cut <= 0) cut = maxLen;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trimStart();
    }
    if (rest) chunks.push(rest);
  }
  return chunks;
};

const protectTokens = (text: string): { protectedText: string; tokens: string[] } => {
  const tokens: string[] = [];
  const protectedText = text.replace(PROTECTED_TOKEN_RE, (m) => {
    const i = tokens.length;
    tokens.push(m);
    return makePlaceholder(i);
  });
  return { protectedText, tokens };
};

const restoreTokens = (text: string, tokens: string[]): string =>
  text.replace(PLACEHOLDER_RE, (_m, n: string) => tokens[Number(n)] ?? _m);

const withProtection = async (
  text: string,
  maxLen: number,
  translateChunks: (chunks: string[]) => Promise<string[]>
): Promise<string> => {
  const { protectedText, tokens } = protectTokens(text);
  const chunks = chunkText(protectedText, maxLen);
  const out = await translateChunks(chunks);
  return restoreTokens(out.join('\n\n'), tokens);
};

// ── Provider 1: Google Translate (unofficial gtx endpoint, free, no key) ──
const translateViaGoogleGtx = async (text: string, targetCode: string, sourceCode?: string): Promise<string> => {
  const tl = GTX_LANG_MAP[targetCode] || targetCode;
  return withProtection(text, 1500, async (chunks) => {
    const out: string[] = [];
    for (const chunk of chunks) {
      const url =
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sourceCode ? GTX_LANG_MAP[sourceCode] || sourceCode : 'auto')}` +
        `&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(chunk)}`;
      const data = await fetchJson(url);
      const segments = Array.isArray(data?.[0]) ? data[0] : [];
      const translated = segments.map((s: any) => (Array.isArray(s) ? s[0] : '')).join('');
      if (!translated.trim()) throw new Error('Empty Google translation');
      out.push(translated);
    }
    return out;
  });
};

// ── Provider 2: MyMemory (free tier) ──
// Source must be explicit (no auto-detect). The OCR text on this site is
// usually English, so en|<target> is tried; any non-English source falls
// through to Lingva which supports auto-detection.
const translateViaMyMemory = async (text: string, targetCode: string, sourceCode?: string): Promise<string> => {
  const tl = MYMEMORY_LANG_MAP[targetCode] || targetCode;
  // MyMemory free API caps each request at ~500 characters.
  return withProtection(text, 400, async (chunks) => {
    const out: string[] = [];
    for (const chunk of chunks) {
      const url =
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}` +
        `&langpair=${encodeURIComponent(sourceCode && sourceCode !== 'auto' ? MYMEMORY_LANG_MAP[sourceCode] || sourceCode : 'en')}|${encodeURIComponent(tl)}`;
      const data = await fetchJson(url);
      const translated =
        typeof data?.responseData?.translatedText === 'string'
          ? data.responseData.translatedText
          : '';
      if (!translated.trim() || /MYMEMORY WARNING|INVALID/i.test(translated)) {
        throw new Error('MyMemory translation failed');
      }
      out.push(translated);
    }
    return out;
  });
};

// ── Provider 3: Lingva mirrors (free Google-Translate proxies, auto source) ──
const translateViaLingva = async (text: string, targetCode: string): Promise<string> => {
  const { protectedText, tokens } = protectTokens(text);
  const chunks = chunkText(protectedText, 900);
  let lastError: unknown = null;
  for (const host of LINGVA_HOSTS) {
    try {
      const out: string[] = [];
      for (const chunk of chunks) {
        const url = `${host}/api/v1/auto/${encodeURIComponent(targetCode)}/${encodeURIComponent(chunk)}`;
        const data = await fetchJson(url, 12000);
        const translated = typeof data?.translation === 'string' ? data.translation : '';
        if (!translated.trim()) throw new Error('Empty Lingva translation');
        out.push(translated);
      }
      return restoreTokens(out.join('\n\n'), tokens);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Lingva translation failed');
};
