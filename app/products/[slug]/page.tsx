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
  const group = getGroupedProduct(slug);
  const product = getProduct(slug);
  const detail = group ?? product;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://runningvelocity.com";
  const schema = detail
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: detail.name,
        description: detail.description.split("\n\n")[0],
        image: detail.images.slice(0, 3).map((src) => `${siteUrl}${src}`),
        brand: { "@type": "Brand", name: "Running Velocity" },
        offers: {
          "@type": "Offer",
          price: detail.price,
          priceCurrency: "IDR",
          availability: "https://schema.org/InStock",
          url: `${siteUrl}/products/${slug}`,
        },
      }
    : null;

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      <ProductPageLoader
        slug={slug}
        fallbackGroup={group ?? null}
        fallbackProduct={product ?? null}
      />
    </>
  );
}
