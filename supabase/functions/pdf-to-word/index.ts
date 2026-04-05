import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const sanitizeFilename = (name: string) =>
  name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\/]/g, "_");

/* ------------------------------------------------------------------ */
/*  Cloudmersive — high-fidelity PDF → DOCX (primary)                 */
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
/*  ComPDF — fallback converter                                        */
/* ------------------------------------------------------------------ */
async function convertWithComPdf(
  file: File,
  isAdvanced: boolean,
): Promise<ArrayBuffer> {
  const apiKey = Deno.env.get("COMPDF_PUBLIC_KEY");
  if (!apiKey) throw new Error("COMPDF_PUBLIC_KEY is not configured");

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
    "https://api-server.compdf.com/server/v2/process/pdf/docx",
    {
      method: "POST",
      headers: { "x-api-key": apiKey, Accept: "*/*" },
      body: apiForm,
    },
  );

  const result = await response.json();

  if (!response.ok || result.code !== "200" || !result.data) {
    console.error("ComPDF API error:", JSON.stringify(result));
    throw new Error(result.msg || "ComPDF conversion failed");
  }

  const fileInfo =
    result.data.fileInfoDTOList?.find(
      (item: { downloadUrl?: string }) => item.downloadUrl,
    ) ?? result.data.fileInfoDTOList?.[0];

  if (!fileInfo?.downloadUrl) {
    throw new Error(fileInfo?.failureReason || "No download URL from ComPDF");
  }

  const docxRes = await fetch(fileInfo.downloadUrl);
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

    // Try Cloudmersive first (higher fidelity for font/layout preservation)
    try {
      console.log("Attempting Cloudmersive conversion…");
      docxBuffer = await convertWithCloudmersive(file);
      console.log("Cloudmersive conversion succeeded");
    } catch (cloudErr) {
      console.warn("Cloudmersive failed, falling back to ComPDF:", cloudErr);
      docxBuffer = await convertWithComPdf(file, isAdvanced);
      console.log("ComPDF fallback succeeded");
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
