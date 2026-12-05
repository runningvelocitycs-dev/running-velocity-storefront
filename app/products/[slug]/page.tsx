import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";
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
  return {
    title: name ? `${name} - Running Velocity` : "Produk tidak ditemukan",
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const group = getGroupedProduct(slug);
  if (group) {
    return (
      <ProductDetail
        product={group.variants[0]}
        variants={group.variants}
        groupedName={group.name}
      />
    );
  }

  const product = getProduct(slug);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
