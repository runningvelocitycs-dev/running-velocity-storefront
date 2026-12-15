"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatIDR } from "@/lib/format";
import { fetchOrderByCode, type PublicOrder } from "@/lib/orders";
import { memberCode } from "@/lib/members";

export function Invoice({ code }: { code: string }) {
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderByCode(code).then((data) => {
      setOrder(data);
      setLoading(false);
    });
  }, [code]);

  if (loading) return <p className="admin-note">Memuat invoice…</p>;
  if (!order) {
    return (
      <div className="order-placeholder">
        <p>Invoice untuk ID #{code} tidak ditemukan.</p>
        <Link href="/orders">Kembali ke cek pesanan</Link>
      </div>
    );
  }

  const invoiceNumber = `INV/${order.code}/${new Date(order.created_at)
    .toISOString()
    .slice(2, 10)
    .replace(/-/g, "")}`;

  return (
    <div className="invoice-wrap">
      <div className="invoice-toolbar">
        <button type="button" onClick={() => window.print()} className="button button-primary">
          Cetak / simpan PDF
        </button>
        <Link
          href={`/orders/detail?code=${encodeURIComponent(order.code)}`}
          className="order-detail-link"
        >
          Kembali ke pesanan
        </Link>
      </div>

      <div className="invoice-paper">
        <div className="invoice-head">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-dark.png" alt="Running Velocity" className="invoice-logo" />
            <p>Jl. Gn. Rahayu Regency, Pasirkaliki, Kec. Cimahi Utara</p>
            <p>Kota Cimahi, Jawa Barat 40514, Indonesia</p>
            <p>runningvelocity.cs@gmail.com · 0899 6979 955</p>
          </div>
          <div className="invoice-title">
            <h1>INVOICE</h1>
            <p>{invoiceNumber}</p>
            <p>ID Pesanan: #{order.code}</p>
          </div>
        </div>

        <div className="invoice-meta">
          <div>
            <span>Ditagihkan kepada</span>
            <strong>{order.customer_name || "Pembeli"}</strong>
            <p>{order.customer_email}</p>
            <p>{order.phone}</p>
            <p>{order.address?.full}</p>
            <p>{order.address?.city}</p>
          </div>
          <div>
            <span>Tanggal pesanan</span>
            <strong>
              {new Date(order.created_at).toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </strong>
            <span className="invoice-paid">Status: {order.payment_status}</span>
            <span className="invoice-shipping">
              Status pengiriman: {order.status}
            </span>
            <span className="invoice-shipping">
              No. resi: {order.tracking_code || "-"}
            </span>
            {order.member_number && (
              <p>Member {memberCode(order.member_number)}</p>
            )}
          </div>
        </div>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>Produk</th>
              <th>Ukuran</th>
              <th>Qty</th>
              <th>Harga</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {(order.items ?? []).map((item, index) => (
              <tr key={`${item.name}-${index}`}>
                <td>{item.name}</td>
                <td>{item.size}</td>
                <td>{item.qty}</td>
                <td>{formatIDR(item.price)}</td>
                <td>{formatIDR(item.price * item.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="invoice-totals">
          <div>
            <span>Subtotal</span>
            <strong>{formatIDR(order.subtotal)}</strong>
          </div>
          <div>
            <span>Ongkos kirim ({order.shipping_courier} {order.shipping_service})</span>
            <strong>{formatIDR(order.shipping)}</strong>
          </div>
          {order.discount > 0 && (
            <div>
              <span>Potongan</span>
              <strong>-{formatIDR(order.discount)}</strong>
            </div>
          )}
          <div className="invoice-grand">
            <span>Total dibayar</span>
            <strong>{formatIDR(order.total)}</strong>
          </div>
        </div>

        <div className="invoice-footer">
          <p>
            Pembayaran diterima melalui QRIS Bank Blu (No. rekening 009327280009).
          </p>
          <p>
            Terima kasih telah berbelanja di Running Velocity. invoice ini adalah
            bukti transaksi resmi untuk pesanan #{order.code}.
          </p>
        </div>
      </div>
    </div>
  );
}
