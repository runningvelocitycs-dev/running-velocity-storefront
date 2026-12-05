"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PreorderDetail } from "@/components/preorder-detail";

function PreorderDetailRoute() {
  const params = useSearchParams();
  return <PreorderDetail code={params.get("code") ?? ""} />;
}

export default function PreorderDetailPage() {
  return (
    <div className="container simple-page">
      <Suspense fallback={<p className="admin-note">Memuat pre-order…</p>}>
        <PreorderDetailRoute />
      </Suspense>
    </div>
  );
}
