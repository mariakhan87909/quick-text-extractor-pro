import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  slot: string;
  className?: string;
}

// Cache across renders in the same page load
const cache = new Map<string, { code: string; enabled: boolean } | null>();

export default function AdSlot({ slot, className }: Props) {
  const [row, setRow] = useState<{ code: string; enabled: boolean } | null>(
    cache.has(slot) ? cache.get(slot) ?? null : null
  );
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cache.has(slot)) return;
    supabase
      .from("ads_placements")
      .select("code, enabled")
      .eq("slot", slot)
      .maybeSingle()
      .then(({ data }) => {
        cache.set(slot, (data as any) ?? null);
        setRow((data as any) ?? null);
      });
  }, [slot]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !row?.enabled || !row.code?.trim()) return;

    el.innerHTML = "";
    const tpl = document.createElement("template");
    tpl.innerHTML = row.code;
    tpl.content.childNodes.forEach((node) => {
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
  }, [row]);

  if (!row?.enabled || !row.code?.trim()) return null;
  return <div ref={ref} className={className} data-ad-slot={slot} />;
}
