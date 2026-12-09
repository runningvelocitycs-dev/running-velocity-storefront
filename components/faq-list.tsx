"use client";

import { useState } from "react";

type FaqItem = { question: string; answer: string };
type FaqGroup = { title: string; items: FaqItem[] };

const groups: FaqGroup[] = [
  {
    title: "Umum",
    items: [
      {
        question: "Apa itu Running Velocity?",
        answer:
          "Running Velocity adalah brand jersey lari dengan dua artikel: Timeless Stone (hitam) dan Olive Army (olive). Tiap artikel punya produk lengan pendek dan panjang untuk pria maupun wanita.",
      },
      {
        question: "Berapa harga jersey Running Velocity?",
        answer:
          "Lengan pendek Rp169.000 dan lengan panjang Rp179.000. Harga sudah tertera di setiap produk, tanpa biaya tersembunyi.",
      },
      {
        question: "Bahan jersey-nya seperti apa?",
        answer:
          "Kain ringan 110–120 gsm dari perpaduan 90% polyester dan 10% spandex: cepat kering, ventilasi baik, dan nyaman untuk lari maupun santai.",
      },
      {
        question: "Apakah warna di foto sama dengan produk aslinya?",
        answer:
          "Warna bisa sedikit berbeda karena pencahayaan saat pemotretan dan pengaturan layar perangkat. Kami sudah menampilkan foto depan dan belakang agar kamu lebih yakin.",
      },
    ],
  },
  {
    title: "Pemesanan",
    items: [
      {
        question: "Bagaimana cara memesan?",
        answer:
          "Pilih produk, tentukan model lengan dan ukuran di halaman produk, tambahkan ke keranjang, lalu isi nama penerima lengkap dan alamat di halaman checkout.",
      },
      {
        question: "Bagaimana cara cek status pesanan?",
        answer:
          "Buka menu Cek pesanan, masukkan ID pesanan (misalnya TPIBWV123456), lalu lihat status, rincian barang, dan instruksi pembayarannya.",
      },
      {
        question: "Bisakah pesanan dibatalkan?",
        answer:
          "Ya, selama pesanan belum dikirim. Hubungi kami lewat menu Kontak dengan menyertakan ID pesanan. Setelah barang dikirim, pembatalan tidak bisa diproses.",
      },
      {
        question: "Kapan invoice tersedia?",
        answer:
          "Invoice muncul setelah admin mengonfirmasi pembayaran. Buka halaman invoice dengan ID pesanan kamu untuk melihat atau mencetaknya.",
      },
    ],
  },
  {
    title: "Pembayaran",
    items: [
      {
        question: "Metode pembayaran apa yang tersedia?",
        answer:
          "Saat ini hanya QRIS Bank Blu (nomor akun 009327280009). Kode QR bisa diklik untuk diperbesar atau diunduh di halaman detail pesanan.",
      },
      {
        question: "Bagaimana cara konfirmasi pembayaran?",
        answer:
          "Setelah membayar, kirim bukti transfer melalui form konfirmasi di halaman detail pesanan dengan menyertakan ID pesanan. Admin akan mencocokkannya.",
      },
      {
        question: "Berapa lama verifikasi pembayaran?",
        answer:
          "Admin memverifikasi pada jam operasional 09.00–17.00 WIB. Setelah disetujui, status pesanan berubah dan invoice bisa diunduh.",
      },
    ],
  },
  {
    title: "Pengiriman & Ongkir",
    items: [
      {
        question: "Berapa biaya ongkos kirim?",
        answer:
          "Estimasi: Cimahi/Bandung Rp8.000–10.000, Pulau Jawa Rp11.000–14.000, luar Jawa Rp19.000–22.000 tergantung kurir. Layanan Cepat +Rp5.000 dan asuransi +Rp2.500.",
      },
      {
        question: "Apakah member dapat diskon ongkir?",
        answer:
          "Ya. Member mendapat potongan 50% otomatis saat checkout. Member yang sudah mengirim review dan disetujui admin mendapat ongkir gratis 100%.",
      },
      {
        question: "Berapa lama pengiriman sampai?",
        answer:
          "Estimasi 2–5 hari kerja tergantung kurir dan zona tujuan. Pesanan setelah pukul 14.00 WIB dikirim keesokan harinya; hari libur diproses hari kerja berikutnya.",
      },
      {
        question: "Dari mana barang dikirim?",
        answer:
          "Dari Jl. Gn. Rahayu Regency, Pasirkaliki, Kec. Cimahi Utara, Kota Cimahi, Jawa Barat 40514.",
      },
    ],
  },
  {
    title: "Pre-order",
    items: [
      {
        question: "Apa itu pre-order Running Velocity?",
        answer:
          "Pre-order dibuka saat stok habis. Satu artikel baru diproduksi setelah terkumpul 12 pembeli. Sebelum kuota penuh, kamu belum perlu membayar.",
      },
      {
        question: "Kapan saya harus membayar pre-order?",
        answer:
          "Setelah kuota 12 pembeli per artikel terpenuhi. Saat itu status berubah menjadi 'Siap bayar penuh' dan kamu wajib membayar penuh lewat QRIS.",
      },
      {
        question: "Bagaimana cara cek kuota pre-order?",
        answer:
          "Buka menu Pre-order. Di sana ada progres jumlah pembeli per artikel dan daftar pembeli berisi nomor member, produk, ukuran, jumlah, dan status.",
      },
      {
        question: "Apakah data pribadi pembeli ditampilkan di daftar PO?",
        answer:
          "Tidak. Daftar publik hanya menampilkan nomor member, produk, ukuran, jumlah, dan status. Email dan nomor HP tidak ditampilkan.",
      },
      {
        question: "Bagaimana saya tahu kalau kuota sudah penuh?",
        answer:
          "Kami mengirim email dan pesan WhatsApp ke kontak yang kamu daftarkan saat pre-order. Kamu juga bisa mengecek statusnya kapan saja lewat ID pre-order.",
      },
    ],
  },
  {
    title: "Member & Review",
    items: [
      {
        question: "Apa keuntungan menjadi member?",
        answer:
          "Kamu mendapat nomor urut member (misalnya RV-0001), potongan 50% ongkir setiap pesanan, dan bisa memberi review produk.",
      },
      {
        question: "Bagaimana mendapat ongkir gratis 100%?",
        answer:
          "Kirim review untuk produk yang kamu beli sebagai member. Setelah review disetujui admin, potongan ongkir meningkat menjadi 100%.",
      },
      {
        question: "Berapa kali saya bisa memberi review?",
        answer:
          "Satu member hanya bisa memberi satu review per produk. Review baru tampil di website setelah disetujui admin.",
      },
      {
        question: "Apakah bisa memberi review tanpa menjadi member?",
        answer:
          "Belum bisa. Review hanya tersedia untuk member yang sudah login.",
      },
    ],
  },
  {
    title: "Ukuran",
    items: [
      {
        question: "Di mana melihat panduan ukuran?",
        answer:
          "Buka halaman produk lalu klik Panduan ukuran. Tersedia size chart untuk pria (S–XXL) dan wanita (S–XL).",
      },
      {
        question: "Bagaimana cara mengukur dada?",
        answer:
          "Ukur keliling dada pit to pit. Toleransi ukuran ±1–1,5 cm. Jika ragu, pilih satu ukuran lebih besar untuk kesan lebih longgar.",
      },
    ],
  },
];

export function FaqList() {
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();

  const filtered = groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          !keyword ||
          `${item.question} ${item.answer}`.toLowerCase().includes(keyword),
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="faq-wrap">
      <label className="faq-search">
        <span>Cari pertanyaan</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Contoh: ongkir, QRIS, pre-order, ukuran"
        />
      </label>

      {filtered.length === 0 ? (
        <p className="faq-empty">
          Tidak ada pertanyaan yang cocok. Coba kata kunci lain atau hubungi kami
          lewat menu Kontak.
        </p>
      ) : (
        filtered.map((group) => (
          <section className="faq-group" key={group.title}>
            <h2>{group.title}</h2>
            <div className="faq-items">
              {group.items.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
