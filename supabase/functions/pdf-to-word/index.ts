import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type ComPdfFileInfo = {
  downloadUrl?: string;
  downFileName?: string;
  failureReason?: string;
  status?: string;
};

type ComPdfResponse = {
  code?: string;
  msg?: string;
  data?: {
    taskStatus?: string;
    fileInfoDTOList?: ComPdfFileInfo[];
  };
};

const sanitizeFilename = (name: string) =>
  name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\/]/g, "_");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("COMPDF_PUBLIC_KEY");
    if (!apiKey) {
      throw new Error("COMPDF_PUBLIC_KEY is not configured");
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
        wordLayoutMode: 1,
        pageLayoutMode: "e_Box",
        formulaToImage: 1,
        isOutputDocumentPerPage: 0,
        containPageBackgroundImage: 1,
        ...(isAdvanced ? { ocrOption: "ALL" } : {}),
      }),
    );

    const response = await fetch("https://api-server.compdf.com/server/v2/process/pdf/docx", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        Accept: "*/*",
      },
      body: apiForm,
    });

    const result: ComPdfResponse = await response.json();

    if (!response.ok || result.code !== "200" || !result.data) {
      console.error("ComPDF API error:", JSON.stringify(result));
      return new Response(
        JSON.stringify({ error: "Conversion failed", details: result.msg || "Unknown error" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const fileInfo = result.data.fileInfoDTOList?.find((item) => item.downloadUrl) ?? result.data.fileInfoDTOList?.[0];

    if (!fileInfo?.downloadUrl) {
      console.error("ComPDF missing download URL:", JSON.stringify(result));
      return new Response(
        JSON.stringify({
          error: fileInfo?.failureReason || result.data.taskStatus || result.msg || "No download URL in response",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const docxResponse = await fetch(fileInfo.downloadUrl);
    if (!docxResponse.ok) {
      return new Response(JSON.stringify({ error: "Failed to download converted file" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const docxBuffer = await docxResponse.arrayBuffer();
    const safeName = sanitizeFilename(fileInfo.downFileName || "converted.docx");

    return new Response(docxBuffer, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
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
