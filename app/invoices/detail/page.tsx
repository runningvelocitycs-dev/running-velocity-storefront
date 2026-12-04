import type { Metadata } from "next";
import { Suspense } from "react";
import { InvoiceRoute } from "@/components/invoice-route";

export const metadata: Metadata = {
  title: "Invoice - Running Velocity",
};

export default function InvoiceDetailPage() {
  return (
    <div className="container simple-page">
      <Suspense fallback={<p className="admin-note">Memuat invoice…</p>}>
        <InvoiceRoute />
      </Suspense>
    </div>
  );
}
