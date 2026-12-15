"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cart-provider";
import { SHOPEE_URL } from "@/lib/links";

function BagIcon() {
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
      <path d="M6 7h12l1 13H5L6 7Z" />
      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

const navLinks = [
  { href: "/#shop", label: "Koleksi" },
  { href: "/#cara", label: "Cara beli" },
  { href: "/member", label: "Member" },
  { href: "/orders", label: "Cek pesanan" },
  { href: "/preorder-data", label: "Pre-order" },
  { href: "/about", label: "Tentang" },
  { href: "/contact", label: "Kontak" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  const { count, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="y-header">
      <div className="container y-header-inner">
        <Link href="/" className="y-brand" aria-label="Running Velocity home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-dark.png" alt="Running Velocity" className="brand-logo" />
        </Link>

        <nav className="y-nav" aria-label="Navigasi utama">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="y-header-actions">
          <a
            className="y-wa"
            href="https://wa.me/628996979955"
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat WA
          </a>
          <a
            className="y-help"
            href={SHOPEE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Shopee
          </a>
          <Link href="/orders" className="y-help">
            Bantuan
          </Link>
          <button
            type="button"
            className="y-cart"
            onClick={openCart}
            aria-label={`Buka keranjang, ${count} item`}
          >
            <BagIcon />
            <span className="y-cart-count">{count}</span>
          </button>
          <button
            type="button"
            className="y-menu-btn"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={menuOpen ? "open" : ""} aria-hidden="true" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="y-mobile-nav" aria-label="Navigasi seluler">
          <div className="container">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://wa.me/628996979955"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              Chat WhatsApp
            </a>
            <a
              href={SHOPEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              Shopee: runningvelocity
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
