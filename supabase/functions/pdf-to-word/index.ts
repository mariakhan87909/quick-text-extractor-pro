import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import JSZip from "https://esm.sh/jszip@3.10.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const sanitizeFilename = (name: string) =>
  name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\/]/g, "_");

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Build a minimal but valid .docx from plain text paragraphs. */
async function buildDocx(text: string): Promise<ArrayBuffer> {
  const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
  const body = paragraphs
    .map(
      (line) =>
        `<w:p><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">${escapeXml(
          line,
        )}</w:t></w:r></w:p>`,
    )
    .join("");

  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
  );
  zip.folder("_rels")!.file(
    ".rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
  );
  zip.folder("word")!.file(
    "document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`,
  );
  const u8 = (await zip.generateAsync({ type: "uint8array" })) as Uint8Array;
  return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer;
}


/* ------------------------------------------------------------------ */
/*  iLovePDF — free PDF → DOCX with optional OCR (primary)             */
/* ------------------------------------------------------------------ */
async function ilovepdfAuth(): Promise<string> {
  const publicKey = Deno.env.get("ILOVEPDF_PUBLIC_KEY");
  if (!publicKey) throw new Error("ILOVEPDF_PUBLIC_KEY is not configured");

  const res = await fetch("https://api.ilovepdf.com/v1/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ public_key: publicKey }),
  });
  if (!res.ok) throw new Error(`iLovePDF auth failed (${res.status})`);
  const j = await res.json();
  return j.token as string;
}

async function ilovepdfStart(
  token: string,
  tool: string,
): Promise<{ server: string; task: string }> {
  const res = await fetch(`https://api.ilovepdf.com/v1/start/${tool}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`iLovePDF start/${tool} failed (${res.status})`);
  const j = await res.json();
  return { server: j.server, task: j.task };
}

async function ilovepdfUpload(
  token: string,
  server: string,
  task: string,
  file: Blob,
  filename: string,
): Promise<string> {
  const fd = new FormData();
  fd.append("task", task);
  fd.append("file", file, filename);
  const res = await fetch(`https://${server}/v1/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`iLovePDF upload failed (${res.status}): ${t}`);
  }
  const j = await res.json();
  return j.server_filename as string;
}

async function ilovepdfProcess(
  token: string,
  server: string,
  task: string,
  tool: string,
  serverFilename: string,
  origFilename: string,
  extraParams: Record<string, unknown> = {},
): Promise<void> {
  const res = await fetch(`https://${server}/v1/process`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      task,
      tool,
      files: [{ server_filename: serverFilename, filename: origFilename }],
      ...extraParams,
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`iLovePDF process/${tool} failed (${res.status}): ${t}`);
  }
}

async function ilovepdfDownload(
  token: string,
  server: string,
  task: string,
): Promise<{ buffer: ArrayBuffer; filename: string }> {
  const res = await fetch(`https://${server}/v1/download/${task}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`iLovePDF download failed (${res.status})`);
  const disp = res.headers.get("content-disposition") || "";
  const m = disp.match(/filename="?([^"]+)"?/i);
  return {
    buffer: await res.arrayBuffer(),
    filename: m?.[1] || "converted.docx",
  };
}

async function extractTextFromDownload(
  buffer: ArrayBuffer,
  filename: string,
): Promise<string> {
  if (/\.zip$/i.test(filename)) {
    const zip = await JSZip.loadAsync(buffer);
    const parts: string[] = [];
    const names = Object.keys(zip.files).sort();
    for (const n of names) {
      if (zip.files[n].dir) continue;
      parts.push(await zip.files[n].async("string"));
    }
    return parts.join("\n\n");
  }
  return new TextDecoder().decode(buffer);
}

async function convertWithILovePdf(
  file: File,
  isAdvanced: boolean,
): Promise<ArrayBuffer> {
  const token = await ilovepdfAuth();

  let currentFile: Blob = file;
  let currentName = file.name;

  // Advanced (OCR) mode → run pdfocr first to produce a searchable PDF
  if (isAdvanced) {
    const { server, task } = await ilovepdfStart(token, "pdfocr");
    const serverName = await ilovepdfUpload(
      token,
      server,
      task,
      currentFile,
      currentName,
    );
    await ilovepdfProcess(token, server, task, "pdfocr", serverName, currentName, {
      ocr_languages: ["eng"],
    });
    const dl = await ilovepdfDownload(token, server, task);
    currentFile = new Blob([dl.buffer], { type: "application/pdf" });
    currentName = dl.filename.replace(/\.zip$/i, ".pdf");
  }

  // iLovePDF has no direct PDF→DOCX tool; extract text then package as .docx
  const { server, task } = await ilovepdfStart(token, "extract");
  const serverName = await ilovepdfUpload(
    token,
    server,
    task,
    currentFile,
    currentName,
  );
  await ilovepdfProcess(token, server, task, "extract", serverName, currentName, {
    detailed: false,
  });
  const dl = await ilovepdfDownload(token, server, task);
  const text = await extractTextFromDownload(dl.buffer, dl.filename);
  if (!text.trim()) throw new Error("No text could be extracted from this PDF");
  return await buildDocx(text);
}


/* ------------------------------------------------------------------ */
/*  Main handler — iLovePDF only                                       */
/* ------------------------------------------------------------------ */
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method === "GET") {
      // Async polling is no longer used; conversion is synchronous via iLovePDF.
      return new Response(
        JSON.stringify({ error: "Polling is not supported. Re-submit the file." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const mode = formData.get("mode")?.toString() || "standard";

    if (!(file instanceof File)) {
      return new Response(JSON.stringify({ error: "No file provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isAdvanced = mode === "advanced";

    console.log(`Converting with iLovePDF (mode=${mode})…`);
    let docxBuffer: ArrayBuffer;
    try {
      docxBuffer = await convertWithILovePdf(file, isAdvanced);
    } catch (err) {
      // If OCR pre-pass fails (e.g. already-digital PDF), retry plain conversion.
      if (isAdvanced) {
        console.warn("iLovePDF OCR pass failed, retrying without OCR:", err);
        docxBuffer = await convertWithILovePdf(file, false);
      } else {
        throw err;
      }
    }
    console.log("iLovePDF conversion succeeded");

    const baseName = file.name.replace(/\.pdf$/i, "");
    const safeName = sanitizeFilename(`${baseName}.docx`);

    return new Response(docxBuffer, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${safeName}"`,
      },
    });
  } catch (error: unknown) {
    console.error("PDF to Word error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
