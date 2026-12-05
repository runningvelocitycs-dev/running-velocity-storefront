"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { articleFilters, modelFilters, type Product } from "@/lib/products";
import { ProductCard } from "./product-card";

export function ProductGrid({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const [activeArticle, setActiveArticle] = useState("All");
  const [activeModel, setActiveModel] = useState("All");

  useEffect(() => {
    const article = params.get("article");
    if (article && articleFilters.some((item) => item.name === article)) {
      setActiveArticle(article);
    }
  }, [params]);

  const visible = products.filter((product) => {
    const matchArticle =
      activeArticle === "All" || product.article === activeArticle;
    const matchModel =
      activeModel === "All" ||
      product.gender === activeModel ||
      product.sleeve === activeModel;
    return matchArticle && matchModel;
  });

  return (
    <section id="shop" className="y-shop">
      <div className="container">
        <div className="y-section-top y-shop-head">
          <div>
            <p className="y-eyebrow">Koleksi</p>
            <h2>Pilih yang paling kamu.</h2>
          </div>
          <p className="y-count">
            Menampilkan <strong>{visible.length}</strong> dari {products.length} produk
          </p>
        </div>

        <div className="y-filters">
          <div className="y-filter-group">
            <span className="y-filter-label">Artikel</span>
            <div className="y-chips" role="group" aria-label="Filter artikel">
              <button
                type="button"
                className={`y-chip ${activeArticle === "All" ? "active" : ""}`}
                aria-pressed={activeArticle === "All"}
                onClick={() => setActiveArticle("All")}
              >
                Semua
              </button>
              {articleFilters.map((article) => (
                <button
                  key={article.name}
                  type="button"
                  className={`y-chip ${activeArticle === article.name ? "active" : ""}`}
                  aria-pressed={activeArticle === article.name}
                  onClick={() => setActiveArticle(article.name)}
                >
                  <span className="y-dot" style={{ backgroundColor: article.hex }} />
                  {article.name}
                </button>
              ))}
            </div>
          </div>

          <div className="y-filter-group">
            <span className="y-filter-label">Model</span>
            <div className="y-chips" role="group" aria-label="Filter model">
              <button
                type="button"
                className={`y-chip ${activeModel === "All" ? "active" : ""}`}
                aria-pressed={activeModel === "All"}
                onClick={() => setActiveModel("All")}
              >
                Semua
              </button>
              {modelFilters.map((model) => (
                <button
                  key={model}
                  type="button"
                  className={`y-chip ${activeModel === model ? "active" : ""}`}
                  aria-pressed={activeModel === model}
                  onClick={() => setActiveModel(model)}
                >
                  {model}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="y-grid">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
