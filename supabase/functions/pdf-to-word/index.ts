import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const sanitizeFilename = (name: string) =>
  name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\/]/g, "_");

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

  // Convert PDF → DOCX
  const { server, task } = await ilovepdfStart(token, "pdfword");
  const serverName = await ilovepdfUpload(
    token,
    server,
    task,
    currentFile,
    currentName,
  );
  await ilovepdfProcess(token, server, task, "pdfword", serverName, currentName);
  const dl = await ilovepdfDownload(token, server, task);
  return dl.buffer;
}

/* ------------------------------------------------------------------ */
/*  Cloudmersive — fallback                                            */
/* ------------------------------------------------------------------ */
async function convertWithCloudmersive(file: File): Promise<ArrayBuffer> {
  const apiKey = Deno.env.get("CLOUDMERSIVE_API_KEY");
  if (!apiKey) throw new Error("CLOUDMERSIVE_API_KEY is not configured");

  const form = new FormData();
  form.append("inputFile", file, file.name);

  const res = await fetch("https://api.cloudmersive.com/convert/pdf/to/docx", {
    method: "POST",
    headers: { Apikey: apiKey },
    body: form,
  });
  if (!res.ok) {
    const errorText = await res.text();
    console.error("Cloudmersive error:", res.status, errorText);
    throw new Error(`Cloudmersive conversion failed (${res.status})`);
  }
  return await res.arrayBuffer();
}

/* ------------------------------------------------------------------ */
/*  ComPDF — last-resort fallback                                      */
/* ------------------------------------------------------------------ */
async function convertWithComPdf(
  file: File,
  isAdvanced: boolean,
): Promise<ArrayBuffer> {
  const apiKey = Deno.env.get("COMPDF_PUBLIC_KEY");
  if (!apiKey) throw new Error("COMPDF_PUBLIC_KEY is not configured");

  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const getDownloadUrl = (data: {
    taskStatus?: string;
    taskFailNum?: number | string;
    fileInfoDTOList?: Array<{
      downloadUrl?: string;
      failureReason?: string;
      status?: string;
    }>;
  }) => {
    const fileInfo =
      data.fileInfoDTOList?.find((item) => item.downloadUrl) ??
      data.fileInfoDTOList?.[0];

    if (fileInfo?.downloadUrl) return fileInfo.downloadUrl;

    const taskFailed = String(data.taskStatus || "").toLowerCase().includes("fail") ||
      Number(data.taskFailNum || 0) > 0 ||
      String(fileInfo?.status || "").toLowerCase().includes("fail");

    if (taskFailed) {
      throw new Error(fileInfo?.failureReason || "ComPDF conversion failed");
    }

    return null;
  };

  const apiForm = new FormData();
  apiForm.append("file", file, file.name);
  apiForm.append("password", "");
  apiForm.append("language", "1");
  apiForm.append(
    "parameter",
    JSON.stringify({
      enableAiLayout: 1,
      isContainImg: 1,
      isContainAnnot: 1,
      enableOcr: isAdvanced ? 1 : 0,
      ocrRecognitionLang: "AUTO",
      wordLayoutMode: 0,
      pageLayoutMode: "e_RetainPageLayout",
      formulaToImage: 0,
      isOutputDocumentPerPage: 0,
      containPageBackgroundImage: 0,
      ...(isAdvanced ? { ocrOption: "ALL" } : {}),
    }),
  );

  const response = await fetch(
    "https://api-server.compdf.com/server/v2/processAsync/pdf/docx",
    {
      method: "POST",
      headers: { "x-api-key": apiKey, Accept: "*/*" },
      body: apiForm,
    },
  );

  const result = await response.json();
  if (!response.ok || result.code !== "200" || !result.data?.taskId) {
    console.error("ComPDF API error:", JSON.stringify(result));
    throw new Error(result.msg || "ComPDF conversion failed to start");
  }

  const taskId = result.data.taskId as string;
  console.log("ComPDF async task started", taskId);

  let downloadUrl = getDownloadUrl(result.data);
  for (let attempt = 0; !downloadUrl && attempt < 90; attempt += 1) {
    await wait(attempt < 20 ? 2000 : 4000);

    const taskRes = await fetch(
      `https://api-server.compdf.com/server/v2/task/taskInfo?taskId=${encodeURIComponent(taskId)}&language=1`,
      { headers: { "x-api-key": apiKey, Accept: "application/json" } },
    );
    const taskResult = await taskRes.json().catch(() => null);

    if (!taskRes.ok || taskResult?.code !== "200" || !taskResult.data) {
      console.warn("ComPDF task poll error:", taskRes.status, JSON.stringify(taskResult));
      continue;
    }

    downloadUrl = getDownloadUrl(taskResult.data);
  }

  if (!downloadUrl) {
    throw new Error("Conversion is still processing. Please try a smaller PDF or use Standard mode.");
  }

  const docxRes = await fetch(downloadUrl);
  if (!docxRes.ok) throw new Error("Failed to download ComPDF result");
  return await docxRes.arrayBuffer();
}

/* ------------------------------------------------------------------ */
/*  Main handler                                                       */
/* ------------------------------------------------------------------ */
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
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
    let docxBuffer: ArrayBuffer;

    // iLovePDF's public API does not expose PDF → Word; use ComPDF first.
    try {
      console.log("Attempting ComPDF conversion…");
      docxBuffer = await convertWithComPdf(file, isAdvanced);
      console.log("ComPDF conversion succeeded");
    } catch (comPdfErr) {
      console.warn("ComPDF failed, trying Cloudmersive:", comPdfErr);
      try {
        docxBuffer = await convertWithCloudmersive(file);
        console.log("Cloudmersive conversion succeeded");
      } catch (cloudErr) {
        console.warn("Cloudmersive failed, trying iLovePDF OCR fallback:", cloudErr);
        docxBuffer = await convertWithILovePdf(file, isAdvanced);
        console.log("iLovePDF fallback succeeded");
      }
    }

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
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
