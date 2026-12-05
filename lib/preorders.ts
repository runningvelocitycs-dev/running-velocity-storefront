import { supabase } from "./supabase";

export type Preorder = {
  id: string;
  product: string;
  article: string;
  size: string;
  qty: number;
  contact: string;
  createdAt: string;
  status: string;
};

const STORAGE_KEY = "rv_preorders";

/** Kuota produksi minimum per artikel sebelum pre-order diproses. */
export const PREORDER_QUOTA = 12;

export const PREORDER_RULE =
  `Pre-order akan diproses setelah kuota produksi ${PREORDER_QUOTA} pcs ` +
  "per artikel terpenuhi. Jika kuota belum tercapai, pesanan tetap tersimpan " +
  "dan akan diproses bersamaan saat produksi dimulai.";

export type PublicPreorder = {
  code: string;
  product: string;
  article: string;
  size: string;
  qty: number;
  status: string;
  created_at: string;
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
  };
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

export async function savePreorder(
  input: Pick<Preorder, "product" | "article" | "size" | "qty" | "contact">,
): Promise<Preorder> {
  const entry: Preorder = {
    ...input,
    id: `PO-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "Menunggu kuota produksi",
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
    });
    if (!error) return entry;
  }

  const next = [...readPreorders(), entry];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return entry;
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
