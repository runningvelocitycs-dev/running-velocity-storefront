import { supabase } from "./supabase";
import {
  products as demoProducts,
  groupProducts,
  type GroupedProduct,
  type Product,
  type Size,
} from "./products";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  article: Product["article"];
  gender: Product["gender"];
  sleeve: Product["sleeve"];
  category: string | null;
  color: string | null;
  color_hex: string | null;
  price: number;
  images: string[] | null;
  sizes: Size[] | null;
  description: string | null;
  stock: Record<string, number> | null;
  size_chart: Product["sizeChart"] | null;
  active: boolean | null;
};

export function rowToProduct(row: ProductRow): Product {
  const toWebp = (src: string) => src.replace(/\.(png|jpe?g)$/i, ".webp");
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    article: row.article,
    gender: row.gender,
    sleeve: row.sleeve,
    category: row.category ?? `${row.gender} · ${row.sleeve}`,
    color: row.color ?? "-",
    colorHex: row.color_hex ?? "#1a1a1a",
    price: row.price,
    images: row.images?.length ? row.images.map(toWebp) : ["/products/detail-neutral.webp"],
    sizes: row.sizes?.length ? row.sizes : ["S", "M", "L", "XL"],
    description: row.description ?? "",
    stock: row.stock ?? {},
    sizeChart: row.size_chart ?? [],
  };
}

export function productToRow(product: Product) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    article: product.article,
    gender: product.gender,
    sleeve: product.sleeve,
    category: product.category,
    color: product.color,
    color_hex: product.colorHex,
    price: product.price,
    images: product.images,
    sizes: product.sizes,
    description: product.description,
    stock: product.stock,
    size_chart: product.sizeChart,
    active: true,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true);
  if (error || !data?.length) return [];
  return (data as ProductRow[]).map(rowToProduct);
}

export async function fetchGroupedProductBySlug(
  slug: string,
): Promise<GroupedProduct | null> {
  const items = await fetchProducts();
  if (!items.length) return null;
  return groupProducts(items).find((item) => item.slug === slug) ?? null;
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error || !data) return null;
  return rowToProduct(data as ProductRow);
}

export async function seedDemoProducts() {
  if (!supabase) return { error: "Supabase belum terhubung" };
  const rows = demoProducts.map(productToRow);
  const { error } = await supabase.from("products").upsert(rows, {
    onConflict: "id",
  });
  return { error: error?.message ?? null };
}
