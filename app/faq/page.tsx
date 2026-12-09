import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/faq-list";

export const metadata: Metadata = {
  title: "FAQ — Pertanyaan Umum",
  description:
    "Jawaban atas pertanyaan seputar pemesanan, pembayaran QRIS, pengiriman, pre-order, member, review, dan ukuran jersey Running Velocity.",
};

export default function FaqPage() {
  return (
    <div className="container simple-page faq-page">
      <div className="page-head">
        <p className="eyebrow">Pertanyaan umum</p>
        <h1>Semua yang mungkin kamu tanyakan.</h1>
        <p>
          Kumpulan jawaban seputar cara beli, pembayaran, pengiriman, pre-order,
          member, dan ukuran. Kalau tidak menemukan jawabannya, kami siap bantu
          lewat halaman Kontak.
        </p>
      </div>

      <FaqList />

      <div className="faq-cta">
        <div>
          <strong>Masih ada pertanyaan?</strong>
          <p>Tim kami siap membantu lewat email, telepon, atau WhatsApp.</p>
        </div>
        <Link href="/contact" className="button button-primary">
          Hubungi kami &rarr;
        </Link>
      </div>
    </div>
  );
}
