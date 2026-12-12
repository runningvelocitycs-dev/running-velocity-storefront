import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Aturan pemesanan, pembayaran QRIS, pengiriman, pre-order, dan member Running Velocity.",
};

export default function TermsPage() {
  return (
    <div className="container simple-page legal-page">
      <div className="page-head">
        <p className="eyebrow">Legal</p>
        <h1>Syarat & Ketentuan</h1>
        <p>Terakhir diperbarui: 12 Desember 2026.</p>
      </div>

      <div className="legal-body">
        <section>
          <h2>1. Akun & pemesanan</h2>
          <p>
            Setiap pembelian wajib menggunakan akun member. Pastikan nama
            penerima, nomor HP, dan alamat lengkap sudah benar sebelum
            checkout, karena data itulah yang dipakai untuk pengiriman.
          </p>
        </section>
        <section>
          <h2>2. Harga & pembayaran</h2>
          <p>
            Harga lengan pendek Rp169.000 dan lengan panjang Rp179.000. Ongkir
            dihitung saat checkout sesuai zona tujuan. Pembayaran hanya melalui
            QRIS Bank Blu (009327280009) dan wajib diselesaikan dalam 15 menit
            setelah pesanan dibuat. Setelah itu pesanan otomatis kedaluwarsa.
          </p>
        </section>
        <section>
          <h2>3. Verifikasi & invoice</h2>
          <p>
            Pembeli mengirim bukti pembayaran lewat halaman detail pesanan.
            Admin memverifikasi dengan mencocokkan ID pesanan. Invoice tersedia
            setelah status pembayaran menjadi “Dibayar”.
          </p>
        </section>
        <section>
          <h2>4. Pre-order</h2>
          <p>
            Pre-order dibuka saat stok habis. Satu artikel diproduksi setelah
            12 pembeli terkumpul. Sebelum kuota penuh tidak ada pembayaran.
            Setelah penuh, pembeli wajib bayar penuh. Satu member hanya bisa
            membuat satu pre-order per produk dan ukuran, dengan jumlah bisa
            lebih dari satu pcs.
          </p>
        </section>
        <section>
          <h2>5. Pengiriman</h2>
          <p>
            Barang dikirim dari Cimahi, Jawa Barat. Pesanan masuk setelah pukul
            14.00 WIB dikirim keesokan harinya; hari libur diproses pada hari
            kerja berikutnya. Estimasi waktu pengiriman mengikuti kurir dan zona
            tujuan.
          </p>
        </section>
        <section>
          <h2>6. Member & review</h2>
          <p>
            Member mendapat nomor urut dan potongan 50% ongkir. Review hanya
            bisa dikirim oleh member, maksimal satu review per produk, dan baru
            tampil setelah disetujui admin. Review yang disetujui memberi
            potongan ongkir 100% untuk pesanan berikutnya.
          </p>
        </section>
        <section>
          <h2>7. Perubahan ketentuan</h2>
          <p>
            Ketentuan dapat diperbarui sewaktu-waktu. Perubahan berlaku untuk
            pesanan yang dibuat setelah tanggal pembaruan.
          </p>
        </section>
      </div>

      <div className="legal-nav">
        <Link href="/privacy">Kebijakan Privasi &rarr;</Link>
        <Link href="/">Kembali ke home</Link>
      </div>
    </div>
  );
}
