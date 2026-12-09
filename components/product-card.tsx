"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/format";
import { getArticleRating } from "@/lib/reviews";
import { hasWidePreview, type GroupedProduct, type Product } from "@/lib/products";

type CardProduct = Product | GroupedProduct;

export function ProductCard({ product }: { product: CardProduct }) {
  const variants = "variants" in product ? product.variants : undefined;
  const short = variants?.find((item) => item.sleeve === "Lengan Pendek");
  const long = variants?.find((item) => item.sleeve === "Lengan Panjang");
  const hasCombo = Boolean(short && long);
  const maxPrice = hasCombo ? Math.max(short!.price, long!.price) : product.price;
  const [rating, setRating] = useState({ average: 0, count: 0 });

  useEffect(() => {
    getArticleRating(product.article).then(setRating);
  }, [product.article]);

  const stockSources = variants ?? [product];
  const totalStock = stockSources.reduce(
    (sum, item) =>
      sum + Object.values(item.stock).reduce((total, value) => total + (value ?? 0), 0),
    0,
  );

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
          {totalStock === 0
            ? "Pre-order"
            : hasCombo
              ? "Pendek + Panjang"
              : product.category}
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
        {rating.count > 0 && (
          <p className="y-card-rating">
            <span aria-hidden="true">&#9733;</span> {rating.average.toFixed(1)} ·{" "}
            {rating.count} review member
          </p>
        )}
        {totalStock === 0 && (
          <p className="y-card-stock">Stok habis · pre-order dibuka</p>
        )}
        {hasCombo && (
          <p className="y-card-variant-note">Pilih lengan &amp; ukuran di halaman produk</p>
        )}
      </div>
    </article>
  );
}
