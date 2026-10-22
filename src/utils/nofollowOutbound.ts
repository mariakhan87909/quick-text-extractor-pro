/**
 * Outbound-link nofollow guard (user request 2026-10-22).
 *
 * Every link that leaves this site gets rel="nofollow noopener" so no link
 * equity flows out; internal links (same host, relative, mailto/tel) are
 * never touched, which keeps the internal-linking structure intact.
 *
 * Implemented as one central scanner + a debounced MutationObserver so it
 * also covers content rendered later (blog posts from the database, lazy
 * sections, modals) without editing every component.
 */
// Blog pages are EXCLUDED (user decision 2026-10-22): the user manages
// blog links themselves, so the guard never touches /blog or /blog/*.
const isBlogPath = (): boolean => {
  const p = window.location.pathname;
  return p === '/blog' || p.startsWith('/blog/');
};

export function applyNofollowToOutboundLinks(root: ParentNode = document): void {
  if (isBlogPath()) return;
  const anchors = root.querySelectorAll<HTMLAnchorElement>(
    'a[href^="http://"], a[href^="https://"]'
  );
  anchors.forEach((a) => {
    try {
      const url = new URL(a.href);
      if (url.host !== window.location.host) {
        const rel = new Set(
          (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean)
        );
        if (!rel.has('nofollow')) {
          rel.add('nofollow');
          rel.add('noopener');
          a.setAttribute('rel', Array.from(rel).join(' '));
        }
      }
    } catch {
      /* malformed href — leave the anchor alone */
    }
  });
}

export function installNofollowOutbound(): void {
  applyNofollowToOutboundLinks();
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      applyNofollowToOutboundLinks();
    }, 300);
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
