"use client";

import Link from "next/link";
import { formatIDR } from "@/lib/format";
import { hasWidePreview, type Product } from "@/lib/products";
import { useCart } from "./cart-provider";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();

  return (
    <article className="y-card">
      <Link
        href={`/products/${product.slug}`}
        className={`y-card-media ${hasWidePreview(product) ? "wide" : ""}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.images[0]} alt={product.name} loading="lazy" />
        <span className="y-card-badge">{product.category}</span>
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
        <p className="y-card-price">{formatIDR(product.price)}</p>

        <div className="y-sizes" aria-label={`Pilih ukuran ${product.name}`}>
          {product.sizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => add(product, size)}
              aria-label={`Tambah ${product.name} ukuran ${size}`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
