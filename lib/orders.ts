import { supabase } from "./supabase";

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
  member_number: number | null;
  created_at: string;
};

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

export async function submitPaymentConfirmation(input: {
  order_code: string;
  payer_name: string;
  amount: number;
  note: string;
}) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.from("payment_confirmations").insert(input);
  return error?.message ?? null;
}
