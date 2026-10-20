// OCR.space API key (client-side, free tier).
//
// OCR.space keys are designed to be called from client apps; this free key
// is baked into the public JS bundle the same way as the Supabase
// publishable key. If the plan is ever upgraded to a paid tier, move the
// key behind the Supabase edge function instead and empty this value.
// To rotate: replace the value here (or set VITE_OCR_SPACE_API_KEY in the
// host's env, which wins). An empty key disables this provider entirely —
// OCR then silently uses the next provider / local engine as before.
export const OCR_SPACE_API_KEY: string =
  (import.meta as any).env?.VITE_OCR_SPACE_API_KEY || '033902620c88957';
