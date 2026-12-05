import { supabase } from "./supabase";

export type Member = {
  id: string;
  user_id: string;
  member_number: number;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
};

/** Nomor urut member Runners Velocity, mis. RV-0001. */
export function memberCode(number: number) {
  return `RV-${String(number).padStart(4, "0")}`;
}

export async function getMember(): Promise<Member | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user) return null;
  const { data: row, error } = await supabase
    .from("members")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error || !row) return null;
  return row as Member;
}

export async function registerMember(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { full_name: input.fullName, phone: input.phone },
    },
  });
  return error?.message ?? null;
}

export async function loginMember(input: { email: string; password: string }) {
  if (!supabase) return "Supabase belum terhubung";
  const { error } = await supabase.auth.signInWithPassword(input);
  return error?.message ?? null;
}

export async function logoutMember() {
  if (!supabase) return;
  await supabase.auth.signOut();
}
