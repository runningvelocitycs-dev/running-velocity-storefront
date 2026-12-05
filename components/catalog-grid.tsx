"use client";

import { Suspense, useEffect, useState } from "react";
import {
  groupProducts,
  products as demoProducts,
  type Product,
} from "@/lib/products";
import { fetchProducts } from "@/lib/db-products";
import { ProductGrid } from "./product-grid";

export function CatalogGrid() {
  const [products, setProducts] = useState<Product[]>(groupProducts(demoProducts));

  useEffect(() => {
    fetchProducts().then((items) => {
      if (items.length) setProducts(groupProducts(items));
    });
  }, []);

  return (
    <Suspense fallback={<div className="y-grid" />}>
      <ProductGrid products={products} />
    </Suspense>
  );
}
