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
type ComPdfFileInfo = {
  downloadUrl?: string;
  failureReason?: string;
  status?: string;
};

type ComPdfTaskData = {
  taskId?: string;
  taskStatus?: string;
  taskFailNum?: number | string;
  fileInfoDTOList?: ComPdfFileInfo[];
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getComPdfApiKey = () => {
  const apiKey = Deno.env.get("COMPDF_PUBLIC_KEY");
  if (!apiKey) throw new Error("COMPDF_PUBLIC_KEY is not configured");
  return apiKey;
};

const getComPdfDownloadUrl = (data: ComPdfTaskData) => {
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

const buildComPdfForm = (file: Blob, filename: string, isAdvanced: boolean) => {
  const apiForm = new FormData();
  apiForm.append("file", file, filename);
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
      wordLayoutMode: 3,
      pageLayoutMode: "e_Box",
      formulaToImage: 1,
      isOutputDocumentPerPage: 0,
      containPageBackgroundImage: 1,
      ...(isAdvanced ? { ocrOption: "ALL" } : {}),
    }),
  );
  return apiForm;
};

async function prepareWithILovePdfOcr(file: File): Promise<{ file: Blob; filename: string }> {
  const token = await ilovepdfAuth();
  const { server, task } = await ilovepdfStart(token, "pdfocr");
  const serverName = await ilovepdfUpload(token, server, task, file, file.name);
  await ilovepdfProcess(token, server, task, "pdfocr", serverName, file.name, {
    ocr_languages: ["eng"],
  });
  const dl = await ilovepdfDownload(token, server, task);

  return {
    file: new Blob([dl.buffer], { type: "application/pdf" }),
    filename: dl.filename.replace(/\.zip$/i, ".pdf"),
  };
}

async function startComPdfTask(
  file: File,
  isAdvanced: boolean,
): Promise<{ taskId: string; downloadUrl: string | null }> {
  const apiKey = getComPdfApiKey();

  let inputFile: Blob = file;
  let inputName = file.name;

  if (isAdvanced) {
    try {
      console.log("Preparing scanned PDF with iLovePDF OCR before DOCX conversion…");
      const prepared = await prepareWithILovePdfOcr(file);
      inputFile = prepared.file;
      inputName = prepared.filename || file.name;
      console.log("iLovePDF OCR preparation succeeded");
    } catch (ocrErr) {
      console.warn("iLovePDF OCR preparation failed, continuing with direct ComPDF OCR:", ocrErr);
    }
  }

  const response = await fetch(
    "https://api-server.compdf.com/server/v2/processAsync/pdf/docx",
    {
      method: "POST",
      headers: { "x-api-key": apiKey, Accept: "application/json" },
      body: buildComPdfForm(inputFile, inputName, isAdvanced),
    },
  );

  const result = await response.json().catch(() => null);
  if (!response.ok || result?.code !== "200" || !result.data?.taskId) {
    console.error("ComPDF API error:", JSON.stringify(result));
    throw new Error(result?.msg || "ComPDF conversion failed to start");
  }

  const data = result.data as ComPdfTaskData;
  return {
    taskId: data.taskId as string,
    downloadUrl: getComPdfDownloadUrl(data),
  };
}

async function getComPdfTaskData(taskId: string): Promise<ComPdfTaskData> {
  const apiKey = getComPdfApiKey();
  const taskRes = await fetch(
    `https://api-server.compdf.com/server/v2/task/taskInfo?taskId=${encodeURIComponent(taskId)}&language=1`,
    { headers: { "x-api-key": apiKey, Accept: "application/json" } },
  );
  const taskResult = await taskRes.json().catch(() => null);

  if (!taskRes.ok || taskResult?.code !== "200" || !taskResult.data) {
    console.warn("ComPDF task poll error:", taskRes.status, JSON.stringify(taskResult));
    throw new Error(taskResult?.msg || "Could not check conversion status");
  }

  return taskResult.data as ComPdfTaskData;
}

async function downloadComPdfDocx(downloadUrl: string): Promise<ArrayBuffer> {
  const docxRes = await fetch(downloadUrl);
  if (!docxRes.ok) throw new Error("Failed to download ComPDF result");
  return await docxRes.arrayBuffer();
}

async function convertWithComPdf(
  file: File,
  isAdvanced: boolean,
): Promise<ArrayBuffer> {
  const { taskId, downloadUrl: immediateDownloadUrl } = await startComPdfTask(file, isAdvanced);
  console.log("ComPDF async task started", taskId);

  let downloadUrl = immediateDownloadUrl;
  for (let attempt = 0; !downloadUrl && attempt < 35; attempt += 1) {
    await wait(attempt < 20 ? 2000 : 4000);
    downloadUrl = getComPdfDownloadUrl(await getComPdfTaskData(taskId));
  }

  if (!downloadUrl) {
    throw new Error("Conversion is still processing. Please try a smaller PDF or use Standard mode.");
  }

  return await downloadComPdfDocx(downloadUrl);
}

/* ------------------------------------------------------------------ */
/*  Main handler                                                       */
/* ------------------------------------------------------------------ */
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method === "GET") {
      const url = new URL(req.url);
      const taskId = url.searchParams.get("taskId") || "";

      if (!taskId) {
        return new Response(JSON.stringify({ error: "No taskId provided" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const taskData = await getComPdfTaskData(taskId);
      const downloadUrl = getComPdfDownloadUrl(taskData);

      if (!downloadUrl) {
        return new Response(
          JSON.stringify({ status: taskData.taskStatus || "processing", taskId }),
          {
            status: 202,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      const docxBuffer = await downloadComPdfDocx(downloadUrl);
      return new Response(docxBuffer, {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        },
      });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const mode = formData.get("mode")?.toString() || "standard";
    const asyncMode = formData.get("async")?.toString() === "1";

    if (!(file instanceof File)) {
      return new Response(JSON.stringify({ error: "No file provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isAdvanced = mode === "advanced";
    let docxBuffer: ArrayBuffer;

    if (asyncMode) {
      const { taskId, downloadUrl } = await startComPdfTask(file, isAdvanced);
      if (!downloadUrl) {
        return new Response(JSON.stringify({ taskId, status: "processing" }), {
          status: 202,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      docxBuffer = await downloadComPdfDocx(downloadUrl);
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
    }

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
