"use client";

import { useEffect, useState } from "react";
import {
  PREORDER_QUOTA,
  PREORDER_RULE,
  clearPreorders,
  preorderQtyForArticle,
  readPreorders,
  type Preorder,
} from "@/lib/preorders";

const articles = ["Timeless Stone", "Olive Army"];

export function PreorderData() {
  const [orders, setOrders] = useState<Preorder[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setOrders(readPreorders());
    setLoaded(true);
  }, []);

  const totalQty = orders.reduce((total, order) => total + order.qty, 0);

  function handleDownload() {
    const header = [
      "ID",
      "Produk",
      "Artikel",
      "Ukuran",
      "Jumlah",
      "Kontak",
      "Waktu",
      "Status",
    ];
    const rows = orders.map((order) => [
      order.id,
      order.product,
      order.article,
      order.size,
      String(order.qty),
      order.contact,
      new Date(order.createdAt).toLocaleString("id-ID"),
      order.status,
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "preorder-running-velocity.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleClear() {
    if (!window.confirm("Hapus semua data preorder di browser ini?")) return;
    clearPreorders();
    setOrders([]);
  }

  return (
    <div className="preorder-data">
      <div className="preorder-rule">
        <strong>Aturan pre-order</strong>
        <p>{PREORDER_RULE}</p>
      </div>

      <div className="preorder-stats">
        {articles.map((article) => {
          const qty = preorderQtyForArticle(orders, article);
          const percent = Math.min(100, Math.round((qty / PREORDER_QUOTA) * 100));
          return (
            <div className="preorder-stat" key={article}>
              <p>{article}</p>
              <strong>
                {qty} / {PREORDER_QUOTA} pcs
              </strong>
              <div className="preorder-bar">
                <span style={{ width: `${percent}%` }} />
              </div>
              <small>
                {qty >= PREORDER_QUOTA
                  ? "Kuota terpenuhi — siap diproduksi"
                  : `Kurang ${PREORDER_QUOTA - qty} pcs lagi`}
              </small>
            </div>
          );
        })}
      </div>

      <div className="preorder-table-wrap">
        <table className="preorder-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Produk</th>
              <th>Ukuran</th>
              <th>Jumlah</th>
              <th>Kontak</th>
              <th>Waktu</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  {loaded
                    ? "Belum ada data preorder."
                    : "Memuat data preorder…"}
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.product}</td>
                  <td>{order.size}</td>
                  <td>{order.qty}</td>
                  <td>{order.contact}</td>
                  <td>
                    {new Date(order.createdAt).toLocaleString("id-ID")}
                  </td>
                  <td>{order.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="preorder-actions">
        <button type="button" onClick={handleDownload} disabled={!orders.length}>
          Unduh CSV
        </button>
        <button type="button" onClick={handleClear} disabled={!orders.length}>
          Hapus semua
        </button>
        <span>Total pre-order: {totalQty} pcs</span>
      </div>

      <p className="form-note">
        Data tersimpan di browser perangkat ini (localStorage). Untuk mengakses
        dari perangkat lain atau mengumpulkan data dari banyak pembeli,
        dibutuhkan backend/database.
      </p>
    </div>
  );
}
