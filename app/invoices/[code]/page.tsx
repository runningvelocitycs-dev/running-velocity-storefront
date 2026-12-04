import type { Metadata } from "next";
import { Invoice } from "@/components/invoice";

export const metadata: Metadata = {
  title: "Invoice - Running Velocity",
};

export function generateStaticParams() {
  return [{ code: "_" }];
}

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <div className="container simple-page">
      <Invoice code={decodeURIComponent(code)} />
    </div>
  );
}
