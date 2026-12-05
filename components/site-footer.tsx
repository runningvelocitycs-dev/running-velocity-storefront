import Link from "next/link";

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

export function SiteFooter() {
  return (
    <footer className="y-footer" id="kontak">
      <div className="container">
        <div className="y-footer-contact">
          <Link href="/" aria-label="Running Velocity home" className="y-contact-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-light.png" alt="Running Velocity" className="footer-logo" />
          </Link>

          <a className="y-contact-email" href="mailto:runningvelocity.cs@gmail.com">
            runningvelocity.cs@gmail.com
          </a>

          <a className="y-contact-phone" href="tel:+628996979955">
            0899 6979 955
          </a>

          <div className="y-contact-social" aria-label="Media sosial Running Velocity">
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

        <div className="y-footer-bottom">
          <div className="y-footer-links">
            <Link href="/#shop">Koleksi</Link>
            <Link href="/#cara">Cara beli</Link>
            <Link href="/orders">Cek pesanan</Link>
            <Link href="/preorder-data">Cek pre-order</Link>
            <Link href="/#about">Tentang</Link>
          </div>
          <p>&copy; 2026 Running Velocity. Prototype demo.</p>
        </div>
      </div>
    </footer>
  );
}
