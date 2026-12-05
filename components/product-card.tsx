"use client";

import Link from "next/link";
import { formatIDR } from "@/lib/format";
import { hasWidePreview, type GroupedProduct, type Product } from "@/lib/products";

type CardProduct = Product | GroupedProduct;

export function ProductCard({ product }: { product: CardProduct }) {
  const variants = "variants" in product ? product.variants : undefined;
  const short = variants?.find((item) => item.sleeve === "Lengan Pendek");
  const long = variants?.find((item) => item.sleeve === "Lengan Panjang");
  const hasCombo = Boolean(short && long);
  const maxPrice = hasCombo ? Math.max(short!.price, long!.price) : product.price;

  return (
    <article className="y-card">
      <Link
        href={`/products/${product.slug}`}
        className={`y-card-media ${hasWidePreview(product) ? "wide" : ""}`}
      >
        {hasCombo ? (
          <span className="y-card-combo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={short!.images[0]} alt={`${product.name} lengan pendek`} loading="lazy" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={long!.images[0]} alt={`${product.name} lengan panjang`} loading="lazy" />
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.images[0]} alt={product.name} loading="lazy" />
        )}
        <span className="y-card-badge">
          {hasCombo ? "Pendek + Panjang" : product.category}
        </span>
        <span className="y-card-arrow" aria-hidden="true">
          &nearr;
        </span>
      </Link>

      <div className="y-card-body">
        <div className="y-card-color">
          <span className="y-dot" style={{ backgroundColor: product.colorHex }} />
          {product.article} &middot; {product.color}
        </div>
        <Link href={`/products/${product.slug}`} className="y-card-name">
          {product.name}
        </Link>
        <p className="y-card-price">
          {formatIDR(product.price)}
          {hasCombo && <span> &ndash; {formatIDR(maxPrice)}</span>}
        </p>
        {hasCombo && (
          <p className="y-card-variant-note">Pilih lengan &amp; ukuran di halaman produk</p>
        )}
      </div>
    </article>
  );
}
