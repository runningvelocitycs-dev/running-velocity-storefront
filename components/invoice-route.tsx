"use client";

import { useSearchParams } from "next/navigation";
import { Invoice } from "./invoice";

export function InvoiceRoute() {
  const params = useSearchParams();
  return <Invoice code={params.get("code") ?? ""} />;
}
