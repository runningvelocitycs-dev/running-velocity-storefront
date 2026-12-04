import type { Metadata } from "next";
import { OrderDetail } from "@/components/order-detail";

export const metadata: Metadata = {
  title: "Detail Pesanan - Running Velocity",
};

export function generateStaticParams() {
  return [{ code: "_" }];
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <div className="container simple-page">
      <OrderDetail code={decodeURIComponent(code)} />
    </div>
  );
}
