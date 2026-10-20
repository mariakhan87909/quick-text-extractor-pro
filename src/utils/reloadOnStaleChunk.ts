// After a redeploy, a page that was opened earlier can still reference JS
// chunks from the previous build. Those files no longer exist on the
// server, so a lazy import dies with "Failed to fetch dynamically imported
// module" even though the tool itself is fine. Reloading once picks up
// the new build; the sessionStorage timestamp stops a reload loop if the
// failure turns out to be real.
const KEY = 'stale-chunk-reload-at';
const WINDOW_MS = 30_000;

export function isStaleChunkError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return /failed to fetch dynamically imported module|importing a module script failed|unable to preload css|chunkloaderror/i.test(
    msg,
  );
}

export function reloadOnceForStaleChunk(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < WINDOW_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable — still reload this once.
  }
  window.location.reload();
  return true;
}
