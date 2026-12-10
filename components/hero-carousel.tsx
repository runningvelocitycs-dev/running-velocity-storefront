"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type HeroSlide = {
  image: string;
  alt: string;
  article: string;
  variant: string;
  href: string;
  tone?: "portrait" | "studio" | "dark";
  panorama?: boolean;
};

const timelessProduct: HeroSlide = {
  image: "/products/timeless-stone-hero.webp",
  alt: "Jersey Timeless Stone hitam lengan pendek",
  article: "Timeless Stone",
  variant: "Hitam · Lengan pendek",
  href: "/?article=Timeless%20Stone#shop",
};

const timelessModelsWide: HeroSlide = {
  image: "/products/timeless-stone-models-wide.webp",
  alt: "Model pria dan wanita memakai jersey Timeless Stone hitam",
  article: "Timeless Stone",
  variant: "Hitam · Lengan pendek & panjang",
  href: "/?article=Timeless%20Stone#shop",
  tone: "studio",
  panorama: true,
};

const timelessModelOne: HeroSlide = {
  image: "/products/timeless-stone-models-1.webp",
  alt: "Model pria dan wanita memakai jersey Timeless Stone hitam",
  article: "Timeless Stone",
  variant: "Hitam · Lengan pendek & panjang",
  href: "/?article=Timeless%20Stone#shop",
  tone: "portrait",
};

const timelessModelTwo: HeroSlide = {
  image: "/products/timeless-stone-models-2.webp",
  alt: "Model pria dan wanita memakai jersey Timeless Stone hitam",
  article: "Timeless Stone",
  variant: "Hitam · Lengan pendek & panjang",
  href: "/?article=Timeless%20Stone#shop",
  tone: "portrait",
};

const timelessModelsWide2: HeroSlide = {
  image: "/products/timeless-stone-models-wide-2.webp",
  alt: "Model pria dan wanita memakai jersey Timeless Stone hitam",
  article: "Timeless Stone",
  variant: "Hitam · Lengan pendek & panjang",
  href: "/?article=Timeless%20Stone#shop",
  tone: "studio",
  panorama: true,
};

const timelessModelThree: HeroSlide = {
  image: "/products/timeless-stone-models-3.webp",
  alt: "Model pria dan wanita memakai jersey Timeless Stone hitam",
  article: "Timeless Stone",
  variant: "Hitam · Lengan pendek & panjang",
  href: "/?article=Timeless%20Stone#shop",
  tone: "portrait",
};

const timelessModelFour: HeroSlide = {
  image: "/products/timeless-stone-models-4.webp",
  alt: "Model pria dan wanita memakai jersey Timeless Stone hitam",
  article: "Timeless Stone",
  variant: "Hitam · Lengan pendek & panjang",
  href: "/?article=Timeless%20Stone#shop",
  tone: "portrait",
};

const oliveArmy: HeroSlide = {
  image: "/products/olive-army-hero.webp",
  alt: "Jersey Olive Army olive lengan pendek",
  article: "Olive Army",
  variant: "Olive · Lengan pendek",
  href: "/?article=Olive%20Army#shop",
};

const oliveArmyModelsWide: HeroSlide = {
  image: "/products/olive-army-models-wide.webp",
  alt: "Model pria dan wanita memakai jersey Olive Army di studio",
  article: "Olive Army",
  variant: "Olive · Lengan pendek & panjang",
  href: "/?article=Olive%20Army#shop",
  tone: "dark",
  panorama: true,
};

const oliveArmyModel: HeroSlide = {
  image: "/products/olive-army-models-1.webp",
  alt: "Model pria dan wanita memakai jersey Olive Army di studio",
  article: "Olive Army",
  variant: "Olive · Lengan pendek & panjang",
  href: "/?article=Olive%20Army#shop",
  tone: "dark",
};

