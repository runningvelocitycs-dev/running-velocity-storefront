"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchGroupedProductBySlug,
  fetchProductBySlug,
} from "@/lib/db-products";
import type { GroupedProduct, Product } from "@/lib/products";
import { ProductDetail } from "./product-detail";

export function ProductPageLoader({
  slug,
  fallbackGroup,
  fallbackProduct,
}: {
  slug: string;
  fallbackGroup: GroupedProduct | null;
  fallbackProduct: Product | null;
}) {
  const [group, setGroup] = useState<GroupedProduct | null>(fallbackGroup);
  const [product, setProduct] = useState<Product | null>(fallbackProduct);

  useEffect(() => {
    let active = true;
    fetchGroupedProductBySlug(slug).then((liveGroup) => {
      if (!active) return;
      if (liveGroup) {
        setGroup(liveGroup);
        setProduct(null);
        return;
      }
      fetchProductBySlug(slug).then((liveProduct) => {
        if (!active) return;
        if (liveProduct) {
          setProduct(liveProduct);
          setGroup(null);
        }
      });
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (!group && !product) {
    return (
      <div className="container detail-page">
        <div className="order-placeholder">
          <p>Produk tidak ditemukan.</p>
          <Link href="/#shop">Kembali ke koleksi</Link>
        </div>
      </div>
    );
  }

  return (
    <ProductDetail
      product={product ?? group!.variants[0]}
      variants={group?.variants}
      groupedName={group?.name}
    />
  );
}
