"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { formatIDR } from "@/lib/format";
import {
  getMember,
  loginMember,
  logoutMember,
  memberCode,
  registerMember,
  type Member,
} from "@/lib/members";

export function MemberPage() {
  const [member, setMember] = useState<Member | null>(null);
  const [mode, setMode] = useState<"daftar" | "masuk">("daftar");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [orders, setOrders] = useState<
    Array<{
      code: string;
      status: string;
      payment_status: string;
      total: number;
      created_at: string;
    }>
  >([]);
  const [preorders, setPreorders] = useState<
    Array<{
      code: string;
      product: string;
      status: string;
      payment_status: string;
      created_at: string;
    }>
  >([]);
  const [reviews, setReviews] = useState<
    Array<{ product_name: string; status: string; created_at: string }>
  >([]);

  useEffect(() => {
    getMember().then((data) => {
      setMember(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!member || !supabase) return;
    void (async () => {
      const [orderResult, preorderResult, reviewResult] = await Promise.all([
        supabase
          .from("orders")
          .select("code,status,payment_status,total,created_at")
          .eq("member_id", member.user_id)
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("preorders")
          .select("code,product,status,payment_status,created_at")
          .eq("member_id", member.user_id)
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("reviews")
          .select("product_name,status,created_at")
          .eq("user_id", member.user_id)
          .order("created_at", { ascending: false })
          .limit(5),
      ]);
      setOrders((orderResult.data ?? []) as typeof orders);
      setPreorders((preorderResult.data ?? []) as typeof preorders);
      setReviews((reviewResult.data ?? []) as typeof reviews);
    })();
  }, [member]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    setMessage("");
    setSending(true);

    const error =
      mode === "daftar"
        ? await registerMember({
            fullName: String(data.get("fullName") ?? "").trim(),
            email,
            phone: String(data.get("phone") ?? "").trim(),
            password,
          })
        : await loginMember({ email, password });

    setSending(false);
    if (error) {
      setMessage(error);
      return;
    }
    const fresh = await getMember();
    setMember(fresh);
    setMessage(
      mode === "daftar"
        ? "Pendaftaran berhasil. Selamat menjadi Runners Velocity!"
        : "Berhasil masuk. Selamat datang kembali!",
    );
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setMessage(
      error?.message ?? "Password berhasil diganti. Gunakan password baru saat masuk.",
    );
    if (!error) setNewPassword("");
  }

  if (loading) return <p className="member-note">Memuat data member…</p>;

  if (member) {
    return (
      <div className="member-wrap">
        <section className="member-card">
          <p className="eyebrow">Runners Velocity</p>
          <h1>Halo, {member.full_name}!</h1>
          <p className="member-number">No. member {memberCode(member.member_number)}</p>
          <div className="member-rows">
            <span>Email</span>
            <strong>{member.email}</strong>
            <span>No. HP</span>
            <strong>{member.phone || "-"}</strong>
            <span>Bergabung</span>
            <strong>
              {new Date(member.created_at).toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </strong>
          </div>
          <div className="member-benefit">
            <strong>Keuntungan member</strong>
            <p>Potongan 50% untuk ongkos kirim di setiap pesanan.</p>
            <p>Review disetujui admin &rarr; ongkir gratis 100%.</p>
          </div>
          <div className="member-dashboard">
            <h2>Aktivitas kamu</h2>
            <h3>Pesanan terakhir</h3>
            {orders.length === 0 ? (
              <p>Belum ada pesanan.</p>
            ) : (
              orders.map((order) => (
                <p key={order.code}>
                  <Link href={`/orders/detail?code=${encodeURIComponent(order.code)}`}>
                    {order.code}
                  </Link>{" "}
                  · {order.payment_status} · {formatIDR(order.total)}
                </p>
              ))
            )}
            <h3>Pre-order kamu</h3>
            {preorders.length === 0 ? (
              <p>Belum ada pre-order.</p>
            ) : (
              preorders.map((order) => (
                <p key={order.code}>
                  <Link href={`/preorders/detail?code=${encodeURIComponent(order.code)}`}>
                    {order.code}
                  </Link>{" "}
                  · {order.product} · {order.status}
                </p>
              ))
            )}
            <h3>Review kamu</h3>
            {reviews.length === 0 ? (
              <p>Belum ada review.</p>
            ) : (
              reviews.map((review, index) => (
                <p key={`${review.product_name}-${index}`}>
                  {review.product_name} · status: {review.status}
                </p>
              ))
            )}
          </div>
          <details className="admin-password">
            <summary>Ganti password akun</summary>
            <form onSubmit={handleChangePassword}>
              <label>
                Password baru (minimal 6 karakter)
                <input
                  type="password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </label>
              <button type="submit">Simpan password baru</button>
            </form>
          </details>
          <div className="member-actions">
            <Link href="/#shop" className="button button-primary">
              Belanja sekarang
            </Link>
            <button
              type="button"
              onClick={() =>
                void (async () => {
                  await logoutMember();
                  setMember(null);
                  setMessage("Kamu sudah keluar dari akun member.");
                })()
              }
            >
              Keluar
            </button>
          </div>
          {message && <p className="member-note">{message}</p>}
        </section>
      </div>
    );
  }

  return (
    <div className="member-wrap">
      <section className="member-card">
        <p className="eyebrow">Runners Velocity</p>
        <h1>Jadi member, ongkir lebih ringan.</h1>
        <p className="member-intro">
          Daftar sekali dapat nomor urut member. Setiap belanja dapat potongan
          50% untuk ongkos kirim dan datamu tercatat di internal Running Velocity.
        </p>

        <div className="member-tabs" role="tablist" aria-label="Akun member">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "daftar"}
            className={mode === "daftar" ? "active" : ""}
            onClick={() => {
              setMode("daftar");
              setMessage("");
            }}
          >
            Daftar member
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "masuk"}
            className={mode === "masuk" ? "active" : ""}
            onClick={() => {
              setMode("masuk");
              setMessage("");
            }}
          >
            Sudah punya akun
          </button>
        </div>

        <form className="member-form" onSubmit={handleSubmit}>
          {mode === "daftar" && (
            <>
              <label>
                Nama lengkap
                <input name="fullName" type="text" placeholder="Nama lengkap kamu" required />
              </label>
              <label>
                No. HP
                <input name="phone" type="tel" placeholder="08xxxxxxxxxx" required />
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" placeholder="nama@email.com" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              placeholder="Minimal 6 karakter"
              minLength={6}
              required
            />
          </label>
          <button type="submit" className="button button-primary button-full" disabled={sending}>
            {sending
              ? "Tunggu…"
              : mode === "daftar"
                ? "Daftar & dapat nomor member"
                : "Masuk"}
          </button>
          {message && <p className="member-note">{message}</p>}
        </form>
      </section>
    </div>
  );
}
