"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { formatIDR } from "@/lib/format";
import type { Product } from "@/lib/products";
import {
  fetchOrders,
  fetchPreorders,
  fetchMembers,
  fetchPaymentConfirmations,
  fetchPageViews,
  type PageViewRow,
  deleteProduct,
  fetchReviews,
  updateReviewStatus,
  deleteReview,
  type ReviewRow,
  updateOrderStatus,
  updatePaymentConfirmation,
  updateOrderPaymentStatus,
  deleteOrder,
  type PaymentConfirmationRow,
  updatePreorderStatus,
  updatePreorderPayment,
  markPreorderNotified,
  deletePreorder,
  updateProductStock,
  upsertProduct,
  type MemberRow,
  type OrderRow,
  type PreorderRow,
  logAdminAction,
  fetchAdminLogs,
  type AdminLogRow,
} from "@/lib/admin-data";
import { fetchProducts, seedDemoProducts } from "@/lib/db-products";
import { memberCode } from "@/lib/members";
import { PREORDER_QUOTA } from "@/lib/preorders";
import { expireUnpaidOrders } from "@/lib/orders";
import { sendEmail } from "@/lib/notifications";

type Tab =
  | "ringkasan"
  | "stok"
  | "produk"
  | "pesanan"
  | "preorder"
  | "pembayaran"
  | "member"
  | "review"
  | "analitik";

const poStatusLabel: Record<string, string> = {
  "Menunggu kuota produksi": "Menunggu kuota",
  "Siap bayar penuh": "Wajib bayar penuh",
  Lunas: "Lunas",
  "Sedang proses pembuatan": "Sedang proses pembuatan",
  Selesai: "Selesai",
  Dibatalkan: "Dibatalkan",
};

const poPaymentLabel: Record<string, string> = {
  "belum bayar": "Belum bayar",
  "menunggu verifikasi": "Menunggu verifikasi",
  lunas: "Lunas",
  ditolak: "Ditolak",
};

function tabLabel(item: Tab, pendingReviews: number) {
  const labels: Record<Tab, string> = {
    ringkasan: "Ringkasan",
    stok: "Stok",
    produk: "Produk",
    pesanan: "Pesanan",
    preorder: "Pre-order",
    pembayaran: "Pembayaran",
    member: "Member",
    review: "Review",
    analitik: "Analitik",
  };
  return item === "review" && pendingReviews
    ? `Review (${pendingReviews})`
    : labels[item];
}

const adminEmails = [
  "runningvelocity.cs@gmail.com",
  "runningvelocuity.cs@gmail.com",
];

function isAdminEmail(email: string | null | undefined) {
  return Boolean(email && adminEmails.includes(email.toLowerCase()));
}

