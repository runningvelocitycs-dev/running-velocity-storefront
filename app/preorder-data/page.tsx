import type { Metadata } from "next";
import { PreorderData } from "@/components/preorder-data";

export const metadata: Metadata = {
  title: "Data Preorder - Running Velocity",
};

export default function PreorderDataPage() {
  return (
    <div className="container simple-page">
      <div className="page-head">
        <p className="eyebrow">Internal</p>
        <h1>Data preorder</h1>
        <p>
          Daftar pesanan pre-order dan progres kuota produksi per artikel.
        </p>
      </div>
      <PreorderData />
    </div>
  );
}