const oliveArmyModelsWide2: HeroSlide = {
  image: "/products/olive-army-models-wide-2.webp",
  alt: "Model pria dan wanita memakai jersey Olive Army di studio",
  article: "Olive Army",
  variant: "Olive · Lengan pendek & panjang",
  href: "/?article=Olive%20Army#shop",
  tone: "dark",
  panorama: true,
};

const oliveArmyModel2: HeroSlide = {
  image: "/products/olive-army-models-2.webp",
  alt: "Model pria dan wanita memakai jersey Olive Army di studio",
  article: "Olive Army",
  variant: "Olive · Lengan pendek & panjang",
  href: "/?article=Olive%20Army#shop",
  tone: "dark",
};

const oliveArmyModel3: HeroSlide = {
  image: "/products/olive-army-models-3.webp",
  alt: "Model pria dan wanita memakai jersey Olive Army di studio",
  article: "Olive Army",
  variant: "Olive · Lengan pendek & panjang",
  href: "/?article=Olive%20Army#shop",
  tone: "dark",
};

const oliveArmyModel4: HeroSlide = {
  image: "/products/olive-army-models-4.webp",
  alt: "Model pria dan wanita memakai jersey Olive Army di studio",
  article: "Olive Army",
  variant: "Olive · Lengan pendek & panjang",
  href: "/?article=Olive%20Army#shop",
  tone: "dark",
};

const wideSlides: HeroSlide[] = [
  timelessProduct,
  timelessModelsWide,
  timelessModelsWide2,
  oliveArmy,
  oliveArmyModelsWide,
  oliveArmyModelsWide2,
];
const narrowSlides: HeroSlide[] = [
  timelessProduct,
  timelessModelOne,
  timelessModelTwo,
  timelessModelThree,
  timelessModelFour,
  oliveArmy,
  oliveArmyModel,
  oliveArmyModel2,
  oliveArmyModel3,
  oliveArmyModel4,
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    const sync = () => {
      setIsWide(query.matches);
      setActive(0);
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const slides = isWide ? wideSlides : narrowSlides;

  useEffect(() => {
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % slides.length),
      7000,
    );
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const current = slides[active] ?? slides[0];
  const goPrev = () =>
    setActive((index) => (index - 1 + slides.length) % slides.length);
  const goNext = () => setActive((index) => (index + 1) % slides.length);

  return (
    <section className="rv-hero" id="new">
      <div className="rv-hero-bg" aria-hidden="true">
        {slides.map((slide, index) => (
          <div
            key={slide.image}
            className={`rv-hero-slide${index === active ? " active" : ""}${
              slide.tone ? ` is-${slide.tone}` : ""
            }${slide.panorama ? " is-panorama" : ""}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt=""
              className="rv-hero-blur"
              loading={index === 0 ? "eager" : "lazy"}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt=""
              className="rv-hero-main"
              loading={index === 0 ? "eager" : "lazy"}
            />
          </div>
        ))}
      </div>

      <div className="container rv-hero-inner">
        <p className="y-pill rv-hero-pill">
          <span className="y-pill-dot" /> DROP 01 / 2026
        </p>

        <span className="rv-hero-badge" aria-hidden="true">
          READY
          <br />
          TO RUN
        </span>

        <div className="rv-hero-panel" aria-live="polite">
          <span className="rv-hero-article-label">Koleksi pilihan</span>
          <strong>{current.article}</strong>
          <small>{current.variant}</small>
          <div className="rv-hero-panel-actions">
            <Link href={current.href} className="rv-hero-shop">
              Shop <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link href="#cara" className="rv-hero-link">
              Gimana caranya?
            </Link>
          </div>
        </div>

        <div className="rv-hero-arrows" aria-label="Navigasi slide">
          <button
            type="button"
            className="rv-hero-arrow prev"
            onClick={goPrev}
            aria-label="Slide sebelumnya"
          >
            &#8249;
          </button>
          <button
            type="button"
            className="rv-hero-arrow next"
            onClick={goNext}
            aria-label="Slide berikutnya"
          >
            &#8250;
          </button>
        </div>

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
    </section>
  );
}
