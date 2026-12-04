"use client";

import { useEffect, useState } from "react";
import { products as demoProducts, type Product } from "@/lib/products";
import { fetchProducts } from "@/lib/db-products";
import { ProductGrid } from "./product-grid";

export function CatalogGrid() {
  const [products, setProducts] = useState<Product[]>(demoProducts);

  useEffect(() => {
    fetchProducts().then((items) => {
      if (items.length) setProducts(items);
    });
  }, []);

  return <ProductGrid products={products} />;
}
