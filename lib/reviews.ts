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
    .limit(1);
  return !error && (data?.length ?? 0) > 0;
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
    const ext = input.image.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("review-images")
      .upload(path, input.image, { contentType: input.image.type });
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
