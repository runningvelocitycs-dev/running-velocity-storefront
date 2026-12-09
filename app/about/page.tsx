import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Kenalan dengan Running Velocity: jersey lari sederhana, jujur soal harga, dan nyaman dipakai setiap hari.",
};

const values = [
  {
    number: "01",
    title: "Simpel",
    text: "Dua artikel, empat produk. Pilih lengan dan ukuran, tanpa ribet.",
  },
  {
    number: "02",
    title: "Jujur",
    text: "Harga tertera, stok jelas, dan status pesanan bisa dicek kapan saja.",
  },
  {
    number: "03",
    title: "Nyaman",
    text: "Bahan ringan dan breathable untuk lari pagi sampai santai sore.",
  },
];

export default function AboutPage() {
  return (
    <div className="container simple-page about-page">
      <div className="page-head">
        <p className="eyebrow">Tentang Running Velocity</p>
        <h1>Lari itu bukan soal mahal. Soal nyaman.</h1>
        <p>
          Kami percaya jersey yang baik tidak perlu rumit. Cukup pas di badan,
          ringan di kulit, dan harganya bisa dijelaskan dengan terus terang.
        </p>
      </div>

      <section className="about-story" id="cerita">
        <div>
          <h2>Cerita kami</h2>
          <p>
            Running Velocity lahir dari satu pertanyaan sederhana: kenapa memilih
            jersey lari harus terasa seperti tebakan? Kami menyederhanakannya.
            Dua karakter — Timeless Stone yang hitam dan Olive Army yang earthy —
            masing-masing punya versi lengan pendek dan panjang.
          </p>
          <p>
            Setiap pesanan dicatat rapi, bisa dilacak dengan ID, dan pembayaran
            memakai QRIS. Bagi yang belum tersedia stoknya, kami buka pre-order
            bersama: baru diproduksi setelah 12 pembeli berkumpul.
          </p>
        </div>
        <div className="about-facts">
          <div>
            <strong>2</strong>
            <span>artikel pilihan</span>
          </div>
          <div>
            <strong>4</strong>
            <span>produk siap pakai</span>
          </div>
          <div>
            <strong>12</strong>
            <span>pembeli per kuota PO</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>ongkir gratis untuk review member</span>
          </div>
        </div>
      </section>

      <section className="about-values">
        {values.map((value) => (
          <article key={value.number}>
            <span>{value.number}</span>
            <h3>{value.title}</h3>
            <p>{value.text}</p>
          </article>
        ))}
      </section>

      <section className="about-cta">
        <div>
          <h2>Mau tahu lebih lanjut?</h2>
          <p>
            Tanya ukuran, stok, atau kerja sama — kami siap bantu lewat email,
            telepon, dan WhatsApp.
          </p>
        </div>
        <div className="about-cta-actions">
          <Link href="/contact" className="button button-primary">
            Hubungi kami &rarr;
          </Link>
          <Link href="/#shop" className="button">
            Lihat koleksi
          </Link>
        </div>
      </section>
    </div>
  );
}
