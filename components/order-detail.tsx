"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { formatIDR } from "@/lib/format";
import {
  expireUnpaidOrders,
  fetchOrderByCode,
  PAYMENT_WINDOW_MS,
  submitPaymentConfirmation,
  uploadPaymentProof,
  type PublicOrder,
} from "@/lib/orders";
import { memberCode } from "@/lib/members";
import { QrisImage } from "./qris-image";

export function OrderDetail({ code }: { code: string }) {
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [remaining, setRemaining] = useState(0);
  const [copied, setCopied] = useState(false);
  const [paymentCode, setPaymentCode] = useState(code);
  const [payerName, setPayerName] = useState("");
  const [note, setNote] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      await expireUnpaidOrders();
      const data = await fetchOrderByCode(code);
      if (!active) return;
      setOrder(data);
      setLoading(false);
      if (data) setPaymentCode(data.code);
    })();
    return () => {
      active = false;
    };
  }, [code]);

  useEffect(() => {
    if (!order) return;
    const deadline = new Date(order.created_at).getTime() + PAYMENT_WINDOW_MS;
    const tick = () => setRemaining(Math.max(0, deadline - Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [order]);

  async function handleCopy() {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage("");
    let proofUrl: string | null = null;
    if (proof) {
      const uploaded = await uploadPaymentProof(proof);
      if (uploaded.error) {
        setSending(false);
        setMessage(`Gagal mengunggah bukti: ${uploaded.error}`);
        return;
      }
      proofUrl = uploaded.url;
    }
    const error = await submitPaymentConfirmation({
      order_code: paymentCode.trim(),
      payer_name: payerName.trim(),
      amount: order?.total ?? 0,
      note: note.trim(),
      proof_url: proofUrl,
    });
    if (!error) setProof(null);
    setSending(false);
    setMessage(
      error
        ? `Gagal mengirim konfirmasi: ${error}`
        : "Konfirmasi pembayaran diterima. Menunggu verifikasi admin.",
    );
  }

  if (loading) {
    return <p className="admin-note">Memuat pesanan…</p>;
  }

  if (!order) {
    return (
      <div className="order-placeholder">
        <p>Pesanan dengan ID #{code} tidak ditemukan.</p>
        <Link href="/#shop">Kembali ke koleksi</Link>
      </div>
    );
  }

  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const expired = remaining === 0;

  return (
    <div className="order-detail">
      <section className="order-payment-card">
        <p className="eyebrow">Order saya</p>
        <div className="order-id-row">
          <h2>ID #{order.code}</h2>
          <button type="button" onClick={() => void handleCopy()} aria-label="Salin ID pesanan">
            {copied ? "✓" : "⧉"}
          </button>
        </div>

        <div className="order-meta">
          <span>Status</span>
          <strong>
            {expired || order.status === "Kedaluwarsa"
              ? "Kedaluwarsa"
              : order.payment_status}
          </strong>
          {order.tracking_code && (
            <>
              <span>No. Resi</span>
              <strong>{order.tracking_code}</strong>
            </>
          )}
          <span>Tanggal Pemesanan</span>
          <strong>
            {new Date(order.created_at).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </strong>
          {order.member_number && (
            <>
              <span>Member</span>
              <strong>{memberCode(order.member_number)}</strong>
            </>
          )}
          <span>Total Pembayaran</span>
          <strong>{formatIDR(order.total)}</strong>
          <span>Waktu yang tersisa</span>
          <strong className={expired ? "is-expired" : "is-running"}>
            {expired
              ? "Waktu habis"
              : `${minutes}m ${String(seconds).padStart(2, "0")}d`}
          </strong>
        </div>

        {expired || order.status === "Kedaluwarsa" ? (
          <div className="order-how">
            <strong>Waktu pembayaran habis</strong>
            <p>
              Pesanan ini otomatis berstatus kedaluwarsa karena tidak dibayar
              dalam 15 menit. Silakan buat pesanan baru jika masih ingin
              membeli.
            </p>
          </div>
        ) : (
          <>
            <div className="order-qr">
              <QrisImage />
              <p>
                Scan dengan aplikasi pembayaran apa pun. QR berlaku hingga{" "}
                {new Date(order.created_at).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                .
              </p>
              <p>
                Bank Blu · No. rekening <strong>009327280009</strong>
              </p>
            </div>

            <div className="order-how">
              <strong>Bagaimana cara membayar</strong>
              <ol>
                <li>Pilih aplikasi pembayaran, seperti Go-Pay, OVO, BCA Mobile, dll.</li>
                <li>Pilih bayar dengan QR.</li>
                <li>Pindai kode QR di atas.</li>
                <li>Konfirmasi pembayaran dan masukkan ID pesanan kamu.</li>
              </ol>
            </div>
          </>
        )}
      </section>

      <section className="order-summary-card">
        <h3>Ringkasan Pesanan</h3>
        {(order.items ?? []).map((item, index) => (
          <div className="order-summary-item" key={`${item.name}-${index}`}>
            <div>
              <strong>{item.name}</strong>
              <p>
                {item.size} · {item.qty}x
              </p>
            </div>
            <span>{formatIDR(item.price * item.qty)}</span>
          </div>
        ))}
        <div className="order-summary-line">
          <span>Subtotal · {order.items?.length ?? 0} barang</span>
          <strong>{formatIDR(order.subtotal)}</strong>
        </div>
        <div className="order-summary-line">
          <span>Ongkos Kirim</span>
          <strong>{formatIDR(order.shipping)}</strong>
        </div>
        {order.discount > 0 && (
          <div className="order-summary-line">
            <span>Potongan promo</span>
            <strong>-{formatIDR(order.discount)}</strong>
          </div>
        )}
        {order.shipping_discount > 0 && (
          <div className="order-summary-line">
            <span>Diskon member (50% ongkir)</span>
            <strong>-{formatIDR(order.shipping_discount)}</strong>
          </div>
        )}
        <div className="order-summary-total">
          <span>Total Pembayaran</span>
          <strong>{formatIDR(order.total)}</strong>
        </div>
      </section>

      <section className="order-detail-card">
        <h3>Rincian Pesanan</h3>
        <p className="order-detail-label">Nama Penerima</p>
        <p>{order.customer_name || "-"}</p>
        <p className="order-detail-label">Metode Pengiriman</p>
        <p>
          {order.shipping_courier} {order.shipping_service}
          {order.shipping_insurance ? " + Asuransi" : ""}
        </p>
        <p className="order-detail-label">Alamat Penerima</p>
        <p>
          {order.address?.full}
          <br />+{order.phone}
          <br />
          {order.address?.city}
        </p>
      </section>

      {!(expired || order.status === "Kedaluwarsa") && (
        <section className="order-confirm-card">
          <h3>Konfirmasi pembayaran</h3>
        <p className="order-confirm-note">
          Masukkan ID pesanan agar pembayaran bisa dicocokkan dengan transaksi kamu.
        </p>
        <form onSubmit={handleConfirm}>
          <label>
            ID Pesanan
            <input
              type="text"
              value={paymentCode}
              onChange={(event) => setPaymentCode(event.target.value)}
              placeholder="Contoh: TPIBWV123456"
              required
            />
          </label>
          <label>
            Nama pengirim <em>opsional</em>
            <input
              type="text"
              value={payerName}
              onChange={(event) => setPayerName(event.target.value)}
              placeholder="Nama di aplikasi pembayaran"
            />
          </label>
          <label>
            Catatan <em>opsional</em>
            <textarea
              rows={2}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Contoh: sudah transfer pukul 14.20"
            />
          </label>
          <label>
            Foto bukti QRIS <em>opsional</em>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setProof(event.target.files?.[0] ?? null)}
            />
          </label>
          <button type="submit" className="button button-primary button-full" disabled={sending}>
            {sending ? "Mengirim…" : "Konfirmasi pembayaran"}
          </button>
          {message && <p className="order-confirm-message">{message}</p>}
        </form>
        </section>
      )}

      <div className="order-detail-actions">
        {order.payment_status === "Dibayar" && (
          <Link
            href={`/invoices/detail?code=${encodeURIComponent(order.code)}`}
            className="button button-primary button-full"
          >
            Lihat &amp; unduh invoice
          </Link>
        )}
        <Link href="/#shop" className="button button-primary button-full">
          Lanjutkan berbelanja
        </Link>
        <Link href="/orders" className="order-detail-link">
          Cek pesanan lain
        </Link>
      </div>
    </div>
  );
}
