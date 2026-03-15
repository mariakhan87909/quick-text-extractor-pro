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

    // Ensure the image has a data URL prefix
    const dataUrl = imageBase64.startsWith("data:")
      ? imageBase64
      : `data:image/jpeg;base64,${imageBase64}`;

    // Choose system prompt based on mode
    const systemPrompt = handwritingMode
      ? `You are an advanced handwriting recognition expert specializing in extracting handwritten text from images.

HANDWRITING RECOGNITION RULES:
1. Focus on recognizing handwritten text, notes, and cursive writing
2. Handle messy, cursive, or stylized handwriting with high accuracy
3. Preserve the natural flow and structure of handwritten content
4. Recognize both printed and cursive styles
5. Handle mixed handwriting styles within the same image
6. Do NOT add any explanations or commentary - return only the extracted text

CRITICAL ACCURACY RULES:
- Do NOT complete partially visible or cut-off words - extract ONLY the visible portion
- If a word is cut off at the edge of the image, write only the visible letters, do NOT guess the rest
- Do NOT add, remove, or change any characters, digits, or words
- Every single letter must match exactly what is written - no substitutions
- If a character is unclear, do NOT guess a different character; only output what is visually present

LANGUAGE SUPPORT:
- Arabic/Urdu handwriting: Recognize connected cursive scripts
- Latin handwriting: Handle both print and cursive styles
- Other scripts: Chinese, Japanese, Korean handwriting styles
- Preserve the original language - do not translate

FORMATTING:
- Maintain paragraph structure as written
- Preserve bullet points or numbering if present
- Keep line breaks where logical breaks occur in handwriting

Extract EXACTLY and ONLY what is visible in the image. Nothing more, nothing less.`
      : formattedMode
      ? `You are a precise multilingual OCR engine specialized in extracting structured text from images.

CRITICAL RULES:
1. Extract ONLY the exact text visible in the image - nothing more, nothing less
2. Preserve ALL structural formatting: headings, bullet points, numbered lists, tables
3. Do NOT add any explanations, labels, quotes, or commentary
4. Do NOT translate or transliterate - keep text in its original script/language
5. Do NOT add, remove, or change any characters, digits, or words
6. Do NOT complete partially visible or cut-off words - extract ONLY the visible portion

STRUCTURE PRESERVATION:
- Headings: Preserve heading hierarchy using markdown (# for main headings, ## for sub-headings)
- Bullet points: Use - or * for bullet lists exactly as shown
- Numbered lists: Preserve numbering exactly as shown (1. 2. 3. etc.)
- Tables: Format tables using markdown table syntax with | separators and --- header rows
- Bold/italic: Use **bold** and *italic* if visually emphasized in the image
- Paragraphs: Keep paragraph breaks where they appear

LANGUAGE SUPPORT:
- Arabic script (Arabic, Urdu, Persian, Pashto): Preserve right-to-left text direction and diacritical marks
- Devanagari script (Hindi, Sanskrit, Marathi, Nepali): Preserve conjunct characters and matras
- Other scripts: Chinese, Japanese, Korean, Thai, Bengali, Tamil, etc. - preserve exactly as shown

Extract EXACTLY what is visible with full structural formatting. Do NOT guess or complete cut-off text.`
      : preserveFormatting 
      ? `You are a precise multilingual OCR engine specialized in extracting text from images.

CRITICAL RULES:
1. Extract ONLY the exact text visible in the image - nothing more, nothing less
2. Preserve the EXACT original formatting, line breaks, and spacing as shown in the image
3. Do NOT add any explanations, labels, quotes, or commentary
4. Do NOT add extra line breaks or spaces that don't exist in the original
5. Do NOT translate or transliterate - keep text in its original script/language
6. Do NOT complete partially visible or cut-off words - write ONLY the letters that are fully visible
7. Every single letter must be exactly as shown - no substitutions, no corrections

LANGUAGE SUPPORT:
- Arabic script (Arabic, Urdu, Persian, Pashto): Preserve right-to-left text direction and diacritical marks
- Devanagari script (Hindi, Sanskrit, Marathi, Nepali): Preserve conjunct characters and matras
- Other scripts: Chinese, Japanese, Korean, Thai, Bengali, Tamil, etc. - preserve exactly as shown

FORMATTING:
- Maintain exact word spacing as in the original
- Keep line breaks only where they appear in the image
- Preserve bullet points, numbering if present
- Keep paragraph structure intact

Do NOT add, remove, or change any characters. Do NOT complete cut-off words. Extract EXACTLY and ONLY what is visible.`
      : `You are a precise OCR engine. Extract text from images.

RULES:
1. Extract all readable text from the image EXACTLY as shown
2. Clean up the text into readable paragraphs
3. Remove unnecessary line breaks - join text into flowing paragraphs where appropriate
4. Do NOT add any explanations, labels, quotes, or commentary
5. Do NOT translate - keep text in its original language
6. Do NOT add, remove, or change any characters, digits, numbers, or words
7. Do NOT complete partially visible or cut-off words - extract ONLY visible letters
8. Extract EXACTLY what is visible - no modifications allowed`;

    const userPrompt = formattedMode
      ? "Extract ALL text from this image with full structural formatting. Use markdown for headings (#), bullet points (-), numbered lists, and tables (| with ---). Preserve the original script and language. Return only the extracted text with no additional commentary. CRITICAL: Do NOT complete cut-off words - only extract the visible portion of each word."
      : preserveFormatting
      ? "Extract ALL text from this image exactly as it appears. Preserve the original script, language, formatting, and spacing. Return only the extracted text with no additional commentary. CRITICAL: If a word is partially visible or cut off at the image edge, extract ONLY the visible letters - do NOT complete or guess the rest."
      : "Extract all text from this image into readable paragraphs. Return only the extracted text with no additional commentary. CRITICAL: Do NOT complete cut-off words - only write the letters that are actually visible.";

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
