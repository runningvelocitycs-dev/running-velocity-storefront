import { supabase } from "./supabase";

/** Kirim email melalui Edge Function send-notification (Resend). */
export async function sendEmail(input: {
  to: string;
  name?: string;
  subject: string;
  message: string;
  html?: string;
}): Promise<string | null> {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.functions.invoke("send-notification", {
    body: {
      channel: "email",
      to: input.to,
      name: input.name ?? "",
      subject: input.subject,
      message: input.message,
      ...(input.html ? { html: input.html } : {}),
    },
  });
  return error?.message ?? null;
}

/** Email admin yang menerima notifikasi bukti pembayaran baru. */
export const ADMIN_NOTIFICATION_EMAIL = "runningvelocity.cs@gmail.com";
