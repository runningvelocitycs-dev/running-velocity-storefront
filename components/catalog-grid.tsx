"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import {
  groupProducts,
  products as demoProducts,
  type Product,
  type Size,
} from "@/lib/products";
import { fetchProducts } from "@/lib/db-products";
import { ProductGrid } from "./product-grid";

export function CatalogGrid() {
  const [products, setProducts] = useState<Product[]>(groupProducts(demoProducts));
  const [query, setQuery] = useState("");
  const [article, setArticle] = useState("");
  const [sleeve, setSleeve] = useState("");
  const [size, setSize] = useState("");

  useEffect(() => {
    fetchProducts().then((items) => {
      if (items.length) setProducts(groupProducts(items));
    });
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (
        needle &&
        !`${product.name} ${product.article} ${product.gender} ${product.sleeve}`
          .toLowerCase()
          .includes(needle)
      ) {
        return false;
      }
      if (article && product.article !== article) return false;
      if (sleeve && product.sleeve !== sleeve) return false;
      if (size && !product.sizes.includes(size as Size)) return false;
      return true;
    });
  }, [products, query, article, sleeve, size]);

  return (
    <>
      <div className="catalog-filters">
        <label>
          Cari produk
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nama atau artikel"
          />
        </label>
        <label>
          Artikel
          <select
            value={article}
            onChange={(event) => setArticle(event.target.value)}
          >
            <option value="">Semua artikel</option>
            <option value="Timeless Stone">Timeless Stone</option>
            <option value="Olive Army">Olive Army</option>
          </select>
        </label>
        <label>
          Lengan
          <select
            value={sleeve}
            onChange={(event) => setSleeve(event.target.value)}
          >
            <option value="">Semua lengan</option>
            <option value="Lengan Pendek">Lengan Pendek</option>
            <option value="Lengan Panjang">Lengan Panjang</option>
          </select>
        </label>
        <label>
          Ukuran
          <select value={size} onChange={(event) => setSize(event.target.value)}>
            <option value="">Semua ukuran</option>
            {["S", "M", "L", "XL", "XXL"].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <span className="catalog-count">{filtered.length} produk</span>
        {(query || article || sleeve || size) && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setArticle("");
              setSleeve("");
              setSize("");
            }}
          >
            Reset filter
          </button>
        )}
      </div>
      <Suspense fallback={<div className="y-grid" />}>
        <ProductGrid products={filtered} />
      </Suspense>
    </>
  );
}
