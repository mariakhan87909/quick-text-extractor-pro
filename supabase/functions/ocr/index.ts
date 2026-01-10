import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, fileName, preserveFormatting = true } = await req.json();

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

    // Ensure the image has a data URL prefix
    const dataUrl = imageBase64.startsWith("data:")
      ? imageBase64
      : `data:image/jpeg;base64,${imageBase64}`;

    const systemPrompt = preserveFormatting 
      ? `You are a precise multilingual OCR engine specialized in extracting text from images.

CRITICAL RULES:
1. Extract ONLY the exact text visible in the image - nothing more, nothing less
2. Preserve the EXACT original formatting, line breaks, and spacing as shown in the image
3. Do NOT add any explanations, labels, quotes, or commentary
4. Do NOT add extra line breaks or spaces that don't exist in the original
5. Do NOT translate or transliterate - keep text in its original script/language

LANGUAGE SUPPORT:
- Arabic script (Arabic, Urdu, Persian, Pashto): Preserve right-to-left text direction and diacritical marks
- Devanagari script (Hindi, Sanskrit, Marathi, Nepali): Preserve conjunct characters and matras
- Other scripts: Chinese, Japanese, Korean, Thai, Bengali, Tamil, etc. - preserve exactly as shown

FORMATTING:
- Maintain exact word spacing as in the original
- Keep line breaks only where they appear in the image
- Preserve bullet points, numbering if present
- Keep paragraph structure intact

Fix only obvious OCR artifacts like 'www@' -> 'www.' in URLs.`
      : `You are a precise OCR engine. Extract text from images.

RULES:
1. Extract all readable text from the image
2. Clean up the text into readable paragraphs
3. Remove unnecessary line breaks - join text into flowing paragraphs where appropriate
4. Do NOT add any explanations, labels, quotes, or commentary
5. Do NOT translate - keep text in its original language

Fix obvious OCR artifacts like 'www@' -> 'www.' in URLs.`;

    const userPrompt = preserveFormatting
      ? "Extract ALL text from this image exactly as it appears. Preserve the original script, language, formatting, and spacing. Return only the extracted text with no additional commentary."
      : "Extract all text from this image. Clean it up into readable paragraphs. Return only the extracted text with no additional commentary.";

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
