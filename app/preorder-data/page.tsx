import type { Metadata } from "next";
import { PreorderData } from "@/components/preorder-data";
import { PreorderBoard } from "@/components/preorder-board";
import { PreorderLookup } from "@/components/preorder-lookup";

export const metadata: Metadata = {
  title: "Data Preorder - Running Velocity",
};

export default function PreorderDataPage() {
  return (
    <div className="container simple-page">
      <div className="page-head">
        <p className="eyebrow">Pre-order</p>
        <h1>Cek pre-order</h1>
        <p>
          Masukkan ID pre-order untuk melihat produk, ukuran, jumlah, dan status
          pesanan kamu.
        </p>
      </div>

      <PreorderLookup />

      <PreorderBoard />

      <div className="preorder-internal">
        <h2>Progres kuota produksi</h2>
        <p>Ringkasan pre-order yang tercatat di perangkat ini.</p>
        <PreorderData />
      </div>
    </div>
  );
}
