import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { Bold, Link2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  value: string;
  onChange: (html: string) => void;
}

const SIGNED_URL_EXPIRY = 60 * 60 * 24 * 365 * 10; // 10 years

export async function uploadPostImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() ?? "png";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("post-images").upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage
    .from("post-images")
    .createSignedUrl(path, SIGNED_URL_EXPIRY);
  if (signErr || !data) throw signErr ?? new Error("Failed to sign URL");
  return data.signedUrl;
}

interface SelectionRange {
  index: number;
  length: number;
}

interface PopupState {
  top: number;
  left: number;
  above: boolean;
  bold: boolean;
  header: number | false;
}

const HEADER_OPTIONS: { label: string; value: number | false }[] = [
  { label: "Normal", value: false },
  { label: "H1", value: 1 },
  { label: "H2", value: 2 },
  { label: "H3", value: 3 },
];

const RichEditor: React.FC<Props> = ({ value, onChange }) => {
  const quillRef = useRef<ReactQuill>(null);
  const savedRangeRef = useRef<SelectionRange | null>(null);
  const [popup, setPopup] = useState<PopupState | null>(null);

  // Viewport position for the current native selection, or null when the
  // selection is not a real range inside this editor.
  const computePosition = (): { top: number; left: number; above: boolean } | null => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return null;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const domRange = sel.getRangeAt(0);
    if (!editor.root.contains(domRange.commonAncestorContainer)) return null;
    const rect = domRange.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    const midX = rect.left + rect.width / 2;
    const vw = window.innerWidth;
    // Popup is ~300px wide; clamp its centre so it never runs off-screen.
    const half = 160;
    const left = Math.min(Math.max(midX, 8 + half), Math.max(8 + half, vw - 8 - half));
    const above = rect.top > 56;
    return { top: above ? rect.top - 8 : rect.bottom + 8, left, above };
  };

  const imageHandler = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        toast.loading("Uploading image…", { id: "img" });
        const url = await uploadPostImage(file);
        const editor = quillRef.current?.getEditor();
        if (editor) {
          const range = editor.getSelection(true);
          editor.insertEmbed(range.index, "image", url);
          editor.setSelection({ index: range.index + 1, length: 0 });
        }
        toast.success("Image inserted", { id: "img" });
      } catch (e: any) {
        toast.error(e.message ?? "Upload failed", { id: "img" });
      }
    };
    input.click();
  };

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ color: [] }, { background: [] }],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ align: [] }],
          ["blockquote", "code-block"],
          ["link", "image"],
          ["clean"],
        ],
        handlers: { image: imageHandler },
      },
    }),
    [],
  );

  // Floating selection toolbar: appears near a non-empty selection inside
  // the editor, positioned with position:fixed so it is not clipped by the
  // editor card's overflow-hidden frame or the fixed-height scroll area.
  useEffect(() => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;

    const hide = () => {
      savedRangeRef.current = null;
      setPopup(null);
    };

    const handleSelectionChange = (range: SelectionRange | null) => {
      if (!range || range.length === 0) {
        hide();
        return;
      }
      const pos = computePosition();
      if (!pos) {
        hide();
        return;
      }
      savedRangeRef.current = range;
      const formats = editor.getFormat(range);
      setPopup({
        ...pos,
        bold: !!formats.bold,
        header: (formats.header as number | undefined) ?? false,
      });
    };

    // Scrolling would detach a fixed popup from its selection, so hide it;
    // the user re-selects to bring it back. Covers both the editor's own
    // internal scroll area and page/window scrolling.
    const onScroll = () => hide();

    editor.on("selection-change", handleSelectionChange);
    editor.root.addEventListener("scroll", onScroll);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      editor.off("selection-change", handleSelectionChange);
      editor.root.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Apply a format to the saved selection only, then restore the selection
  // and refresh the popup's active states (position recomputed, since e.g.
  // a header change alters line height).
  const applyFormat = (format: string, val: string | number | boolean) => {
    const editor = quillRef.current?.getEditor();
    const range = savedRangeRef.current;
    if (!editor || !range) return;
    editor.formatText(range.index, range.length, format, val);
    editor.setSelection(range.index, range.length, "silent");
    const formats = editor.getFormat(range);
    const pos = computePosition();
    setPopup((p) =>
      p
        ? {
            ...(pos ?? { top: p.top, left: p.left, above: p.above }),
            bold: !!formats.bold,
            header: (formats.header as number | undefined) ?? false,
          }
        : p,
    );
  };

  // Link URL collection uses window.prompt — the same approach Quill's own
  // built-in link toolbar button uses. mousedown is prevented on the popup
  // so the prompt opens without losing the editor selection.
  const applyLink = () => {
    const editor = quillRef.current?.getEditor();
    const range = savedRangeRef.current;
    if (!editor || !range) return;
    const formats = editor.getFormat(range);
    const current = typeof formats.link === "string" ? formats.link : "";
    const url = window.prompt("Enter link URL", current || "https://");
    if (url === null) return;
    const trimmed = url.trim();
    editor.formatText(range.index, range.length, "link", trimmed === "" ? false : trimmed);
    editor.setSelection(range.index, range.length, "silent");
  };

  const btnBase =
    "flex items-center justify-center rounded px-2 py-2 text-xs font-medium transition-colors hover:bg-white/15";
  const btnActive = "bg-white/25";

  return (
    <div className="bg-background rounded-md">
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        placeholder="Write your article…"
      />
      {popup && (
        <div
          className="fixed z-50 flex max-w-[calc(100vw-16px)] flex-wrap items-center gap-0.5 rounded-lg bg-zinc-900 p-1.5 text-white shadow-xl"
          style={{
            top: popup.top,
            left: popup.left,
            transform: popup.above ? "translate(-50%, -100%)" : "translateX(-50%)",
          }}
          // Prevent mousedown default so clicking popup buttons never steals
          // focus (and collapses the selection) from the editor.
          onMouseDown={(e) => e.preventDefault()}
        >
          <button
            type="button"
            title="Bold"
            aria-label="Bold"
            className={`${btnBase} ${popup.bold ? btnActive : ""}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyFormat("bold", !popup.bold)}
          >
            <Bold className="h-4 w-4" />
          </button>
          <span className="mx-1 h-5 w-px bg-white/20" aria-hidden="true" />
          {HEADER_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              title={opt.label === "Normal" ? "Normal text" : `Heading ${opt.value}`}
              aria-label={opt.label === "Normal" ? "Normal text" : `Heading ${opt.value}`}
              className={`${btnBase} ${popup.header === opt.value ? btnActive : ""} ${
                opt.value === false ? "" : "font-bold"
              }`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyFormat("header", opt.value)}
            >
              {opt.label}
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-white/20" aria-hidden="true" />
          <button
            type="button"
            title="Insert link"
            aria-label="Insert link"
            className={btnBase}
            onMouseDown={(e) => e.preventDefault()}
            onClick={applyLink}
          >
            <Link2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default RichEditor;
