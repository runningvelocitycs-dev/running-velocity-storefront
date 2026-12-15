import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { SHOPEE_URL } from "@/lib/links";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi Running Velocity lewat email, telepon, WhatsApp, atau datang langsung ke Cimahi, Jawa Barat.",
};

const channels = [
  {
    label: "Email",
    value: "runningvelocity.cs@gmail.com",
    href: "mailto:runningvelocity.cs@gmail.com",
    note: "Balasan paling cepat untuk pesan panjang & lampiran.",
  },
  {
    label: "WhatsApp",
    value: "0899 6979 955",
    href: "https://wa.me/628996979955",
    note: "Tanya stok, ukuran, atau status pesanan.",
  },
  {
    label: "Telepon",
    value: "0899 6979 955",
    href: "tel:+628996979955",
    note: "Senin–Sabtu, 09.00–17.00 WIB.",
  },
  {
    label: "Marketplace",
    value: "runningvelocity",
    href: SHOPEE_URL,
    note: "Belanja langsung lewat toko resmi kami di Shopee.",
  },
];

export default function ContactPage() {
  return (
    <div className="container simple-page contact-page">
      <div className="page-head">
        <p className="eyebrow">Kontak</p>
        <h1>Ada yang bisa kami bantu?</h1>
        <p>
          Tanya ukuran, cek stok, atau diskusikan kerja sama. Pilih kanal yang
          paling nyaman buat kamu — kami balas secepatnya.
        </p>
      </div>

      <div className="contact-layout">
        <div className="contact-main">
          <div className="contact-channels">
            {channels.map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                className="contact-channel"
                {...(channel.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                <span>{channel.label}</span>
                <strong>{channel.value}</strong>
                <small>{channel.note}</small>
              </a>
            ))}
          </div>

          <div className="contact-address">
            <h2>Alamat & jam operasional</h2>
            <p>
              Jl. Gn. Rahayu Regency, Pasirkaliki, Kec. Cimahi Utara, Kota
              Cimahi, Jawa Barat 40514, Indonesia.
            </p>
            <p>
              Senin–Sabtu · 09.00–17.00 WIB. Pesanan yang masuk setelah pukul
              14.00 WIB dikirim keesokan harinya; hari libur diproses pada hari
              kerja berikutnya.
            </p>
          </div>

          <div className="contact-links">
            <Link href="/orders">Cek pesanan</Link>
            <Link href="/preorder-data">Cek pre-order</Link>
            <Link href="/about">Tentang kami</Link>
          </div>
        </div>

        <div className="contact-aside">
          <h2>Tulis pesan</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
