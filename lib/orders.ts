import { supabase } from "./supabase";
import { ADMIN_NOTIFICATION_EMAIL, sendEmail } from "./notifications";

export type PublicOrder = {
  code: string;
  customer_name: string | null;
  customer_email: string | null;
  phone: string | null;
  address: {
    country?: string;
    city?: string;
    postalCode?: string;
    full?: string;
  } | null;
  items: Array<{
    name: string;
    size: string;
    qty: number;
    price: number;
  }> | null;
  subtotal: number;
  shipping: number;
  discount: number;
  shipping_discount: number;
  total: number;
  payment_method: string;
  status: string;
  payment_status: string;
  shipping_courier: string | null;
  shipping_service: string | null;
  shipping_insurance: boolean | null;
  tracking_code: string | null;
  member_number: number | null;
  created_at: string;
};

export const PAYMENT_WINDOW_MS = 15 * 60 * 1000;

/** Tandai pesanan belum bayar yang sudah lewat 15 menit sebagai kedaluwarsa. */
export async function expireUnpaidOrders(): Promise<number> {
  if (!supabase) return 0;
  const { error } = await supabase.rpc("expire_unpaid_orders");
  return error ? 0 : 1;
}

export async function fetchOrderByCode(code: string): Promise<PublicOrder | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("orders_public")
    .select("*")
    .eq("code", code)
    .maybeSingle();
  if (error || !data) return null;
  return data as PublicOrder;
}

/** Upload foto bukti QRIS ke bucket payment-proofs. */
export async function uploadPaymentProof(
  file: File,
): Promise<{ url: string | null; error: string | null }> {
  if (!supabase) return { url: null, error: "Supabase belum terhubung" };
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) {
    return { url: null, error: "Masuk sebagai member dulu untuk mengirim bukti." };
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${session.user.id}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from("payment-proofs")
    .upload(path, file, { contentType: file.type });
  if (error) return { url: null, error: error.message };
  const url = supabase.storage.from("payment-proofs").getPublicUrl(path).data
    .publicUrl;
  return { url, error: null };
}

export async function submitPaymentConfirmation(input: {
  order_code: string;
  payer_name: string;
  amount: number;
  note: string;
  proof_url?: string | null;
}) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.from("payment_confirmations").insert(input);
  if (error) return error.message;

  // Beri tahu admin ada bukti pembayaran baru (jangan menggagalkan konfirmasi pembeli).
  const origin =
    typeof window !== "undefined" ? window.location.origin : "";
  void sendEmail({
    to: ADMIN_NOTIFICATION_EMAIL,
    name: "Admin Running Velocity",
    subject: `Bukti pembayaran baru — ${input.order_code}`,
    message:
      `Ada konfirmasi pembayaran baru.\n\n` +
      `ID pesanan: ${input.order_code}\n` +
      `Nama pembayar: ${input.payer_name || "-"}\n` +
      `Jumlah: ${input.amount}\n` +
      `Catatan: ${input.note || "-"}\n` +
      `Bukti: ${input.proof_url || "tidak ada"}\n\n` +
      `Cek dan setujui di: ${origin}/admin`,
  });
  return null;
}
