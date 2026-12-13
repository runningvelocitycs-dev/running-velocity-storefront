import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export default {
  async fetch(req: Request) {
    if (req.method === "OPTIONS") {
      return new Response("ok", { headers: cors });
    }
    try {
      // channel tetap diterima agar pemanggilan lama tidak error, tapi hanya email yang diproses.
      const { to, name, message, subject, html } = await req.json();
      if (!to || !message) {
        throw new Error("to dan message wajib diisi");
      }

      const key = Deno.env.get("RESEND_API_KEY");
      const from =
        Deno.env.get("NOTIFICATION_FROM_EMAIL") ??
        "Running Velocity <onboarding@resend.dev>";
      if (!key) throw new Error("RESEND_API_KEY belum diatur");

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: subject ?? "Pemberitahuan Running Velocity",
          ...(html ? { html } : { text: message }),
        }),
      });
      if (!res.ok) {
        throw new Error("Resend " + res.status + ": " + (await res.text()));
      }

      return new Response(
        JSON.stringify({ ok: true, channel: "email", to: name ?? to }),
        {
          headers: { ...cors, "Content-Type": "application/json" },
        },
      );
    } catch (error) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        }),
        {
          status: 400,
          headers: { ...cors, "Content-Type": "application/json" },
        },
      );
    }
  },
};
