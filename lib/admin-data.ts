import { supabase } from "./supabase";

export type OrderRow = {
  id: string;
  code: string;
  customer_name: string | null;
  customer_email: string | null;
  member_number: number | null;
  shipping_discount: number | null;
  phone: string | null;
  address: Record<string, string> | null;
  items: unknown[] | null;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  payment_method: string;
  status: string;
  created_at: string;
};

export type MemberRow = {
  id: string;
  user_id: string;
  member_number: number;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
};

export async function fetchMembers(): Promise<Result<MemberRow>> {
  if (!supabase) return { data: [], error: "Supabase belum terhubung" };
  const { data, error } = await supabase
    .from("members")
    .select("*")
    .order("member_number", { ascending: true });
  return {
    data: (data as MemberRow[]) ?? [],
    error: error?.message ?? null,
  };
}

export type PreorderRow = {
  id: string;
  code: string;
  product: string;
  slug: string | null;
  article: string | null;
  size: string;
  qty: number;
  contact: string;
  status: string;
  created_at: string;
};

type Result<T> = { data: T[]; error: string | null };

export async function fetchOrders(): Promise<Result<OrderRow>> {
  if (!supabase) return { data: [], error: "Supabase belum terhubung" };
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  return {
    data: (data as OrderRow[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function updateOrderStatus(id: string, status: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id);
  return error?.message ?? null;
}

export async function fetchPreorders(): Promise<Result<PreorderRow>> {
  if (!supabase) return { data: [], error: "Supabase belum terhubung" };
  const { data, error } = await supabase
    .from("preorders")
    .select("*")
    .order("created_at", { ascending: false });
  return {
    data: (data as PreorderRow[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function updatePreorderStatus(id: string, status: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("preorders")
    .update({ status })
    .eq("id", id);
  return error?.message ?? null;
}

export async function updateProductStock(
  id: string,
  stock: Record<string, number>,
) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("products")
    .update({ stock })
    .eq("id", id);
  return error?.message ?? null;
}

export async function upsertProduct(row: Record<string, unknown>) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.from("products").upsert(row, {
    onConflict: "id",
  });
  return error?.message ?? null;
}

export type PaymentConfirmationRow = {
  id: string;
  order_code: string;
  payer_name: string | null;
  amount: number;
  note: string | null;
  status: string;
  created_at: string;
};

export async function fetchPaymentConfirmations(): Promise<
  Result<PaymentConfirmationRow>
> {
  if (!supabase) return { data: [], error: "Supabase belum terhubung" };
  const { data, error } = await supabase
    .from("payment_confirmations")
    .select("*")
    .order("created_at", { ascending: false });
  return {
    data: (data as PaymentConfirmationRow[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function updatePaymentConfirmation(id: string, status: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("payment_confirmations")
    .update({ status })
    .eq("id", id);
  return error?.message ?? null;
}

export async function updateOrderPaymentStatus(code: string, status: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("orders")
    .update({ payment_status: status })
    .eq("code", code);
  return error?.message ?? null;
}

export async function deleteProduct(id: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.from("products").delete().eq("id", id);
  return error?.message ?? null;
}
