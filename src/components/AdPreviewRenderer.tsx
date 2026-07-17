import { useEffect, useRef } from "react";

interface Props {
  code: string;
  className?: string;
}

/**
 * Renders raw ad HTML/JS (executes scripts) for admin preview.
 * Unlike AdSlot, it doesn't fetch from the DB — code is passed directly.
 */
export default function AdPreviewRenderer({ code, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    if (!code?.trim()) return;

    const tpl = document.createElement("template");
    tpl.innerHTML = code;
    // Snapshot — template.content.childNodes is live; moving script nodes
    // via appendChild would otherwise skip sibling <ins> tags.
    const nodes = Array.from(tpl.content.childNodes);
    nodes.forEach((node) => {
      if (node.nodeType === 1 && (node as HTMLElement).tagName === "SCRIPT") {
        const src = node as HTMLScriptElement;
        const s = document.createElement("script");
        for (const attr of Array.from(src.attributes)) s.setAttribute(attr.name, attr.value);
        s.text = src.textContent ?? "";
        el.appendChild(s);
      } else {
        el.appendChild(node.cloneNode(true));
      }
    });
  }, [code]);

  return <div ref={ref} className={className} />;
}
