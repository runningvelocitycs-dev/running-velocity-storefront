import type { MetadataRoute } from "next";
import { groupedProducts, products } from "@/lib/products";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://inspiring-squirrel-35ddd2.netlify.app";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/member",
    "/orders",
    "/preorder-data",
    ...groupedProducts.map((product) => `/products/${product.slug}`),
    ...products.map((product) => `/products/${product.slug}`),
  ];

  return [...new Set(paths)].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
