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
  payment_status: string;
  tracking_code: string | null;
  invoice_sent_at: string | null;
  invoice_sent_to: string | null;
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
  member_number: number | null;
  member_name: string | null;
  email: string | null;
  phone: string | null;
  price: number;
  payment_status: string;
  payment_proof: string | null;
  notified: boolean;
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

export async function updateOrderStatus(
  id: string,
  status: string,
  tracking?: string,
) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("orders")
    .update({
      status,
      ...(tracking ? { tracking_code: tracking } : {}),
    })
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

export async function updatePreorderPayment(id: string, status: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("preorders")
    .update({ payment_status: status })
    .eq("id", id);
  return error?.message ?? null;
}

export async function markPreorderNotified(article: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("preorders")
    .update({ notified: true })
    .eq("article", article);
  return error?.message ?? null;
}

export async function deletePreorder(id: string) {
  if (!supabase) return "Supabase belum terhubung";
  if (!id) return "ID pre-order tidak valid";
  const { error } = await supabase.from("preorders").delete().eq("id", id);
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
  proof_url: string | null;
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

export async function markInvoiceSent(code: string, to: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("orders")
    .update({ invoice_sent_at: new Date().toISOString(), invoice_sent_to: to })
    .eq("code", code);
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

export async function deleteOrder(id: string) {
  if (!supabase) return "Supabase belum terhubung";
  if (!id) return "ID pesanan tidak valid";
  const { error } = await supabase.from("orders").delete().eq("id", id);
  return error?.message ?? null;
}

export type PageViewRow = {
  path: string;
  created_at: string;
};

export async function fetchPageViews(): Promise<Result<PageViewRow>> {
  if (!supabase) return { data: [], error: "Supabase belum terhubung" };
  const { data, error } = await supabase
    .from("page_views")
    .select("path, created_at")
    .order("created_at", { ascending: false })
    .limit(1000);
  return {
    data: (data as PageViewRow[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function deleteProduct(id: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.from("products").delete().eq("id", id);
  return error?.message ?? null;
}

export type ReviewRow = {
  id: string;
  created_at: string;
  user_id: string;
  member_number: number | null;
  article: string;
  gender: string | null;
  product_name: string;
  author_name: string;
  rating: number;
  comment: string;
  image_url: string | null;
  status: string;
};

export async function fetchReviews(): Promise<Result<ReviewRow>> {
  if (!supabase) return { data: [], error: "Supabase belum terhubung" };
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });
  return {
    data: (data as ReviewRow[]) ?? [],
    error: error?.message ?? null,
  };
}

export async function updateReviewStatus(id: string, status: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase
    .from("reviews")
    .update({ status })
    .eq("id", id);
  return error?.message ?? null;
}

export async function deleteReview(id: string) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  return error?.message ?? null;
}

export type AdminLogRow = {
  id: number;
  created_at: string;
  actor_email: string;
  action: string;
  detail: Record<string, unknown>;
};

export async function logAdminAction(
  action: string,
  detail: Record<string, unknown> = {},
) {
  if (!supabase) return;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user?.email) return;
  await supabase.from("admin_logs").insert({
    actor_email: session.user.email,
    action,
    detail,
  });
}

export async function fetchAdminLogs(): Promise<Result<AdminLogRow>> {
  if (!supabase) return { data: [], error: "Supabase belum terhubung" };
  const { data, error } = await supabase
    .from("admin_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);
  return {
    data: (data as AdminLogRow[]) ?? [],
    error: error?.message ?? null,
  };
}

