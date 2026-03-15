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

    // ── Concise strict rules for speed + character-level precision ──
    const accuracyBlock = `
STRICT OCR RULES (highest priority):
- Output only visible characters.
- For partial letters/digits, output the same character if stroke shape is visible.
- Never complete hidden parts of a cut word.
- Never substitute similar characters (w/u, m/n, rn/m, d/cl, 1/l/I, 0/o, 5/s).
- Re-check the LAST character of each word before final output.
- Do not add/remove/correct any character, space, or line break.
- Return only extracted text.`;

    const systemPrompt = handwritingMode
      ? `You are a high-precision handwriting OCR engine.
${accuracyBlock}

HANDWRITING RULES:
- Decide each letter from pen-stroke count/shape.
- Cursive "w" usually has 3 valleys/downstrokes; "u" usually has 2.
- Preserve original line breaks and paragraph breaks exactly.

Output ONLY extracted text.`
      : formattedMode
      ? `You are an OCR engine for structured documents.
${accuracyBlock}

STRUCTURE RULES:
- Preserve visible headings, bullets, and table structure.

Output ONLY extracted text.`
      : preserveFormatting
      ? `You are a precise OCR engine.
${accuracyBlock}

FORMATTING RULES:
- Preserve exact spacing and line breaks.

Output ONLY extracted text.`
      : `You are a precise OCR engine.
${accuracyBlock}

Output ONLY extracted text.`;

    const userPrompt = `Extract text exactly from this image. Focus on confusing handwritten endings (especially w vs u). Do a final verification pass on each word ending. Output only the extracted text.`;

    const body = {
      model: "google/gemini-2.5-flash",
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
      max_tokens: 1800,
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
