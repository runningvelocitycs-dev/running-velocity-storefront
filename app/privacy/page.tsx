import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Bagaimana Running Velocity mengumpulkan, menggunakan, dan menjaga data pribadi pembeli.",
};

export default function PrivacyPage() {
  return (
    <div className="container simple-page legal-page">
      <div className="page-head">
        <p className="eyebrow">Legal</p>
        <h1>Kebijakan Privasi</h1>
        <p>Terakhir diperbarui: 12 Desember 2026.</p>
      </div>

      <div className="legal-body">
        <section>
          <h2>1. Data yang kami kumpulkan</h2>
          <p>
            Saat kamu membuat akun member, melakukan pre-order, atau checkout,
            kami menyimpan nama lengkap, email, nomor HP, alamat pengiriman,
            serta rincian pesanan. Data pembayaran diproses melalui QRIS Bank
            Blu; kami tidak menyimpan nomor kartu atau kode rahasia perbankan.
          </p>
        </section>
        <section>
          <h2>2. Tujuan penggunaan</h2>
          <p>
            Data dipakai untuk memproses dan mengirim pesanan, mengabari status
            pre-order, memverifikasi pembayaran, menerbitkan invoice, serta
            memberikan manfaat member seperti potongan ongkir. Foto review yang
            kamu kirim hanya tampil setelah disetujui admin.
          </p>
        </section>
        <section>
          <h2>3. Penyimpanan & keamanan</h2>
          <p>
            Data disimpan di database Supabase dengan pembatasan akses
            (row-level security). Hanya admin yang dapat melihat data internal.
            Daftar pre-order publik sengaja tidak menampilkan email, nomor HP,
            atau alamat pembeli.
          </p>
        </section>
        <section>
          <h2>4. Pengiriman notifikasi</h2>
          <p>
           Kami dapat mengirim pengingat pembayaran pre-order lewat email dan
            WhatsApp ke kontak yang kamu daftarkan. Pesan dikirim setelah kuota
            produksi tercapai atau ketika admin perlu mengonfirmasi pesanan.
          </p>
        </section>
        <section>
          <h2>5. Hak kamu</h2>
          <p>
            Kamu bisa meminta perubahan atau penghapusan data akun dengan
            menghubungi kami lewat halaman Kontak. Riwayat pesanan yang sudah
            diproses tetap disimpan sewajarnya untuk keperluan administrasi dan
            pembukuan.
          </p>
        </section>
        <section>
          <h2>6. Kontak</h2>
          <p>
            Pertanyaan privasi:{" "}
            <a href="mailto:runningvelocity.cs@gmail.com">
              runningvelocity.cs@gmail.com
            </a>{" "}
            atau WhatsApp 0899 6979 955.
          </p>
        </section>
      </div>

      <div className="legal-nav">
        <Link href="/terms">Syarat & Ketentuan &rarr;</Link>
        <Link href="/">Kembali ke home</Link>
      </div>
    </div>
  );
}
