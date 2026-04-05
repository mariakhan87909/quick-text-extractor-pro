import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function getAccessToken(): Promise<string> {
  const publicKey = Deno.env.get('COMPDF_PUBLIC_KEY');
  const secretKey = Deno.env.get('COMPDF_SECRET_KEY');
  if (!publicKey || !secretKey) {
    throw new Error('ComPDF API keys are not configured');
  }

  const form = new FormData();
  form.append('publicKey', publicKey);
  form.append('secretKey', secretKey);

  const res = await fetch('https://api-server.compdf.com/server/v1/oauth/token', {
    method: 'POST',
    body: form,
  });
  const data = await res.json();
  console.log('Auth response:', JSON.stringify(data));
  if (!data.data?.accessToken) {
    throw new Error('Failed to get access token');
  }
  return data.data.accessToken;
}

async function createTask(token: string): Promise<string> {
  const res = await fetch('https://api-server.compdf.com/server/v1/task/pdf/docx', {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  console.log('Create task response:', JSON.stringify(data));
  if (!data.data?.taskId) {
    throw new Error('Failed to create task: ' + (data.msg || 'Unknown error'));
  }
  return data.data.taskId;
}

async function uploadFile(token: string, taskId: string, file: File): Promise<void> {
  const form = new FormData();
  form.append('file', file, file.name);
  form.append('taskId', taskId);
  form.append('password', '');
  form.append('parameter', JSON.stringify({
    isContainAnnot: 1,
    isContainImg: 1,
    wordLayoutMode: 1,
  }));

  const res = await fetch('https://api-server.compdf.com/server/v1/file/upload', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: form,
  });
  const data = await res.json();
  console.log('Upload response:', JSON.stringify(data));
  if (data.code !== '200') {
    throw new Error('Upload failed: ' + (data.msg || 'Unknown error'));
  }
}

async function executeTask(token: string, taskId: string): Promise<void> {
  const res = await fetch(`https://api-server.compdf.com/server/v1/execute/start?taskId=${taskId}`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  console.log('Execute response:', JSON.stringify(data));
  if (data.code !== '200') {
    throw new Error('Execute failed: ' + (data.msg || 'Unknown error'));
  }
}

async function pollTaskInfo(token: string, taskId: string): Promise<any> {
  const maxAttempts = 30;
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(r => setTimeout(r, 2000));
    const res = await fetch(`https://api-server.compdf.com/server/v1/task/taskInfo?taskId=${taskId}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await res.json();
    console.log(`Poll attempt ${i + 1}:`, JSON.stringify(data));
    
    if (data.data?.taskStatus === 'TaskFinish') {
      return data.data;
    }
    if (data.data?.taskStatus === 'TaskFail') {
      throw new Error('Conversion failed on server');
    }
  }
  throw new Error('Conversion timed out');
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return new Response(JSON.stringify({ error: 'No file provided' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Step 1: Auth
    const token = await getAccessToken();

    // Step 2: Create task
    const taskId = await createTask(token);

    // Step 3: Upload file
    await uploadFile(token, taskId, file);

    // Step 4: Execute task
    await executeTask(token, taskId);

    // Step 5: Poll for result
    const taskInfo = await pollTaskInfo(token, taskId);

    const fileInfo = taskInfo.fileInfoDTOList?.[0];
    if (!fileInfo?.downloadUrl) {
      return new Response(JSON.stringify({ error: 'No download URL in response' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Step 6: Download converted file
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
