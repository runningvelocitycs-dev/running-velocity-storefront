import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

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
      const { article, origin } = await req.json();
      if (!article) throw new Error("article wajib diisi");

      const key =
        req.headers.get("apikey") ??
        Deno.env.get("SUPABASE_ANON_KEY") ??
        Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
      if (!key) throw new Error("Kunci Supabase tidak tersedia");
      const client = createClient(Deno.env.get("SUPABASE_URL")!, key);

      // RPC security definer hanya mengembalikan data saat kuota >= 12 dan belum dikabari.
      const { data: rows, error } = await client.rpc("preorder_notify_list", {
        p_article: article,
      });
      if (error) throw error;
      if (!rows?.length) {
        return Response.json(
          { ok: true, sent: 0, reason: "kuota belum penuh atau semua sudah dikabari" },
          { headers: cors },
        );
      }

      const resendKey = Deno.env.get("RESEND_API_KEY");
      if (!resendKey) throw new Error("RESEND_API_KEY belum diatur");
      const from =
        Deno.env.get("NOTIFICATION_FROM_EMAIL") ??
        "Running Velocity <onboarding@resend.dev>";

      let sent = 0;
      for (const row of rows as Array<{
        code: string;
        product: string;
        size: string;
        qty: number;
        price: number;
        email: string;
      }>) {
        const link =
          String(origin ?? "") +
          "/preorders/detail?code=" +
          encodeURIComponent(row.code);
        const amount = Number(row.price ?? 0) * Number(row.qty ?? 1);
        const message =
          "Halo! Pre-order " +
          row.code +
          " (" +
          row.product +
          " " +
          row.size +
          ") sudah mencapai kuota 12 pembeli. Sekarang wajib bayar penuh " +
          amount +
          " via QRIS Bank Blu 009327280009 dalam 15 menit. Cek detail dan kirim bukti di: " +
          link +
          "\n\nTerima kasih, Running Velocity.";
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + resendKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [row.email],
            subject: "Pre-order " + row.code + " penuh — wajib bayar",
            text: message,
          }),
        });
        if (res.ok) {
          sent++;
          await client.rpc("preorder_mark_notified", { p_code: row.code });
        }
      }
      return Response.json({ ok: true, sent }, { headers: cors });
    } catch (error) {
      const msg =
        error && typeof error === "object" && "message" in error
          ? String((error as { message: unknown }).message)
          : String(error);
      return Response.json(
        { ok: false, error: msg },
        { status: 400, headers: cors },
      );
    }
  },
};
