import type { MetadataRoute } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://inspiring-squirrel-35ddd2.netlify.app";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/checkout", "/orders", "/invoices"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
