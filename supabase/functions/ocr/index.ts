import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, fileName, preserveFormatting = true, handwritingMode = false, formattedMode = false } = await req.json();

    if (!imageBase64 || typeof imageBase64 !== "string") {
      return new Response(JSON.stringify({ error: "imageBase64 is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI key not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dataUrl = imageBase64.startsWith("data:")
      ? imageBase64
      : `data:image/jpeg;base64,${imageBase64}`;

    // ── Strict but concise rules to keep responses both fast and accurate ──
    const accuracyBlock = `
STRICT OCR RULES (highest priority):
- Output ONLY characters that are visible in the image.
- If a character is partially visible, output that same character (do not guess another character).
- If a word is cut at the edge, output only the visible part; never complete the hidden part.
- Never substitute lookalikes: w/u, m/n, d/cl, rn/m, 1/l/I, 0/o, 5/s.
- Never add, remove, or correct letters, digits, punctuation, spaces, or line breaks.
- Keep original language exactly as written.
- Return only extracted text, with zero commentary.`;

    const systemPrompt = handwritingMode
      ? `You are an expert handwriting OCR engine.
${accuracyBlock}

HANDWRITING RULES:
- Trace each stroke carefully before deciding the letter.
- For cursive: "w" has three downstrokes; "u" has two.
- Preserve line breaks and paragraph breaks exactly.

Output ONLY the extracted text.`
      : formattedMode
      ? `You are an OCR engine for structured documents.
${accuracyBlock}

STRUCTURE RULES:
- Keep headings, bullets, and table layout where visible.
- Use markdown only to represent visible structure.

Output ONLY the extracted text.`
      : preserveFormatting
      ? `You are a precise OCR engine.
${accuracyBlock}

FORMATTING RULES:
- Preserve exact spacing and line breaks.

Output ONLY the extracted text.`
      : `You are a precise OCR engine.
${accuracyBlock}

Output ONLY the extracted text.`;

    const userPrompt = `Read this image at full resolution and extract every visible character exactly as written, including faint or partially visible strokes. No guessing. No corrections. Output only the extracted text.`;

    const body = {
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: userPrompt },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
      temperature: 0,
      top_p: 1,
      stream: false,
    } as any;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add credits to your workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content ?? "";

    return new Response(JSON.stringify({ text, fileName }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ocr function error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
