"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  {
    image: "/products/timeless-stone-pria-pendek-1.png",
    article: "Timeless Stone",
    variant: "Hitam · Lengan pendek",
    href: "/?article=Timeless%20Stone#shop",
  },
  {
    image: "/products/olive-army-pria-pendek-1.png",
    article: "Olive Army",
    variant: "Olive · Lengan pendek",
    href: "/?article=Olive%20Army#shop",
  },
  {
    image: "/products/timeless-stone-pria-panjang-depan.png",
    article: "Timeless Stone",
    variant: "Hitam · Lengan panjang",
    href: "/?article=Timeless%20Stone#shop",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % slides.length),
      6500,
    );
    return () => window.clearInterval(timer);
  }, []);

  const current = slides[active];

  return (
    <section className="rv-hero" id="new">
      <div className="rv-hero-bg" aria-hidden="true">
        {slides.map((slide, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={slide.image}
            src={slide.image}
            alt=""
            className={index === active ? "active" : ""}
            loading={index === 0 ? "eager" : "lazy"}
          />
        ))}
        <span className="rv-hero-shade" />
      </div>

      <div className="container rv-hero-inner">
        <div className="rv-hero-copy">
          <p className="y-pill">
            <span className="y-pill-dot" /> DROP 01 / 2026
          </p>
          <h1>
            LARI TANPA
            <br />
            <span>DRAMA.</span>
          </h1>
          <p className="y-hero-desc">
            Dua artikel, empat produk. Pilih lengan, pilih ukuran, langsung lari.
            Sisanya biar kaki yang bicara.
          </p>
          <div className="y-hero-actions">
            <Link href="#shop" className="y-btn y-btn-dark">
              Pilih jersey <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link href="#cara" className="y-btn y-btn-ghost">
              Gimana caranya?
            </Link>
          </div>

          <div className="y-hero-stats">
            <div>
              <strong>02</strong>
              <span>artikel</span>
            </div>
            <div>
              <strong>04</strong>
              <span>produk</span>
            </div>
            <div>
              <strong>04</strong>
              <span>ukuran</span>
            </div>
          </div>
        </div>

        <div className="rv-hero-article" aria-live="polite">
          <span className="rv-hero-article-label">Koleksi pilihan</span>
          <strong>{current.article}</strong>
          <small>{current.variant}</small>
          <Link href={current.href} className="rv-hero-shop">
            Shop <span aria-hidden="true">&rarr;</span>
          </Link>
          <div className="rv-hero-dots" aria-label="Slide koleksi">
            {slides.map((slide, index) => (
              <button
                key={slide.image}
                type="button"
                className={index === active ? "active" : ""}
                aria-label={`Tampilkan ${slide.article} ${slide.variant}`}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
