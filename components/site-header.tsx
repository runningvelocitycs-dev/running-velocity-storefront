"use client";

import Link from "next/link";
import { useCart } from "./cart-provider";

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

export function SiteHeader() {
  const { count, openCart } = useCart();

  return (
    <header className="y-header">
      <div className="container y-header-inner">
        <Link href="/" className="y-brand" aria-label="Running Velocity home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-dark.png" alt="Running Velocity" className="brand-logo" />
        </Link>

        <nav className="y-nav" aria-label="Navigasi utama">
          <Link href="/#shop">Koleksi</Link>
          <Link href="/#cara">Cara beli</Link>
          <Link href="/member">Member</Link>
          <Link href="/orders">Cek pesanan</Link>
          <Link href="/preorder-data">Pre-order</Link>
          <Link href="/about">Tentang</Link>
          <Link href="/contact">Kontak</Link>
          <Link href="/faq">FAQ</Link>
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
        </div>
      </div>
    </header>
  );
}
