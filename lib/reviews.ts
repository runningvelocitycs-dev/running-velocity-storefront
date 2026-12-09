import { supabase } from "./supabase";
import { getMember } from "./members";

export type Review = {
  id: string;
  created_at: string;
  article: string;
  gender: string | null;
  product_name: string;
  author_name: string;
  member_number: number | null;
  rating: number;
  comment: string;
  image_url: string | null;
};

/** Review yang sudah disetujui admin dan tampil di halaman publik. */
export async function listReviews(article: string): Promise<Review[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("reviews_public")
    .select("*")
    .eq("article", article)
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) return [];
  return (data ?? []) as Review[];
}

export async function hasFreeShippingBenefit(): Promise<boolean> {
  if (!supabase) return false;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return false;
  const { data, error } = await supabase
    .from("reviews")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "disetujui")
    .limit(1);
  return !error && (data?.length ?? 0) > 0;
}

export async function hasReviewed(article: string, productName: string) {
  if (!supabase) return false;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return false;
  const { data, error } = await supabase
    .from("reviews")
    .select("id")
    .eq("user_id", user.id)
    .eq("article", article)
    .eq("product_name", productName)
    .limit(1);
  return !error && (data?.length ?? 0) > 0;
}

export async function getArticleRating(article: string) {
  if (!supabase) return { average: 0, count: 0 };
  const { data, error } = await supabase
    .from("reviews_public")
    .select("rating")
    .eq("article", article);
  if (error || !data?.length) return { average: 0, count: 0 };
  const average = data.reduce((sum, row) => sum + row.rating, 0) / data.length;
  return { average, count: data.length };
}

async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const maxSize = 1200;
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.8),
  );
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), {
    type: "image/jpeg",
  });
}

export async function submitReview(input: {
  article: string;
  gender: string;
  productName: string;
  rating: number;
  comment: string;
  image: File | null;
}): Promise<string | null> {
  if (!supabase) return "Supabase belum terhubung";
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return "Masuk sebagai member dulu untuk memberi review.";

  const member = await getMember();
  if (!member) return "Akun kamu belum terdaftar sebagai member.";

  let imageUrl: string | null = null;
  if (input.image) {
    const file = await compressImage(input.image);
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("review-images")
      .upload(path, file, { contentType: file.type });
    if (uploadError) return uploadError.message;
    imageUrl = supabase.storage.from("review-images").getPublicUrl(path).data
      .publicUrl;
  }

  const { error } = await supabase.from("reviews").insert({
    user_id: user.id,
    member_number: member.member_number,
    article: input.article,
    gender: input.gender,
    product_name: input.productName,
    author_name: member.full_name,
    rating: input.rating,
    comment: input.comment.trim(),
    image_url: imageUrl,
    status: "menunggu",
  });
  return error?.message ?? null;
}
