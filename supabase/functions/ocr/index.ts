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

    // ── Shared accuracy block used in every prompt ──
    const accuracyBlock = `
ABSOLUTE ACCURACY RULES (highest priority):
- Look at EVERY pixel of text in the image. Even if only a small curve, stroke, or partial letter is visible, identify and output that exact character.
- A partially visible letter is still a letter — output the character whose stroke is visible, even if only 20-30% of it shows. For example if a "w" shows its first downstroke, output "w", not "u".
- NEVER substitute one letter for another. "w" is NOT "u". "d" is NOT "cl". "m" is NOT "rn". Output exactly the character whose ink strokes you see.
- NEVER complete, extend, or finish a word beyond what is literally visible. If the image cuts off mid-stroke, stop right there.
- NEVER skip any visible character, digit, or punctuation mark — no matter how faint or small.
- NEVER add characters that are not visible in the image.
- Preserve every space, line break, and paragraph break exactly as shown.
- Do NOT add any commentary, labels, explanations, or quotation marks around the output.`;

    const systemPrompt = handwritingMode
      ? `You are an elite handwriting recognition system with pixel-perfect accuracy.
${accuracyBlock}

HANDWRITING-SPECIFIC RULES:
- Carefully trace each cursive stroke to determine the exact letter — pay special attention to letters that look similar in cursive: w/u, n/m, d/cl, rn/m, a/o, e/c.
- For cursive "w": it has THREE downstrokes/valleys. Cursive "u" has only TWO. Count the strokes carefully.
- Preserve the original language — do not translate.
- Maintain paragraph structure, bullet points, and line breaks as written.

Output ONLY the extracted text.`
      : formattedMode
      ? `You are a pixel-perfect OCR engine for structured documents.
${accuracyBlock}

STRUCTURE RULES:
- Use markdown: # for headings, - for bullets, | for tables.
- Preserve bold (**), italic (*), numbered lists exactly as shown.
- Keep paragraph breaks where they appear.

Output ONLY the extracted text with markdown formatting.`
      : preserveFormatting
      ? `You are a pixel-perfect OCR engine.
${accuracyBlock}

FORMATTING RULES:
- Maintain exact word spacing, line breaks, and paragraph structure as shown in the image.
- Do not merge or split lines differently from the original.

Output ONLY the extracted text.`
      : `You are a pixel-perfect OCR engine.
${accuracyBlock}

Join text into readable paragraphs where appropriate, but never alter any character.

Output ONLY the extracted text.`;

    const userPrompt = `Carefully examine this image at full resolution. Extract every single character, digit, and punctuation mark that is visible — even partially visible ones at the edges. Pay extreme attention to letter shapes: count the strokes of each letter to distinguish w from u, m from n, d from cl, etc. Output ONLY the raw extracted text with zero commentary.`;

    const body = {
      model: "google/gemini-2.5-pro",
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
