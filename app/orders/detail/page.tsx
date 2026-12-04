import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetailRoute } from "@/components/order-detail-route";

export const metadata: Metadata = {
  title: "Detail Pesanan - Running Velocity",
};

export default function OrderDetailPage() {
  return (
    <div className="container simple-page">
      <Suspense fallback={<p className="admin-note">Memuat pesanan…</p>}>
        <OrderDetailRoute />
      </Suspense>
    </div>
  );
}
