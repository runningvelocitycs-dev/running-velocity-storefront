"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { memberCode } from "@/lib/members";
import {
  fetchPublicPreorders,
  PREORDER_QUOTA,
  type PublicPreorder,
} from "@/lib/preorders";

const articles = ["Timeless Stone", "Olive Army"];

export function PreorderBoard() {
  const [orders, setOrders] = useState<PublicPreorder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicPreorders().then((data) => {
      setOrders(data);
      setLoading(false);
    });
  }, []);

  return (
    <section className="rv-po-board" id="daftar-po">
      <div className="rv-po-head">
        <div>
          <p className="eyebrow">Pre-order bersama</p>
          <h2>Daftar pembeli pre-order</h2>
        </div>
        <p>
          Kuota {PREORDER_QUOTA} pembeli per artikel. Sebelum penuh, belum ada
          pembayaran. Setelah penuh, semua wajib bayar penuh.
        </p>
      </div>

      <div className="rv-po-stats">
        {articles.map((article) => {
          const entries = orders.filter((order) => order.article === article);
          const percent = Math.min(
            100,
            Math.round((entries.length / PREORDER_QUOTA) * 100),
          );
          const full = entries.length >= PREORDER_QUOTA;
          return (
            <div className="rv-po-stat" key={article}>
              <div>
                <strong>{article}</strong>
                <span>
                  {entries.length} / {PREORDER_QUOTA} pembeli
                </span>
              </div>
              <div className="rv-po-bar">
                <span style={{ width: `${percent}%` }} />
              </div>
              <small>
                {full
                  ? "Kuota penuh · wajib bayar penuh"
                  : `Kurang ${PREORDER_QUOTA - entries.length} pembeli lagi`}
              </small>
            </div>
          );
        })}
      </div>

      <div className="rv-po-table-wrap">
        <table className="rv-po-table">
          <thead>
            <tr>
              <th>No. member</th>
              <th>Produk</th>
              <th>Ukuran</th>
              <th>Jumlah</th>
              <th>Status</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  {loading ? "Memuat daftar pre-order…" : "Belum ada pembeli pre-order."}
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.code}>
                  <td>{order.member_number ? memberCode(order.member_number) : "-"}</td>
                  <td>{order.product}</td>
                  <td>{order.size}</td>
                  <td>{order.qty} pcs</td>
                  <td>
                    <span
                      className={
                        order.payment_status === "lunas"
                          ? "rv-po-paid"
                          : order.status === "Siap bayar penuh"
                            ? "rv-po-due"
                            : "rv-po-wait"
                      }
                    >
                      {order.payment_status === "lunas"
                        ? "Lunas"
                        : order.status === "Sedang proses pembuatan"
                          ? "Sedang proses pembuatan"
                          : order.status === "Siap bayar penuh"
                            ? "Wajib bayar penuh"
                            : "Menunggu kuota"}
                    </span>
                  </td>
                  <td>
                    <Link href={`/preorders/detail?code=${encodeURIComponent(order.code)}`}>
                      Lihat
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
