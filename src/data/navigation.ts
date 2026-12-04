import { categories } from "./categories";
import type { Product } from "@/types";

export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

const typesFor = (products: Product[], slug: string) =>
  Array.from(new Set(products.filter((p) => p.category === slug).map((p) => p.type)));

const catChildren = (products: Product[], slug: string) => [
  { label: "Tout voir", href: `/${slug}` },
  ...typesFor(products, slug).map((t) => ({ label: t, href: `/${slug}?type=${encodeURIComponent(t)}` })),
];

const genderChildren = (g: "femme" | "homme") =>
  categories
    .filter((c) => c.slug !== "best-sellers")
    .map((c) => ({ label: c.name, href: `/${g}?categorie=${c.slug}` }));

/** Menu principal : les sous-catégories viennent du catalogue réel. */
export const buildMainNav = (products: Product[]): NavItem[] => [
  { label: "Accueil", href: "/" },
  { label: "Femme", href: "/femme", children: genderChildren("femme") },
  { label: "Homme", href: "/homme", children: genderChildren("homme") },
  { label: "Sacs", href: "/sacs", children: catChildren(products, "sacs") },
  { label: "Chaussures", href: "/chaussures", children: catChildren(products, "chaussures") },
  { label: "Vêtements", href: "/vetements", children: catChildren(products, "vetements") },
  { label: "Accessoires", href: "/accessoires", children: catChildren(products, "accessoires") },
  { label: "Best Sellers", href: "/best-sellers" },
  { label: "Promos", href: "/promotions" },
];

export const footerLinks = {
  useful: [
    { label: "Notre histoire", href: "/notre-histoire" },
    { label: "FAQ", href: "/faq" },
    { label: "CGV", href: "/cgv" },
    { label: "Politique de retour", href: "/retours" },
    { label: "Contact", href: "/contact" },
  ],
  help: [
    { label: "Suivi de commande", href: "/compte" },
    { label: "Paiement", href: "/faq#paiement" },
    { label: "Livraison", href: "/livraison" },
    { label: "Service client", href: "/contact" },
    { label: "Précommande", href: "/contact#precommande" },
  ],
  legal: [{ label: "Confidentialité", href: "/confidentialite" }],
};
