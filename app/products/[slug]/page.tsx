import type { Metadata } from "next";
import { ProductPageLoader } from "@/components/product-page-loader";
import {
  getGroupedProduct,
  getProduct,
  groupedProducts,
  products,
} from "@/lib/products";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [
    ...products.map((product) => ({ slug: product.slug })),
    ...groupedProducts.map((product) => ({ slug: product.slug })),
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const group = getGroupedProduct(slug);
  const product = getProduct(slug);
  const name = group?.name ?? product?.name;
  const detail = group ?? product;
  if (!name || !detail) {
    return { title: "Produk tidak ditemukan - Running Velocity" };
  }
  const description = detail.description.split("\n\n")[0].slice(0, 155);
  return {
    title: `${name} - Running Velocity`,
    description,
    openGraph: {
      title: `${name} - Running Velocity`,
      description,
      images: detail.images.slice(0, 1),
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  return (
    <ProductPageLoader
      slug={slug}
      fallbackGroup={getGroupedProduct(slug) ?? null}
      fallbackProduct={getProduct(slug) ?? null}
    />
  );
}
