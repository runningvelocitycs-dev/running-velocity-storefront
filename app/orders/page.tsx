import type { Metadata } from "next";
import { OrderLookup } from "@/components/order-lookup";

export const metadata: Metadata = {
  title: "Cek Pesanan - Running Velocity",
};

export default function OrdersPage() {
  return (
    <div className="container simple-page">
      <div className="page-head">
        <p className="eyebrow">Bantuan</p>
        <h1>Cek pesanan</h1>
        <p>Masukkan nomor resi dan pilih ekspedisi untuk melihat status pengiriman.</p>
      </div>
      <OrderLookup />
    </div>
  );
}
