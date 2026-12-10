import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";
import { CartDrawer } from "@/components/cart-drawer";
import { SiteFooter } from "@/components/site-footer";
import { AnalyticsTracker } from "@/components/analytics-tracker";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://inspiring-squirrel-35ddd2.netlify.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Running Velocity — Performance Running Wear",
    template: "%s | Running Velocity",
  },
  description:
    "Jersey lari Running Velocity: Timeless Stone dan Olive Army, lengan pendek & panjang. Bisa pre-order, kirim ke seluruh Indonesia, bayar dengan QRIS.",
  keywords: [
    "Running Velocity",
    "jersey lari",
    "baju olahraga",
    "Timeless Stone",
    "Olive Army",
    "running jersey Indonesia",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Running Velocity",
    title: "Running Velocity — Performance Running Wear",
    description:
      "Jersey lari nyaman untuk pelari Indonesia. Dua artikel, empat produk, pilih lengan dan ukuran.",
    images: ["/products/timeless-stone-hero.jpg"],
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <CartProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
          <CartDrawer />
          <AnalyticsTracker />
          <a
            className="rv-wa-float"
            href="https://wa.me/628996979955"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat WhatsApp dengan Running Velocity"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.4c-.3.8-1.6 1.5-2.2 1.6-.6.1-1.2.2-3.8-.8-3.2-1.3-5.2-4.6-5.4-4.8-.1-.2-1.3-1.7-1.3-3.2 0-1.6.8-2.4 1.1-2.7.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5l1 2.3c.1.2.1.4 0 .6l-.5.7c-.2.2-.3.4-.1.7.2.3.8 1.3 1.8 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.2.5.2.7-.1l.9-1c.2-.3.4-.2.7-.1l2.2 1.1c.3.1.5.2.6.4.1.2.1.8-.2 1.6Z" />
            </svg>
          </a>
        </CartProvider>
      </body>
    </html>
  );
}
