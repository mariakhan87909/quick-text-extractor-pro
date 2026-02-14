import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  // Get IP from headers
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() 
    || req.headers.get("cf-connecting-ip") 
    || "unknown";

  // Hash the IP for privacy
  const encoder = new TextEncoder();
  const data = encoder.encode(ip + "_ocr_rating_salt");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const ipHash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

  if (req.method === "POST") {
    const { rating } = await req.json();
    
    if (!rating || rating < 1 || rating > 5) {
      return new Response(JSON.stringify({ error: "Invalid rating" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if already rated
    const { data: existing } = await supabase
      .from("ratings")
      .select("id")
      .eq("browser_id", ipHash)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ error: "already_rated" }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error } = await supabase
      .from("ratings")
      .insert({ rating, browser_id: ipHash });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (req.method === "GET") {
    // Check if this IP has rated
    const { data: existing } = await supabase
      .from("ratings")
      .select("rating")
      .eq("browser_id", ipHash)
      .maybeSingle();

    // Get aggregate stats
    const { data: all } = await supabase.from("ratings").select("rating");
    
    let totalRatings = 0;
    let averageRating = 0;
    if (all && all.length > 0) {
      totalRatings = all.length;
      averageRating = Math.round((all.reduce((s, r) => s + r.rating, 0) / totalRatings) * 10) / 10;
    }

    return new Response(JSON.stringify({
      hasRated: !!existing,
      userRating: existing?.rating || 0,
      totalRatings,
      averageRating,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ error: "Method not allowed" }), {
    status: 405,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
