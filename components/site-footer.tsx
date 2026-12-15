import Link from "next/link";
import { SHOPEE_URL } from "@/lib/links";

function ShopeeIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 8h15l-1.2 11.2a2 2 0 0 1-2 1.8H7.7a2 2 0 0 1-2-1.8L4.5 8Z" />
      <path d="M9 9V6.5a3 3 0 0 1 6 0V9" />
      <path d="M10 13h4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.2 3.5h3l1.4 3.6-1.9 1.6a12.5 12.5 0 0 0 6.6 6.6l1.6-1.9 3.6 1.4v3c0 1.3-1.1 2.4-2.4 2.3C10.6 19.4 4.6 13.4 3.9 5.9 3.8 4.6 4.9 3.5 6.2 3.5Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.8-.4-1.7-1.4-2.4-2.3-.2-.2-.4-.5-.6-.8-.1-.3 0-.5.1-.6l.4-.5c.1-.1.2-.3.3-.5v-.4c-.1-.2-.5-1.3-.7-1.7-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.6 4 3.6 2.4 1 2.7.8 3.2.8.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.6 3c.35 2.06 1.6 3.4 3.9 3.55v3.04c-1.4.08-2.64-.3-3.9-1.03v5.98c0 4.2-3.1 6.46-6.05 6.46C7.4 21 4.5 18.5 4.5 14.9c0-3.9 3.14-6.2 6.9-5.72v3.16c-.4-.12-.8-.18-1.2-.14-1.5.14-2.5 1.18-2.4 2.6.1 1.4 1.2 2.3 2.55 2.18 1.3-.1 2.05-1 2.05-2.5V3h4.2Z" />
    </svg>
  );
}

const columns = [
  {
    title: "Koleksi",
    links: [
      { label: "Semua produk", href: "/#shop" },
      { label: "Timeless Stone", href: "/?article=Timeless%20Stone#shop" },
      { label: "Olive Army", href: "/?article=Olive%20Army#shop" },
      { label: "Pre-order", href: "/preorder-data" },
      { label: "Daftar pembeli PO", href: "/preorder-data#daftar-po" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { label: "Cek pesanan", href: "/orders" },
      { label: "Cek pre-order", href: "/preorder-data" },
      { label: "Kontak", href: "/contact" },
      { label: "FAQ", href: "/faq" },
      { label: "Cara beli", href: "/#cara" },
      { label: "Panduan ukuran", href: "/products/timeless-stone-pria" },
    ],
  },
  {
    title: "Tentang RV",
    links: [
      { label: "Tentang kami", href: "/about" },
      { label: "Cara kerja", href: "/about#cerita" },
      { label: "Kebijakan privasi", href: "/privacy" },
      { label: "Syarat & ketentuan", href: "/terms" },
      { label: "Member", href: "/member" },
      { label: "Shopee: runningvelocity", href: SHOPEE_URL },
      { label: "Instagram", href: "https://www.instagram.com/runningvelocity/" },
      { label: "TikTok", href: "https://www.tiktok.com/@runningvelocity" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="y-footer" id="kontak">
      <div className="container y-footer-grid">
        <div className="y-footer-brand">
          <Link href="/" aria-label="Running Velocity home" className="y-footer-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-light.png" alt="Running Velocity" />
          </Link>

          <p className="y-footer-tagline">
            Performance running wear untuk pelari yang serius soal kenyamanan.
          </p>

          <a className="y-footer-contact" href="mailto:runningvelocity.cs@gmail.com">
            <span className="y-footer-icon">
              <MailIcon />
            </span>
            <span className="y-footer-contact-text">
              <span className="y-footer-contact-label">Email</span>
              <span className="y-footer-contact-value">runningvelocity.cs@gmail.com</span>
            </span>
          </a>

          <a className="y-footer-contact" href="tel:+628996979955">
            <span className="y-footer-icon">
              <PhoneIcon />
            </span>
            <span className="y-footer-contact-text">
              <span className="y-footer-contact-label">Telepon</span>
              <span className="y-footer-contact-value">0899 6979 955</span>
            </span>
          </a>

          <a
            className="y-footer-contact"
            href={SHOPEE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="y-footer-icon">
              <ShopeeIcon />
            </span>
            <span className="y-footer-contact-text">
              <span className="y-footer-contact-label">Marketplace</span>
              <span className="y-footer-contact-value">runningvelocity</span>
            </span>
          </a>

          <p className="y-footer-social-title">Media sosial</p>
          <div className="y-footer-social" aria-label="Media sosial Running Velocity">
            <a
              href="https://wa.me/628996979955"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Running Velocity"
            >
              <WhatsAppIcon />
            </a>
            <a
              href={SHOPEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Shopee Running Velocity"
            >
              <ShopeeIcon />
            </a>
            <a
              href="https://www.instagram.com/runningvelocity/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Running Velocity"
            >
              <InstagramIcon />
            </a>
            <a
              href="https://www.tiktok.com/@runningvelocity"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok Running Velocity"
            >
              <TikTokIcon />
            </a>
          </div>
        </div>

        <nav className="y-footer-nav" aria-label="Tautan footer">
          {columns.map((column) => (
            <div key={column.title} className="y-footer-col">
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => {
                  const external = link.href.startsWith("http");
                  return (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        {...(external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="container y-footer-bottom">
        <p>&copy; 2026 Running Velocity. Semua hak dilindungi.</p>
        <p className="y-footer-locale">Indonesia &middot; IDR (Rp)</p>
      </div>
    </footer>
  );
}
