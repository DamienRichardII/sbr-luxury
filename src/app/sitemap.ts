import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { siteConfig } from "@/data/site";

const staticPaths = ["", "/femme", "/homme", "/sacs", "/chaussures", "/vetements", "/accessoires", "/best-sellers", "/promotions", "/contact", "/faq", "/notre-histoire", "/livraison", "/retours", "/cgv", "/confidentialite"];
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getCatalog();
  return [...staticPaths, ...products.map((p) => `/produit/${p.slug}`)].map((p) => ({ url: `${siteConfig.url}${p}`, changeFrequency: "weekly" as const }));
}
