import { getApiSettings } from '@/lib/apiSettings';

// PDF -> DOCX via the CloudConvert API (user-requested 2026-10-20): the best
// layout fidelity available to this site. Same job shape as the verified
// server-side integration used on the user's other converter site:
// import/upload -> convert (docx) -> export/url, then download the result.
//
// ANY failure — no key, credits exhausted, API error, timeout — throws, and
// the caller (PdfToWordConverter) silently falls back to the fully
// client-side converter in pdfToWord.ts, so conversion never hard-fails.

const API_BASE = 'https://api.cloudconvert.com/v2';
const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 240_000;

interface CloudConvertTask {
  name: string;
  status?: string;
  message?: string;
  result?: {
    form?: { url: string; parameters?: Record<string, string> };
    files?: Array<{ url: string; filename?: string }>;
  };
}

export async function convertPdfToWordViaCloud(
  file: File,
  opts: { onProgress?: (fraction: number) => void } = {},
): Promise<Blob> {
  const settings = await getApiSettings();
  if (!settings.cloudConvert.enabled) throw new Error('CloudConvert is disabled in API settings');
  const apiKey = (settings.cloudConvert.apiKey || '').trim();
  if (!apiKey) throw new Error('CloudConvert is not configured');
  const onProgress = opts.onProgress ?? (() => undefined);
  const authHeaders = { Authorization: `Bearer ${apiKey}` };

  // 1) Create the job: upload -> convert to docx -> export a download URL.
  onProgress(0.05);
  const jobRes = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tasks: {
        'import-1': { operation: 'import/upload' },
        'convert-1': { operation: 'convert', input: 'import-1', output_format: 'docx' },
        'export-1': { operation: 'export/url', input: 'convert-1' },
      },
    }),
  });
  if (!jobRes.ok) throw new Error(`CloudConvert job failed (${jobRes.status})`);
  const job = (await jobRes.json())?.data;
  const uploadTask: CloudConvertTask | undefined = job?.tasks?.find(
    (t: CloudConvertTask) => t.name === 'import-1',
  );
  const form = uploadTask?.result?.form;
  if (!job?.id || !form?.url) throw new Error('CloudConvert job malformed');

  // 2) Upload the PDF to the one-shot form URL CloudConvert issued.
  const fd = new FormData();
  for (const [k, v] of Object.entries(form.parameters ?? {})) fd.append(k, String(v));
  fd.append('file', file, file.name);
  onProgress(0.15);
  const upRes = await fetch(form.url, { method: 'POST', body: fd });
  if (upRes.status >= 400) throw new Error(`CloudConvert upload failed (${upRes.status})`);
  onProgress(0.35);

  // 3) Poll until the job finishes; progress creeps 0.35 -> 0.90 meanwhile.
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  let exportUrl: string | undefined;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
    const stRes = await fetch(`${API_BASE}/jobs/${job.id}`, { headers: authHeaders });
    if (!stRes.ok) throw new Error(`CloudConvert status failed (${stRes.status})`);
    const data = (await stRes.json())?.data;
    const elapsedRatio = 1 - (deadline - Date.now()) / POLL_TIMEOUT_MS;
    onProgress(0.35 + Math.min(0.55, elapsedRatio * 0.55));
    if (data?.status === 'finished') {
      const ex: CloudConvertTask | undefined = data.tasks?.find(
        (t: CloudConvertTask) => t.name === 'export-1',
      );
      exportUrl = ex?.result?.files?.[0]?.url;
      break;
    }
    if (data?.status === 'error') {
      const bad: CloudConvertTask | undefined = data.tasks?.find(
        (t: CloudConvertTask) => t.status === 'error',
      );
      throw new Error(`CloudConvert conversion error${bad?.message ? `: ${bad.message}` : ''}`);
    }
  }
  if (!exportUrl) throw new Error('CloudConvert conversion timed out');

  // 4) Download the finished DOCX.
  const outRes = await fetch(exportUrl);
  if (!outRes.ok) throw new Error(`CloudConvert download failed (${outRes.status})`);
  const blob = await outRes.blob();
  if (blob.size === 0) throw new Error('CloudConvert returned an empty file');
  onProgress(1);
  return blob;
}
