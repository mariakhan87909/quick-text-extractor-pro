import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

type Slot = "header" | "body_start" | "body_end" | "footer";
const MARKER = "data-injected-slot";

function injectHtml(html: string, target: HTMLElement, position: "prepend" | "append", slot: Slot) {
  // Clean previous injections for this slot
  target.querySelectorAll(`[${MARKER}="${slot}"]`).forEach((n) => n.remove());
  if (!html || !html.trim()) return;

  const tpl = document.createElement("template");
  tpl.innerHTML = html;

  const nodes: Node[] = [];
  // Snapshot — template.content.childNodes is live and would shift when we
  // move script nodes, silently skipping sibling elements.
  Array.from(tpl.content.childNodes).forEach((node) => {
    if (node.nodeType === 1) {
      const el = node as HTMLElement;
      // Re-create script tags so they execute
      if (el.tagName === "SCRIPT") {
        const s = document.createElement("script");
        for (const attr of Array.from(el.attributes)) s.setAttribute(attr.name, attr.value);
        s.text = el.textContent ?? "";
        s.setAttribute(MARKER, slot);
        nodes.push(s);
      } else {
        el.setAttribute(MARKER, slot);
        nodes.push(el);
      }
    } else {
      nodes.push(node.cloneNode(true));
    }
  });

  if (position === "prepend") {
    for (let i = nodes.length - 1; i >= 0; i--) target.prepend(nodes[i]);
  } else {
    nodes.forEach((n) => target.appendChild(n));
  }
}

export default function CodeInjector() {
  useEffect(() => {
    let cancelled = false;

    const apply = (rows: Array<{ slot: Slot; code: string; enabled: boolean }>) => {
      const map: Record<Slot, string> = { header: "", body_start: "", body_end: "", footer: "" };
      rows.forEach((r) => {
        if (r.enabled) map[r.slot] = r.code || "";
      });
      injectHtml(map.header, document.head, "append", "header");
      injectHtml(map.body_start, document.body, "prepend", "body_start");
      injectHtml(map.body_end, document.body, "append", "body_end");
      injectHtml(map.footer, document.body, "append", "footer");
    };

    supabase
      .from("site_code_injection")
      .select("slot, code, enabled")
      .then(({ data }) => {
        if (cancelled || !data) return;
        apply(data as any);
      });

    return () => { cancelled = true; };
  }, []);

  return null;
}
