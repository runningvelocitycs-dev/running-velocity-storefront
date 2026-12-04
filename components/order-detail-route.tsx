"use client";

import { useSearchParams } from "next/navigation";
import { OrderDetail } from "./order-detail";

export function OrderDetailRoute() {
  const params = useSearchParams();
  return <OrderDetail code={params.get("code") ?? ""} />;
}
