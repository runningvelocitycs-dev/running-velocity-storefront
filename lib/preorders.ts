import { supabase } from "./supabase";
import { getMember } from "./members";

export type Preorder = {
  id: string;
  product: string;
  article: string;
  size: string;
  qty: number;
  contact: string;
  createdAt: string;
  status: string;
  member_number?: number | null;
  member_name?: string | null;
  email?: string | null;
  phone?: string | null;
  price?: number;
  payment_status?: string;
  payment_proof?: string | null;
};

const STORAGE_KEY = "rv_preorders";

/** Kuota produksi minimum per artikel sebelum pre-order diproses. */
export const PREORDER_QUOTA = 12;

export const PREORDER_RULE =
  `Pre-order akan diproses setelah kuota produksi ${PREORDER_QUOTA} pembeli ` +
  "per artikel terpenuhi. Sebelum kuota penuh, pembeli belum perlu membayar. " +
  "Saat kuota terpenuhi, semua pembeli wajib membayar penuh dan akan dikabari " +
  "lewat email.";

export type PublicPreorder = {
  code: string;
  product: string;
  article: string;
  size: string;
  qty: number;
  status: string;
  created_at: string;
  member_number: number | null;
  price: number;
  payment_status: string;
};

/** Detail pre-order yang aman dibaca pembeli cukup dengan ID pre-order. */
export async function fetchPreorderByCode(
  code: string,
): Promise<PublicPreorder | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from("preorders_public")
      .select("*")
      .eq("code", code)
      .maybeSingle();
    if (!error && data) return data as PublicPreorder;
  }
  const local = readPreorders().find((item) => item.id === code);
  if (!local) return null;
  return {
    code: local.id,
    product: local.product,
    article: local.article,
    size: local.size,
    qty: local.qty,
    status: local.status,
    created_at: local.createdAt,
    member_number: local.member_number ?? null,
    price: local.price ?? 0,
    payment_status: local.payment_status ?? "belum bayar",
  };
}

/** Daftar pre-order publik (tanpa kontak pribadi) untuk papan pre-order. */
export async function fetchPublicPreorders(): Promise<PublicPreorder[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("preorders_public")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) return [];
  return (data ?? []) as PublicPreorder[];
}

export function readPreorders(): Preorder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Preorder[]) : [];
  } catch {
    return [];
  }
}

export async function hasPreordered(product: string, size: string) {
  if (!supabase) return false;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return false;
  const { data, error } = await supabase
    .from("preorders")
    .select("id")
    .eq("member_id", user.id)
    .eq("product", product)
    .eq("size", size)
    .limit(1);
  return !error && (data?.length ?? 0) > 0;
}

export async function savePreorder(
  input: Pick<
    Preorder,
    | "product"
    | "article"
    | "size"
    | "qty"
    | "contact"
    | "price"
    | "member_number"
    | "member_name"
    | "email"
    | "phone"
  >,
): Promise<{ entry: Preorder | null; error: string | null }> {
  const member = await getMember().catch(() => null);
  if (!member) {
    return { entry: null, error: "Masuk sebagai member dulu untuk pre-order." };
  }
  if (await hasPreordered(input.product, input.size)) {
    return {
      entry: null,
      error: "Kamu sudah pre-order item ini. Ubah jumlah lewat ID pre-order kamu.",
    };
  }

  const entry: Preorder = {
    ...input,
    id: `PO-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "Menunggu kuota produksi",
    payment_status: "belum bayar",
  };

  if (supabase) {
    const { error } = await supabase.from("preorders").insert({
      code: entry.id,
      product: entry.product,
      article: entry.article,
      size: entry.size,
      qty: entry.qty,
      contact: entry.contact,
      status: entry.status,
      price: entry.price ?? 0,
      member_id: member?.user_id ?? null,
      member_number: entry.member_number ?? member?.member_number ?? null,
      member_name: entry.member_name ?? member?.full_name ?? null,
      email: entry.email ?? null,
      phone: entry.phone ?? null,
    });
    if (!error) {
      // Jika kuota artikel sudah penuh, kirim email ke semua pembeli yang belum dikabari.
      void supabase.functions.invoke("notify-preorder-quota", {
        body: {
          article: entry.article,
          origin: typeof window !== "undefined" ? window.location.origin : "",
        },
      });
      return { entry, error: null };
    }
    return { entry: null, error: error.message };
  }

  const next = [...readPreorders(), entry];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return { entry, error: null };
}

/** Kirim bukti pembayaran PO setelah kuota terpenuhi. */
export async function submitPreorderPayment(
  code: string,
  proof: File,
): Promise<string | null> {
  if (!supabase) return "Supabase belum terhubung";
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return "Masuk sebagai member untuk mengirim bukti bayar.";

  const ext = proof.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${session.user.id}/${Date.now()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("po-proofs")
    .upload(path, proof, { contentType: proof.type });
  if (uploadError) return uploadError.message;

  const proofUrl = supabase.storage.from("po-proofs").getPublicUrl(path).data
    .publicUrl;
  const { error } = await supabase
    .from("preorders")
    .update({
      payment_proof: proofUrl,
      payment_status: "menunggu verifikasi",
    })
    .eq("code", code);
  return error?.message ?? null;
}

export function clearPreorders() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function preorderQtyForArticle(orders: Preorder[], article: string) {
  return orders
    .filter((order) => order.article === article)
    .reduce((total, order) => total + order.qty, 0);
}

export function preorderEntriesForArticle(
  orders: Pick<PublicPreorder, "article">[],
  article: string,
) {
  return orders.filter((order) => order.article === article).length;
}
