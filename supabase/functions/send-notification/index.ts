import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { channel, to, name, message, subject, html } = await req.json();
    if (!channel || !to || !message) {
      throw new Error("channel, to, dan message wajib diisi");
    }

    if (channel === "email") {
      const key = Deno.env.get("RESEND_API_KEY");
      const from = Deno.env.get("NOTIFICATION_FROM_EMAIL") ?? "Running Velocity <onboarding@resend.dev>";
      if (!key) throw new Error("RESEND_API_KEY belum diatur");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: subject ?? "Pemberitahuan Running Velocity",
          ...(html ? { html } : { text: message }),
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
    } else if (channel === "wa") {
      const token = Deno.env.get("WA_BUSINESS_TOKEN");
      const phoneId = Deno.env.get("WA_PHONE_NUMBER_ID");
      if (!token || !phoneId) {
        throw new Error("WA_BUSINESS_TOKEN / WA_PHONE_NUMBER_ID belum diatur");
      }
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${phoneId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: String(to).replace(/^0/, "62").replace(/[^0-9]/g, ""),
            type: "text",
            text: { body: message },
          }),
        },
      );
      if (!res.ok) throw new Error(`WhatsApp ${res.status}: ${await res.text()}`);
    } else {
      throw new Error("Channel tidak dikenali");
    }

    return new Response(
      JSON.stringify({ ok: true, channel, to: name ?? to }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ ok: false, error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
