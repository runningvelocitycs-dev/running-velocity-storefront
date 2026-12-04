import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin-panel";

export const metadata: Metadata = {
  title: "Admin - Running Velocity",
};

export default function AdminPage() {
  return (
    <div className="container simple-page">
      <div className="page-head">
        <p className="eyebrow">Internal</p>
        <h1>Admin Running Velocity</h1>
        <p>Kelola stok, produk, pesanan, dan pre-order.</p>
      </div>
      <AdminPanel />
    </div>
  );
}