const emptyForm = {
  name: "",
  article: "Timeless Stone",
  gender: "Pria",
  sleeve: "Lengan Pendek",
  color: "Hitam",
  colorHex: "#1a1a1a",
  price: "169000",
  images: "/products/detail-neutral.webp",
  sizes: "S, M, L, XL",
  stock: '{"S": 0, "M": 1, "L": 1}',
  sizeChart: "[]",
  description: "",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function AdminPanel() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState<Tab>("ringkasan");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [preorders, setPreorders] = useState<PreorderRow[]>([]);
  const [payments, setPayments] = useState<PaymentConfirmationRow[]>([]);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [pageViews, setPageViews] = useState<PageViewRow[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminLogRow[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState("Semua");
  const [orderDateFilter, setOrderDateFilter] = useState("Semua");
  const [paymentCode, setPaymentCode] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("Dibayar");
  const [stockEdits, setStockEdits] = useState<
    Record<string, Record<string, string>>
  >({});
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const pendingReviewCount = reviews.filter((r) => r.status === "menunggu").length;
  const paidPoAmount = preorders
    .filter((row) => row.payment_status === "lunas")
    .reduce((sum, row) => sum + row.price * row.qty, 0);
  const poAwaitingProof = preorders.filter(
    (row) => row.payment_status === "menunggu verifikasi",
  ).length;
  const lowStock = products.filter(
    (product) =>
      Object.values(product.stock).reduce(
        (sum, value) => sum + (value ?? 0),
        0,
      ) <= 3,
  );
  const unpaidOrders = orders.filter(
    (order) => order.status === "Menunggu pembayaran",
  ).length;
  const viewCounts = Object.entries(
    pageViews.reduce<Record<string, number>>((counts, row) => {
      counts[row.path] = (counts[row.path] ?? 0) + 1;
      return counts;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    const client = supabase;
    client.auth.getSession().then(({ data }) => {
      if (data.session && !isAdminEmail(data.session.user.email)) {
        void client.auth.signOut();
        setSession(null);
        setEmail("");
      } else {
        setSession(data.session);
        setEmail(data.session?.user.email ?? "");
      }
      setLoading(false);
    });
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, next) => {
      if (next && !isAdminEmail(next.user.email)) {
        void client.auth.signOut();
        setSession(null);
        setEmail("");
        return;
      }
      setSession(next);
      setEmail(next?.user.email ?? "");
    });
    return () => subscription.unsubscribe();
  }, []);

  function downloadCsv(filename: string, header: string[], rows: string[][]) {
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  const filteredOrders = orders.filter((order) => {
    const statusOk =
      orderStatusFilter === "Semua" || order.status === orderStatusFilter;
    const days = Number(orderDateFilter) || 0;
    const dateOk =
      !days ||
      Date.now() - new Date(order.created_at).getTime() <= days * 86400000;
    return statusOk && dateOk;
  });

  async function sendAutoNotification(to: string, name: string, text: string) {
    if (!supabase) {
      setMessage("Supabase belum terhubung");
      return;
    }
    const { error } = await supabase.functions.invoke("send-notification", {
      body: {
        channel: "email",
        to,
        name,
        message: text,
        subject: "Pre-order penuh — wajib bayar",
      },
    });
    setMessage(error?.message ?? `Pengingat email terkirim ke ${to}.`);
  }

  function orderRecipient(order: OrderRow) {
    return (
      members.find((member) => member.member_number === order.member_number)
        ?.email || order.customer_email
    );
  }

  async function sendInvoiceEmail(order: OrderRow, openMailClient = false) {
    const to = orderRecipient(order);
    if (!to) {
      setMessage("Email penerima tidak ditemukan pada data member/pesanan.");
      return;
    }
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const link = `${origin}/invoices/detail?code=${encodeURIComponent(order.code)}`;
    const subject = `Invoice ${order.code} — Running Velocity`;
    const body =
      `Halo ${order.customer_name || "Pelari"},` +
      `\n\nPembayaran pesanan ${order.code} sudah dikonfirmasi. ` +
      `Berikut invoice kamu:\n${link}\n\n` +
      `Total: ${formatIDR(order.total)}\n` +
      `Terima kasih sudah berbelanja di Running Velocity.`;
    const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    const items = (order.items ?? []) as Array<{
      name: string;
      size: string;
      qty: number;
      price: number;
    }>;
    const itemRows = items
      .map(
        (item) =>
          `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${item.name} · ${item.size} × ${item.qty}</td>` +
          `<td align="right" style="padding:8px 0;border-bottom:1px solid #eee">${formatIDR(item.price * item.qty)}</td></tr>`,
      )
      .join("");
    const html = `
      <div style="font-family:Arial,sans-serif;color:#141414;max-width:560px;margin:auto">
        <div style="background:#141414;color:#fff;padding:18px 22px;border-radius:10px">
          <strong style="font-style:italic;font-size:22px">RUNV</strong>
          <span style="font-size:12px;opacity:.7;margin-left:10px">Running Velocity</span>
        </div>
        <h2 style="margin:24px 0 6px">Invoice ${order.code}</h2>
        <p style="color:#666;font-size:13px">Halo ${order.customer_name || "Pelari"}, pembayaran kamu sudah dikonfirmasi.</p>
        <table style="width:100%;font-size:13px;border-collapse:collapse;margin-top:16px">${itemRows}</table>
        <table style="width:100%;font-size:13px;margin-top:14px">
          <tr><td>Subtotal</td><td align="right">${formatIDR(order.subtotal)}</td></tr>
          <tr><td>Ongkir</td><td align="right">${formatIDR(order.shipping)}</td></tr>
          <tr><td>Diskon</td><td align="right">-${formatIDR(order.discount)}</td></tr>
          <tr><td style="padding-top:10px"><strong>Total</strong></td><td align="right" style="padding-top:10px"><strong>${formatIDR(order.total)}</strong></td></tr>
        </table>
        <p style="margin:26px 0"><a href="${link}" style="display:inline-block;background:#d8f36a;color:#141414;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Lihat &amp; cetak invoice</a></p>
        <p style="color:#888;font-size:11px">Terima kasih sudah berbelanja di Running Velocity.</p>
      </div>`;

    if (!supabase) {
      if (openMailClient) {
        window.location.href = mailto;
        setMessage(`Email client dibuka untuk mengirim invoice ke ${to}.`);
      } else {
        setMessage("Supabase belum terhubung");
      }
      return;
    }
    const error = await sendEmail({
      to,
      name: order.customer_name || "",
      subject,
      message: body,
      html,
    });
    if (error) {
      if (openMailClient) {
        window.location.href = mailto;
        setMessage(
          `Kirim otomatis gagal (${error}). Email client dibuka — silakan kirim invoice ke ${to}.`,
        );
      } else {
        setMessage(
          `Invoice ${order.code} belum terkirim otomatis: ${error}. Buka tab Pesanan lalu klik “Kirim invoice”.`,
        );
      }
      return;
    }
    setMessage(`Invoice ${order.code} dikirim ke ${to}.`);
    await logAdminAction("kirim invoice", { code: order.code, to });
  }

  async function deductOrderStock(order: OrderRow) {
    if (!supabase) return;
    const items = (order.items ?? []) as Array<{
      name: string;
      size: string;
      qty: number;
    }>;
    for (const item of items) {
      const product = products.find((row) => row.name === item.name);
      if (!product) continue;
      await supabase.rpc("deduct_product_stock", {
        p_id: product.id,
        p_size: item.size,
        p_qty: item.qty,
      });
    }
  }

  async function advanceOrderStatus(
    order: OrderRow,
    nextStatus: string,
    tracking = "",
  ) {
    if (order.status === "Selesai") {
      setMessage(`Pesanan ${order.code} sudah selesai dan tidak bisa diubah lagi.`);
      return;
    }
    if (nextStatus === "Dikirim" && !tracking) {
      setMessage("Isi nomor resi dulu sebelum menandai pesanan terkirim.");
      return;
    }
    const error = await updateOrderStatus(order.id, nextStatus, tracking);
    if (error) {
      setMessage(`Gagal memperbarui pesanan: ${error}`);
      return;
    }
    await notifyOrderStatus(order, nextStatus, tracking);
    await logAdminAction("ubah status pengiriman", {
      code: order.code,
      status: nextStatus,
      tracking,
    });
    setMessage(
      `Pesanan ${order.code} sekarang ${nextStatus}. Notifikasi dikirim ke pembeli.`,
    );
    await loadAll();
  }

  async function notifyOrderStatus(
    order: OrderRow,
    status: string,
    tracking: string,
  ) {
    const to = orderRecipient(order);
    if (!to || !supabase) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const link = `${origin}/orders/detail?code=${encodeURIComponent(order.code)}`;
    const detail: Record<string, string> = {
      Dikemas:
        "Pesanan kamu sedang dikemas dan segera diserahkan ke kurir.",
      Dikirim:
        `Pesanan kamu sudah dikirim.${tracking ? ` Nomor resi: ${tracking}.` : ""}`,
      Selesai: "Pesanan kamu sudah selesai. Terima kasih sudah belanja di Running Velocity!",
    };
    const message =
      `Halo ${order.customer_name || "Pelari"}, status pesanan ${order.code} berubah menjadi ${status}.\n\n` +
      `${detail[status] ?? ""}\n\nCek detail pesanan: ${link}`;
    await sendEmail({
      to,
      name: order.customer_name || "",
      subject: `Pesanan ${order.code} — ${status}`,
      message,
    });
  }

  async function notifyReviewDecision(review: ReviewRow, status: string) {
    const to = members.find(
      (member) => member.member_number === review.member_number,
    )?.email;
    if (!to || !supabase) return;
    const approved = status === "disetujui";
    await sendEmail({
      to,
      name: review.author_name,
      subject: approved
        ? "Review kamu disetujui — Running Velocity"
        : "Review kamu belum disetujui — Running Velocity",
      message:
        `Halo ${review.author_name}, review kamu untuk ${review.product_name} ` +
        (approved
          ? `telah disetujui dan tampil di website. Sebagai terima kasih, kamu mendapat ongkir 100% GRATIS untuk pesanan berikutnya.`
          : `belum disetujui. Kamu bisa mengirim review lain yang sesuai ketentuan.`) +
        `\n\nTerima kasih sudah berbagi pengalaman bersama Running Velocity.`,
    });
  }

  async function loadAll() {
    await expireUnpaidOrders();
    const [productResult, orderResult, preorderResult, paymentResult, memberResult, reviewResult, viewResult, logResult] =
      await Promise.all([
        fetchProducts(),
        fetchOrders(),
        fetchPreorders(),
        fetchPaymentConfirmations(),
        fetchMembers(),
        fetchReviews(),
        fetchPageViews(),
        fetchAdminLogs(),
      ]);
    setProducts(productResult);
    setOrders(orderResult.data);
    setPreorders(preorderResult.data);
    setPayments(paymentResult.data);
    setMembers(memberResult.data);
    setReviews(reviewResult.data);
    setPageViews(viewResult.data);
    setAdminLogs(logResult.data);
    const edits: Record<string, Record<string, string>> = {};
    productResult.forEach((product) => {
      edits[product.id] = {};
      product.sizes.forEach((size) => {
        edits[product.id][size] = String(product.stock[size] ?? 0);
      });
    });
    setStockEdits(edits);
    const errors = [
      orderResult.error,
      preorderResult.error,
      paymentResult.error,
      memberResult.error,
      reviewResult.error,
      viewResult.error,
    ].filter(Boolean);
    if (errors.length) setMessage(errors.join(" | "));
  }

  useEffect(() => {
    if (session) void loadAll();
  }, [session]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");
    if (!supabase) {
      setAuthError("Supabase belum terhubung. Isi .env.local dulu.");
      return;
    }
    // Satu browser hanya menyimpan satu sesi: keluar dari akun member bila ada.
    await supabase.auth.signOut();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setAuthError(error.message);
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMessage("");
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setPasswordMessage(
      error?.message ?? "Password admin berhasil diganti. Simpan password baru kamu.",
    );
    if (!error) setNewPassword("");
  }

  async function handleSeed() {
    const result = await seedDemoProducts();
    setMessage(result.error ?? "Data demo berhasil dimasukkan.");
    await loadAll();
  }

  async function handleSaveStock(product: Product) {
    const stock: Record<string, number> = {};
    product.sizes.forEach((size) => {
      const value = Number(stockEdits[product.id]?.[size] ?? 0);
      stock[size] = Number.isFinite(value) && value >= 0 ? value : 0;
    });
    const error = await updateProductStock(product.id, stock);
    setMessage(error ?? `Stok ${product.name} tersimpan.`);
    await loadAll();
  }

  async function handleSaveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) {
      setMessage("Nama produk wajib diisi.");
      return;
    }
    const slug = slugify(name);
    const error = await upsertProduct({
      id: slug,
      slug,
      name,
      article: form.article,
      gender: form.gender,
      sleeve: form.sleeve,
      category: `${form.gender} · ${form.sleeve}`,
      color: form.color,
      color_hex: form.colorHex,
      price: Number(form.price) || 0,
      images: form.images
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      sizes: form.sizes
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      description: form.description,
      stock: JSON.parse(form.stock || "{}"),
      size_chart: JSON.parse(form.sizeChart || "[]"),
      active: true,
    });
    setMessage(error ?? `Produk ${name} tersimpan.`);
    if (!error) setForm(emptyForm);
    await loadAll();
  }

  async function handleDeleteProduct(id: string) {
    if (!window.confirm("Hapus produk ini dari Supabase?")) return;
    const error = await deleteProduct(id);
    setMessage(error ?? "Produk dihapus.");
    await loadAll();
  }

  if (loading) {
    return <p className="admin-note">Memuat sesi…</p>;
  }

  if (!supabase) {
    return (
      <p className="admin-note">
        Supabase belum terhubung. Isi `.env.local` lalu jalankan ulang aplikasi.
      </p>
    );
  }

  if (!session) {
    return (
      <form className="admin-login" onSubmit={handleLogin}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button type="submit" className="button button-primary">
          Masuk admin
        </button>
        {authError && <p className="admin-error">{authError}</p>}
      </form>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-top">
        <div>
          <p className="eyebrow">Internal</p>
          <strong>{email}</strong>
        </div>
        <button
          type="button"
          onClick={() => void supabase?.auth.signOut()}
          className="admin-signout"
        >
          Keluar
        </button>
      </div>

      <details className="admin-password">
        <summary>Ganti password admin</summary>
        <form onSubmit={handleChangePassword}>
          <label>
            Password baru (minimal 8 karakter)
            <input
              type="password"
              minLength={8}
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
          </label>
          <button type="submit">Simpan password baru</button>
        </form>
        {passwordMessage ? <p className="admin-note">{passwordMessage}</p> : null}
      </details>

      <div className="admin-tabs">
        {(["ringkasan", "stok", "produk", "pesanan", "preorder", "pembayaran", "member", "review", "analitik"] as Tab[]).map(
          (item) => (
            <button
              key={item}
              type="button"
              className={tab === item ? "active" : ""}
              onClick={() => setTab(item)}
            >
              {tabLabel(
                item,
                reviews.filter((row) => row.status === "menunggu").length,
              )}
            </button>
          ),
        )}
      </div>

      {message && <p className="admin-note">{message}</p>}

      {tab === "ringkasan" && (
        <section className="admin-section">
          <div className="admin-summary">
            <button type="button" onClick={() => setTab("preorder")}>
              <strong>
                {["Timeless Stone", "Olive Army"].map(
                  (article) =>
                    `${article.split(" ")[0]} ${preorders.filter((row) => row.article === article).length}/12`,
                ).join(" · ")}
              </strong>
              <span>Pre-order per artikel</span>
            </button>
            <button type="button" onClick={() => setTab("preorder")}>
              <strong>{formatIDR(paidPoAmount)}</strong>
              <span>Pembayaran PO lunas</span>
            </button>
            <button type="button" onClick={() => setTab("preorder")}>
              <strong>{poAwaitingProof}</strong>
              <span>Bukti PO menunggu verifikasi</span>
            </button>
            <button type="button" onClick={() => setTab("review")}>
              <strong>{pendingReviewCount}</strong>
              <span>Review menunggu moderasi</span>
            </button>
            <button type="button" onClick={() => setTab("pembayaran")}>
              <strong>{unpaidOrders}</strong>
              <span>Pesanan belum dibayar</span>
            </button>
            <button type="button" onClick={() => setTab("stok")}>
              <strong>{lowStock.length}</strong>
              <span>Produk stok menipis</span>
            </button>
            <button type="button" onClick={() => setTab("member")}>
              <strong>{members.length}</strong>
              <span>Total member</span>
            </button>
            <button type="button" onClick={() => setTab("analitik")}>
              <strong>{pageViews.length}</strong>
              <span>Kunjungan tercatat</span>
            </button>
          </div>
          {lowStock.length > 0 && (
            <div className="admin-card">
              <div>
                <strong>Stok perlu diperhatikan</strong>
                {lowStock.map((product) => (
                  <p key={product.id}>
                    {product.name} ·{" "}
                    {Object.values(product.stock).reduce(
                      (sum, value) => sum + (value ?? 0),
                      0,
                    )}{" "}
                    pcs
                  </p>
                ))}
              </div>
              <button type="button" onClick={() => setTab("stok")}>
                Kelola stok
              </button>
            </div>
          )}
          <div className="admin-card">
            <div>
              <strong>Aktivitas admin terakhir</strong>
              {adminLogs.length === 0 ? (
                <p>Belum ada aktivitas tercatat.</p>
              ) : (
                adminLogs.slice(0, 8).map((log) => (
                  <p key={log.id}>
                    {new Date(log.created_at).toLocaleString("id-ID")} ·{" "}
                    {log.action} · {log.actor_email}
                  </p>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {tab === "stok" && (
        <section className="admin-section">
          {products.length === 0 && (
            <button type="button" onClick={() => void handleSeed()}>
              Isi data demo dari kode ke Supabase
            </button>
          )}
          {products.map((product) => (
            <div className="admin-card" key={product.id}>
              <strong>{product.name}</strong>
              <div className="admin-stock-grid">
                {product.sizes.map((size) => (
                  <label key={size}>
                    {size}
                    <input
                      type="number"
                      min={0}
                      value={stockEdits[product.id]?.[size] ?? 0}
                      onChange={(event) =>
                        setStockEdits((current) => ({
                          ...current,
                          [product.id]: {
                            ...current[product.id],
                            [size]: event.target.value,
                          },
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void handleSaveStock(product)}
              >
                Simpan stok
              </button>
            </div>
          ))}
        </section>
      )}

      {tab === "produk" && (
        <section className="admin-section">
          <form className="admin-form" onSubmit={handleSaveProduct}>
            <label>
              Nama produk
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label>
              Artikel
              <select
                value={form.article}
                onChange={(e) => setForm({ ...form, article: e.target.value })}
              >
                <option>Timeless Stone</option>
                <option>Olive Army</option>
              </select>
            </label>
            <label>
              Gender
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option>Pria</option>
                <option>Wanita</option>
              </select>
            </label>
            <label>
              Lengan
              <select
                value={form.sleeve}
                onChange={(e) => setForm({ ...form, sleeve: e.target.value })}
              >
                <option>Lengan Pendek</option>
                <option>Lengan Panjang</option>
              </select>
            </label>
            <label>
              Warna
              <input
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
              />
            </label>
            <label>
              Hex warna
              <input
                value={form.colorHex}
                onChange={(e) => setForm({ ...form, colorHex: e.target.value })}
              />
            </label>
            <label>
              Harga
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </label>
            <label className="wide">
              Gambar (pisah dengan koma)
              <input
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
              />
            </label>
            <label className="wide">
              Ukuran (pisah dengan koma)
              <input
                value={form.sizes}
                onChange={(e) => setForm({ ...form, sizes: e.target.value })}
              />
            </label>
            <label className="wide">
              Stok (JSON)
              <textarea
                rows={2}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </label>
            <label className="wide">
              Size chart (JSON)
              <textarea
                rows={2}
                value={form.sizeChart}
                onChange={(e) =>
                  setForm({ ...form, sizeChart: e.target.value })
                }
              />
            </label>
            <label className="wide">
              Deskripsi
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>
            <button type="submit" className="wide-button">
              Simpan produk
            </button>
          </form>

          <div className="admin-list">
            {products.map((product) => (
              <div className="admin-card" key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <p>{product.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteProduct(product.id)}
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "pesanan" && (
        <section className="admin-section">
          <p className="admin-note">
            Pesanan yang belum dibayar otomatis berstatus Kedaluwarsa setelah
            15 menit. Status dan pembayaran bisa dikoreksi manual di tabel.
          </p>
          <div className="admin-filters">
            <label>
              Status
              <select
                value={orderStatusFilter}
                onChange={(event) => setOrderStatusFilter(event.target.value)}
              >
                <option>Semua</option>
                <option>Menunggu pembayaran</option>
                <option>Dibayar</option>
                <option>Dikemas</option>
                <option>Dikirim</option>
                <option>Selesai</option>
                <option>Dibatalkan</option>
                <option>Kedaluwarsa</option>
              </select>
            </label>
            <label>
              Tanggal
              <select
                value={orderDateFilter}
                onChange={(event) => setOrderDateFilter(event.target.value)}
              >
                <option value="Semua">Semua waktu</option>
                <option value="7">7 hari terakhir</option>
                <option value="30">30 hari terakhir</option>
                <option value="90">90 hari terakhir</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  "pesanan-running-velocity.csv",
                  ["ID", "Tanggal", "Nama", "Email", "HP", "Member", "Item", "Subtotal", "Ongkir", "Diskon", "Total", "Status", "Pembayaran", "Resi"],
                  filteredOrders.map((order) => [
                    order.code,
                    new Date(order.created_at).toLocaleString("id-ID"),
                    order.customer_name || "",
                    order.customer_email || "",
                    order.phone || "",
                    order.member_number ? memberCode(order.member_number) : "",
                    ((order.items ?? []) as Array<{ name: string; size: string; qty: number }>)
                      .map((item) => `${item.name} ${item.size} x${item.qty}`)
                      .join("; "),
                    String(order.subtotal),
                    String(order.shipping),
                    String(order.discount),
                    String(order.total),
                    order.status,
                    order.payment_status,
                    order.tracking_code || "",
                  ]),
                )
              }
            >
              Unduh CSV
            </button>
          </div>
          {filteredOrders.length === 0 ? (
            <p className="admin-note">Tidak ada pesanan yang cocok.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Tanggal</th>
                    <th>Pembeli</th>
                    <th>Kontak</th>
                    <th>Member</th>
                    <th>Item</th>
                    <th>Total</th>
                    <th>Ongkir / Diskon</th>
                    <th>Pembayaran</th>
                    <th>Status</th>
                    <th>Pengiriman</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const orderItems = (order.items ?? []) as Array<{
                      name: string;
                      size: string;
                      qty: number;
                    }>;
                    return (
                      <tr key={order.id}>
                        <td><strong>{order.code}</strong></td>
                        <td>{new Date(order.created_at).toLocaleString("id-ID")}</td>
                        <td>
                          {order.customer_name || "-"}
                          <br />
                          <small>{order.customer_email || "-"}</small>
                        </td>
                        <td>{order.phone || "-"}</td>
                        <td>
                          {order.member_number
                            ? memberCode(order.member_number)
                            : "-"}
                        </td>
                        <td>
                          {orderItems
                            .map((item) => `${item.name} (${item.size} ×${item.qty})`)
                            .join(", ") || "-"}
                        </td>
                        <td>{formatIDR(order.total)}</td>
                        <td>
                          {formatIDR(order.shipping)}
                          <br />
                          <small>
                            diskon {formatIDR(order.shipping_discount ?? 0)}
                          </small>
                        </td>
                        <td>
                          <select
                            defaultValue={order.payment_status}
                            id={`order-pay-${order.id}`}
                            disabled={order.status === "Selesai"}
                          >
                            <option>Belum dibayar</option>
                            <option>Menunggu verifikasi admin</option>
                            <option>Dibayar</option>
                            <option>Ditolak</option>
                            <option>Kedaluwarsa</option>
                          </select>
                        </td>
                        <td>
                          <select
                            defaultValue={order.status}
                            id={`order-status-${order.id}`}
                            disabled={order.status === "Selesai"}
                          >
                            <option>Menunggu pembayaran</option>
                            <option>Dibayar</option>
                            <option>Dikemas</option>
                            <option>Dikirim</option>
                            <option>Selesai</option>
                            <option>Dibatalkan</option>
                            <option>Kedaluwarsa</option>
                          </select>
                          <input
                            id={`order-tracking-${order.id}`}
                            type="text"
                            placeholder="No. resi"
                            defaultValue={order.tracking_code ?? ""}
                            disabled={order.status === "Selesai"}
                          />
                        </td>
                        <td>
                          <div className="admin-shipping-actions">
                            {order.status === "Selesai" ? (
                              <span className="admin-lock">Selesai · terkunci</span>
                            ) : ["Dibatalkan", "Kedaluwarsa"].includes(
                                order.status,
                              ) ? (
                              <span>-</span>
                            ) : (
                              <>
                                {["Dibayar", "Dikemas"].includes(order.status) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void advanceOrderStatus(
                                        order,
                                        "Dikirim",
                                        (
                                          document.getElementById(
                                            `order-tracking-${order.id}`,
                                          ) as HTMLInputElement
                                        ).value.trim(),
                                      )
                                    }
                                  >
                                    Tandai Dikirim
                                  </button>
                                )}
                                {order.status === "Dikirim" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void advanceOrderStatus(order, "Selesai")
                                    }
                                  >
                                    Tandai Selesai
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              disabled={order.status === "Selesai"}
                              onClick={() =>
                                void (async () => {
                                  const status = (
                                    document.getElementById(
                                      `order-status-${order.id}`,
                                    ) as HTMLSelectElement
                                  ).value;
                                  const payment = (
                                    document.getElementById(
                                      `order-pay-${order.id}`,
                                    ) as HTMLSelectElement
                                  ).value;
                                  if (order.status === "Selesai") {
                                    setMessage(
                                      `Pesanan ${order.code} sudah selesai dan tidak bisa diubah lagi.`,
                                    );
                                    return;
                                  }
                                  const tracking = (
                                    document.getElementById(
                                      `order-tracking-${order.id}`,
                                    ) as HTMLInputElement
                                  ).value.trim();
                                  // Pembayaran lunas otomatis menaikkan status pesanan.
                                  const nextStatus =
                                    payment === "Dibayar" &&
                                    order.status === "Menunggu pembayaran"
                                      ? "Dibayar"
                                      : status;
                                  await updateOrderStatus(
                                    order.id,
                                    nextStatus,
                                    tracking,
                                  );
                                  if (
                                    payment === "Dibayar" &&
                                    order.payment_status !== "Dibayar"
                                  ) {
                                    await deductOrderStock(order);
                                  }
                                  const error = await updateOrderPaymentStatus(
                                    order.code,
                                    payment,
                                  );
                                  const notified =
                                    nextStatus !== order.status &&
                                    ["Dikemas", "Dikirim", "Selesai"].includes(
                                      nextStatus,
                                    );
                                  if (notified) {
                                    await notifyOrderStatus(
                                      order,
                                      nextStatus,
                                      tracking,
                                    );
                                  }
                                  await logAdminAction("ubah status pesanan", {
                                    code: order.code,
                                    status: nextStatus,
                                    payment,
                                  });
                                  setMessage(
                                    error ??
                                      `Pesanan ${order.code} diperbarui.${
                                        notified
                                          ? " Notifikasi status dikirim ke pembeli."
                                          : ""
                                      }`,
                                  );
                                  await loadAll();
                                })()
                              }
                            >
                              Simpan
                            </button>
                            {(order.payment_status === "Dibayar" ||
                              order.status === "Dibayar" ||
                              order.payment_status === "Lunas") && (
                              <button
                                type="button"
                                onClick={() =>
                                  void sendInvoiceEmail(order, true)
                                }
                              >
                                Kirim invoice
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  !window.confirm(
                                    `Hapus pesanan ${order.code}? Data akan hilang dari admin.`,
                                  )
                                )
                                  return;
                                void (async () => {
                                  const error = await deleteOrder(order.id);
                                  setMessage(
                                    error ?? `Pesanan ${order.code} dihapus.`,
                                  );
                                  await loadAll();
                                })();
                              }}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "preorder" && (
        <section className="admin-section">
          {preorders.length === 0 ? (
            <p className="admin-note">Belum ada pre-order.</p>
          ) : (
            <>
              <p className="admin-note">
                Kuota dihitung per entri pembeli: {PREORDER_QUOTA} pembeli per
                artikel. Sebelum penuh belum ada pembayaran.
              </p>
              <div className="admin-filters">
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      "preorder-running-velocity.csv",
                      ["ID", "Member", "Artikel", "Produk", "Ukuran", "Qty", "Email", "HP", "Status", "Pembayaran", "Dibuat"],
                      preorders.map((order) => [
                        order.code,
                        order.member_number ? memberCode(order.member_number) : "",
                        order.article || "",
                        order.product,
                        order.size,
                        String(order.qty),
                        order.email || "",
                        order.phone || "",
                        order.status,
                        order.payment_status,
                        new Date(order.created_at).toLocaleString("id-ID"),
                      ]),
                    )
                  }
                >
                  Unduh CSV
                </button>
              </div>

              {["Timeless Stone", "Olive Army"].map((article) => {
                const rows = preorders.filter((row) => row.article === article);
                const full = rows.length >= PREORDER_QUOTA;
                const message = (code: string, product: string, size: string, amount: number) =>
                  `Halo! Pre-order ${code} (${product} ${size}) sudah mencapai kuota ${PREORDER_QUOTA} pembeli. ` +
                  `Wajib bayar penuh ${formatIDR(amount)} via QRIS. ` +
                  `Cek detail: ${typeof window !== "undefined" ? window.location.origin : ""}/preorders/detail?code=${encodeURIComponent(code)}`;
                return (
                  <div className="admin-card" key={article}>
                    <div>
                      <strong>
                        {article} · {rows.length}/{PREORDER_QUOTA} pembeli
                      </strong>
                      <p>
                        {full
                          ? "Kuota penuh — semua pembeli wajib bayar penuh."
                          : `Kurang ${PREORDER_QUOTA - rows.length} pembeli lagi.`}
                      </p>
                    </div>
                    {full && rows.some((row) => !row.notified) && (
                      <div className="admin-notify">
                        <strong>Pengingat pembayaran — kirim via email</strong>
                        {rows.map((row) => {
                          const text = message(
                            row.code,
                            row.product,
                            row.size,
                            row.price * row.qty,
                          );
                          const mail = row.email
                            ? `mailto:${row.email}?subject=${encodeURIComponent("Pre-order penuh — wajib bayar")}&body=${encodeURIComponent(text)}`
                            : null;
                          return (
                            <div className="admin-notify-row" key={row.id}>
                              <span>
                                {row.member_number
                                  ? memberCode(row.member_number)
                                  : row.contact}
                              </span>
                              {mail && <a href={mail}>Email</a>}
                              {row.email && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void sendAutoNotification(
                                      row.email!,
                                      row.member_number
                                        ? memberCode(row.member_number)
                                        : row.contact,
                                      text,
                                    )
                                  }
                                >
                                  Kirim Email
                                </button>
                              )}
                            </div>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() =>
                            void (async () => {
                              const error = await markPreorderNotified(article);
                              setMessage(error ?? `Notifikasi ${article} ditandai terkirim.`);
                              await loadAll();
                            })()
                          }
                        >
                          Tandai sudah dikirim
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {preorders.map((order) => (
                <div className="admin-card" key={order.id}>
                  <div>
                    <strong>
                      {order.code} ·{" "}
                      {order.member_number
                        ? memberCode(order.member_number)
                        : "-"}
                    </strong>
                    <p>
                      {order.product} · {order.size} · {order.qty} pcs ·{" "}
                      {formatIDR(order.price * order.qty)}
                    </p>
                    <p>
                      {order.contact} · status:{" "}
                      {poStatusLabel[order.status] ?? order.status} · bayar:{" "}
                      {poPaymentLabel[order.payment_status] ?? order.payment_status}
                    </p>
                    {order.payment_proof && (
                      <a
                        href={order.payment_proof}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Lihat bukti bayar
                      </a>
                    )}
                  </div>
                  <div className="admin-status">
                    <select defaultValue={order.status} id={`preorder-${order.id}`}>
                      <option>Menunggu kuota produksi</option>
                      <option>Siap bayar penuh</option>
                      <option>Lunas</option>
                      <option>Sedang proses pembuatan</option>
                      <option>Selesai</option>
                      <option>Dibatalkan</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        void (async () => {
                          const select = document.getElementById(
                            `preorder-${order.id}`,
                          ) as HTMLSelectElement;
                          const error = await updatePreorderStatus(
                            order.id,
                            select.value,
                          );
                          setMessage(error ?? "Status pre-order diperbarui.");
                          await loadAll();
                        })()
                      }
                    >
                      Simpan status
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void (async () => {
                          const error = await updatePreorderPayment(
                            order.id,
                            "lunas",
                          );
                          if (!error) {
                            await updatePreorderStatus(
                              order.id,
                              "Sedang proses pembuatan",
                            );
                          }
                          setMessage(
                            error ?? "PO lunas & sedang proses pembuatan.",
                          );
                          await loadAll();
                        })()
                      }
                    >
                      Tandai lunas
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void (async () => {
                          const error = await updatePreorderPayment(
                            order.id,
                            "belum bayar",
                          );
                          setMessage(error ?? "Bukti bayar PO ditolak.");
                          await loadAll();
                        })()
                      }
                    >
                      Tolak bukti
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          !window.confirm(
                            `Hapus pre-order ${order.code}? Data ini akan hilang dari daftar publik.`,
                          )
                        )
                          return;
                        void (async () => {
                          const error = await deletePreorder(order.id);
                          setMessage(error ?? `Pre-order ${order.code} dihapus.`);
                          await loadAll();
                        })();
                      }}
                    >
                      Hapus PO
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </section>
      )}

      {tab === "pembayaran" && (
        <section className="admin-section">
          <div className="admin-card">
            <div>
              <strong>Update status pembayaran</strong>
              <p>
                Pilih ID pesanan lalu tentukan statusnya. Setelah status
                pembayaran menjadi “Dibayar”, invoice pembeli muncul.
              </p>
            </div>
            <div className="admin-status">
              <select
                value={paymentCode}
                onChange={(event) => setPaymentCode(event.target.value)}
              >
                <option value="">Pilih pesanan…</option>
                {orders.map((order) => (
                  <option key={order.id} value={order.code}>
                    {order.code} · {order.customer_name || "-"} ·{" "}
                    {formatIDR(order.total)}
                  </option>
                ))}
              </select>
              <select
                value={paymentStatus}
                onChange={(event) => setPaymentStatus(event.target.value)}
              >
                <option>Belum dibayar</option>
                <option>Menunggu verifikasi admin</option>
                <option>Dibayar</option>
                <option>Ditolak</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  void (async () => {
                    const code = paymentCode.trim();
                    if (!code) {
                      setMessage("ID pesanan wajib diisi.");
                      return;
                    }
                    const error = await updateOrderPaymentStatus(code, paymentStatus);
                    setMessage(error ?? `Status ${code} diperbarui.`);
                    await loadAll();
                  })()
                }
              >
                Simpan
              </button>
            </div>
          </div>

          <p className="admin-note">
            Alur: pembeli mengirim bukti → admin menekan Setujui → status
            konfirmasi jadi “Terverifikasi admin” dan status pembayaran pesanan
            jadi “Dibayar” → invoice otomatis muncul untuk pembeli.
          </p>
          {payments.length === 0 ? (
            <p className="admin-note">Belum ada konfirmasi pembayaran masuk.</p>
          ) : (
            payments.map((payment) => (
              <div className="admin-card" key={payment.id}>
                <div>
                  <strong>{payment.order_code}</strong>
                  <p>
                    {payment.payer_name || "-"} · {formatIDR(payment.amount)} ·{" "}
                    {new Date(payment.created_at).toLocaleString("id-ID")}
                  </p>
                  {payment.note && <p>{payment.note}</p>}
                  {payment.proof_url && (
                    <p>
                      <a
                        href={payment.proof_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Lihat foto bukti QRIS
                      </a>
                    </p>
                  )}
                  <p>Status: {payment.status}</p>
                </div>
                <button
                  type="button"
                  disabled={payment.status === "Terverifikasi admin"}
                  onClick={() =>
                    void (async () => {
                      const error = await updatePaymentConfirmation(
                        payment.id,
                        "Terverifikasi admin",
                      );
                      if (!error) {
                        await updateOrderPaymentStatus(
                          payment.order_code,
                          "Dibayar",
                        );
                        const paidOrder = orders.find(
                          (item) => item.code === payment.order_code,
                        );
                        await logAdminAction("setujui pembayaran", {
                          code: payment.order_code,
                        });
                        if (paidOrder && paidOrder.status !== "Selesai") {
                          await updateOrderStatus(paidOrder.id, "Dibayar");
                          if (paidOrder.payment_status !== "Dibayar") {
                            await deductOrderStock(paidOrder);
                          }
                          await sendInvoiceEmail(paidOrder);
                        }
                      }
                      setMessage(
                        error
                          ? `Gagal: ${error}`
                          : "Pembayaran diverifikasi. Status jadi Dibayar, stok dikurangi, dan invoice dikirim ke email member.",
                      );
                      await loadAll();
                    })()
                  }
                >
                  Setujui
                </button>
              </div>
            ))
          )}
        </section>
      )}

      {tab === "member" && (
        <section className="admin-section">
          {members.length === 0 ? (
            <p className="admin-note">Belum ada member yang terdaftar.</p>
          ) : (
            <>
              <p className="admin-note">
                Total {members.length} Runners Velocity terdaftar. Nomor urut
                diberikan otomatis saat pendaftaran.
              </p>
              {members.map((member) => (
                <div className="admin-card" key={member.id}>
                  <div>
                    <strong>
                      {memberCode(member.member_number)} · {member.full_name}
                    </strong>
                    <p>
                      {member.email} · {member.phone || "-"}
                    </p>
                    <p>
                      Bergabung{" "}
                      {new Date(member.created_at).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </>
          )}
        </section>
      )}
      {tab === "review" && (
        <section className="admin-section">
          {reviews.length === 0 ? (
            <p className="admin-note">Belum ada review member yang masuk.</p>
          ) : (
            <>
              <p className="admin-note">
                Review hanya tampil di web setelah disetujui. Menolak atau
                menghapus review tidak mencabut manfaat ongkir gratis member.
              </p>
              {reviews.map((review) => (
                <div className="admin-card" key={review.id}>
                  <div>
                    <strong>
                      {review.author_name} · {review.rating}/5 bintang
                    </strong>
                    <p>
                      {review.article} · {review.product_name} · status:{" "}
                      {review.status}
                    </p>
                    <p>{review.comment}</p>
                    {review.image_url ? (
                      <a
                        href={review.image_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Lihat foto review
                      </a>
                    ) : null}
                    <p>
                      {new Date(review.created_at).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        void (async () => {
                          const error = await updateReviewStatus(
                            review.id,
                            "disetujui",
                          );
                          if (!error) {
                            await notifyReviewDecision(review, "disetujui");
                            await logAdminAction("setujui review", {
                              product: review.product_name,
                            });
                          }
                          setMessage(
                            error
                              ? `Gagal: ${error}`
                              : "Review disetujui. Email pemberitahuan dikirim ke member.",
                          );
                          await loadAll();
                        })()
                      }
                    >
                      Setujui
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void (async () => {
                          const error = await updateReviewStatus(
                            review.id,
                            "ditolak",
                          );
                          if (!error) {
                            await notifyReviewDecision(review, "ditolak");
                            await logAdminAction("tolak review", {
                              product: review.product_name,
                            });
                          }
                          setMessage(
                            error
                              ? `Gagal: ${error}`
                              : "Review ditolak. Email pemberitahuan dikirim ke member.",
                          );
                          await loadAll();
                        })()
                      }
                    >
                      Tolak
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void (async () => {
                          const error = await deleteReview(review.id);
                          setMessage(error ?? "Review dihapus.");
                          await loadAll();
                        })()
                      }
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </section>
      )}
      {tab === "analitik" && (
        <section className="admin-section">
          <p className="admin-note">
            Kunjungan dihitung sekali per halaman per sesi browser. Data
            disimpan di Supabase, bukan cookie pihak ketiga.
          </p>
          {viewCounts.length === 0 ? (
            <p className="admin-note">Belum ada kunjungan tercatat.</p>
          ) : (
            <>
              <p className="admin-note">Total {pageViews.length} kunjungan.</p>
              {viewCounts.slice(0, 12).map(([path, count]) => (
                <div className="admin-card" key={path}>
                  <div>
                    <strong>{path}</strong>
                    <p>{count} kunjungan</p>
                  </div>
                  <div className="admin-bar">
                    <span
                      style={{
                        width: `${Math.round((count / viewCounts[0][1]) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </>
          )}
        </section>
      )}
    </div>
  );
}
