import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "../_shared/cors.ts";

const N8N_WEBHOOK_URL = Deno.env.get("N8N_WEBHOOK_URL");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  try {
    const { prompt } = await req.json();
    if (!N8N_WEBHOOK_URL) {
      throw new Error("A variável N8N_WEBHOOK_URL não foi encontrada nos segredos do Supabase.");
    }
    const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: prompt }),
    });
    if (!n8nResponse.ok) {
      throw new Error(`O webhook do n8n respondeu com um erro: ${n8nResponse.statusText}`);
    }
    const n8nData = await n8nResponse.json();
    return new Response(JSON.stringify(n8nData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
