import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const COMPDF_PUBLIC_KEY = Deno.env.get('COMPDF_PUBLIC_KEY');
    if (!COMPDF_PUBLIC_KEY) {
      throw new Error('COMPDF_PUBLIC_KEY is not configured');
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return new Response(JSON.stringify({ error: 'No file provided' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Build multipart form for ComPDF API
    const apiForm = new FormData();
    apiForm.append('file', file, file.name);
    apiForm.append('password', '');
    apiForm.append('language', '1');
    apiForm.append('parameter', JSON.stringify({
      enableAiLayout: 1,
      isContainImg: 1,
      isContainAnnot: 1,
      enableOcr: 0,
      ocrRecognitionLang: "AUTO",
      pageLayoutMode: "e_RetainPageLayout",
      formulaToImage: 1,
      isOutputDocumentPerPage: 0,
      containPageBackgroundImage: 1,
    }));

    // Call ComPDF API
    const response = await fetch('https://api-server.compdf.com/server/v2/process/pdf/docx', {
      method: 'POST',
      headers: {
        'x-api-key': COMPDF_PUBLIC_KEY,
      },
      body: apiForm,
    });

    const result = await response.json();

    if (result.code !== '200' || !result.data) {
      console.error('ComPDF API error:', JSON.stringify(result));
      return new Response(JSON.stringify({ error: 'Conversion failed', details: result.msg || 'Unknown error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get download URL from response
    const fileInfo = result.data.fileInfoDTOList?.[0];
    if (!fileInfo?.downloadUrl) {
      return new Response(JSON.stringify({ error: 'No download URL in response' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Download the converted file
    const docxResponse = await fetch(fileInfo.downloadUrl);
    if (!docxResponse.ok) {
      return new Response(JSON.stringify({ error: 'Failed to download converted file' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const docxBuffer = await docxResponse.arrayBuffer();

    const safeName = (fileInfo.downFileName || 'converted.docx').replace(/[^\x20-\x7E]/g, '_');

    return new Response(docxBuffer, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${safeName}"`,
      },
    });
  } catch (error: unknown) {
    console.error('PDF to Word error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
