"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatIDR } from "@/lib/format";
import { QrisImage } from "./qris-image";
import {
  fetchPreorderByCode,
  PREORDER_RULE,
  submitPreorderPayment,
  type PublicPreorder,
} from "@/lib/preorders";

export function PreorderDetail({ code }: { code: string }) {
  const router = useRouter();
  const [lookup, setLookup] = useState(code);
  const [order, setOrder] = useState<PublicPreorder | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [proof, setProof] = useState<File | null>(null);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function handlePayment() {
    if (!proof) {
      setPaymentMessage("Pilih foto bukti pembayaran dulu.");
      return;
    }
    setSending(true);
    setPaymentMessage("");
    const error = await submitPreorderPayment(order!.code, proof);
    setSending(false);
    setPaymentMessage(
      error ?? "Bukti pembayaran terkirim. Menunggu verifikasi admin.",
    );
    if (!error) {
      const fresh = await fetchPreorderByCode(order!.code);
      if (fresh) setOrder(fresh);
    }
  }

  useEffect(() => {
    setLookup(code);
    setLoading(true);
    fetchPreorderByCode(code).then((data) => {
      setOrder(data);
      setLoading(false);
    });
  }, [code]);

  if (loading) return <p className="admin-note">Memuat pre-order…</p>;

  if (!order) {
    return (
      <div className="order-placeholder">
        <p>Pre-order dengan ID #{code} tidak ditemukan.</p>
        <Link href="/preorder-data">Cek pre-order lain</Link>
      </div>
    );
  }

  return (
    <div className="order-detail">
      <section className="order-payment-card">
        <p className="eyebrow">Pre-order saya</p>
        <div className="order-id-row">
          <h2>ID #{order.code}</h2>
          <button
            type="button"
            aria-label="Salin ID pre-order"
            onClick={() =>
              void (async () => {
                if (!navigator.clipboard) return;
                await navigator.clipboard.writeText(order.code);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
              })()
            }
          >
            {copied ? "✓" : "⧉"}
          </button>
        </div>

        <div className="order-meta">
          <span>Status</span>
          <strong>{order.status}</strong>
          <span>Tanggal daftar</span>
          <strong>
            {new Date(order.created_at).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </strong>
          <span>Produk</span>
          <strong>{order.product}</strong>
          <span>Artikel</span>
          <strong>{order.article}</strong>
          <span>Ukuran</span>
          <strong>{order.size}</strong>
          <span>Jumlah</span>
          <strong>{order.qty} pcs</strong>
        </div>

        {order.status === "Sedang proses pembuatan" ? (
          <div className="order-how po-payment">
            <strong>Pembayaran lunas — sedang proses pembuatan</strong>
            <p>
              Terima kasih! Pre-order kamu sudah lunas dan sedang kami proses.
              Status akan berubah ketika barang siap dikirim.
            </p>
          </div>
        ) : order.status === "Siap bayar penuh" ? (
          <div className="order-how po-payment">
            <strong>Kuota penuh — wajib bayar penuh</strong>
            <p>
              Total pembayaran {formatIDR(order.price * order.qty)}. Bayar via
              QRIS Bank Blu lalu kirim bukti pembayaran.
            </p>
            <QrisImage />
            {order.payment_status === "lunas" ? (
              <p className="po-paid">Pembayaran lunas. Terima kasih!</p>
            ) : order.payment_status === "menunggu verifikasi" ? (
              <p className="po-wait">Bukti terkirim. Menunggu verifikasi admin.</p>
            ) : (
              <div className="po-proof-form">
                <label>
                  Foto bukti pembayaran
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => setProof(event.target.files?.[0] ?? null)}
                  />
                </label>
                <button
                  type="button"
                  className="button button-primary button-full"
                  onClick={() => void handlePayment()}
                  disabled={sending}
                >
                  {sending ? "Mengirim..." : "Kirim bukti pembayaran"}
                </button>
                {paymentMessage && <p className="form-note">{paymentMessage}</p>}
              </div>
            )}
          </div>
        ) : (
          <div className="order-how">
            <strong>Belum perlu bayar</strong>
            <p>
              Pembayaran dibuka setelah kuota 12 pembeli per artikel terpenuhi.
              Kami akan mengabari lewat email dan WhatsApp.
            </p>
          </div>
        )}

        <div className="order-how">
          <strong>Kapan pre-order diproses?</strong>
          <p>{PREORDER_RULE}</p>
        </div>
      </section>

      <section className="order-confirm-card">
        <h3>Cek pre-order lain</h3>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const value = lookup.trim();
            if (value) router.push(`/preorders/detail?code=${encodeURIComponent(value)}`);
          }}
        >
          <label>
            ID pre-order
            <input
              type="text"
              value={lookup}
              onChange={(event) => setLookup(event.target.value)}
              placeholder="Contoh: PO-1712345678900-ABCD"
              required
            />
          </label>
          <button type="submit" className="button button-primary button-full">
            Lihat pre-order
          </button>
        </form>
      </section>

      <div className="order-detail-actions">
        <Link href="/#shop" className="button button-primary button-full">
          Lanjutkan berbelanja
        </Link>
      </div>
    </div>
  );
}
