import type { CategorySlug, Gender, Product } from "@/types";

/** Ligne telle que stockée dans Supabase (table `products`). */
export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  type: string;
  gender: Gender;
  price: number | string;
  compare_at_price: number | string | null;
  description: string;
  images: string[] | null;
  colors: string[] | null;
  sizes: string[] | null;
  in_stock: boolean;
  best_seller: boolean;
  is_new: boolean;
  published: boolean;
  promo_ends_at: string | null;
  created_at: string;
}

/**
 * Les photos par couleur sont stockées dans la même colonne `images`, sous la forme
 * « couleur::Nom::url » : aucune migration de base de données n'est nécessaire.
 */
const COLOR_IMG = /^couleur::(.+?)::(.+)$/;
export function splitImages(list: string[] | null | undefined) {
  const images: string[] = [];
  const colorImages: Record<string, string[]> = {};
  for (const s of list ?? []) {
    const m = COLOR_IMG.exec(s);
    if (m) (colorImages[m[1]!] ??= []).push(m[2]!);
    else images.push(s);
  }
  return { images, colorImages };
}
export const joinImages = (images: string[], colorImages: Record<string, string[]>) => [
  ...images,
  ...Object.entries(colorImages).flatMap(([c, a]) => a.map((u) => `couleur::${c}::${u}`)),
];

/** Tailles : « epuise::M » = taille proposée mais épuisée (même colonne `sizes`, aucune migration). */
export function splitSizes(list: string[] | null | undefined) {
  const sizes: string[] = [];
  const soldOut: string[] = [];
  for (const s of list ?? []) {
    if (s.startsWith("epuise::")) { sizes.push(s.slice(8)); soldOut.push(s.slice(8)); }
    else sizes.push(s);
  }
  return { sizes, soldOut };
}

/** `rank` = position par date de création (plus grand = plus récent). */
export function rowToProduct(r: ProductRow, rank: number): Product {
  let price = Number(r.price);
  let compare = r.compare_at_price == null ? undefined : Number(r.compare_at_price);
  // Promotion terminée : retour automatique au prix normal (l'ancien prix devient le prix)
  const ended = !!r.promo_ends_at && new Date(r.promo_ends_at).getTime() < Date.now();
  if (compare && ended) { price = compare; compare = undefined; }
  if (compare && compare <= price) compare = undefined;
  const { images, colorImages } = splitImages(r.images);
  const { sizes, soldOut } = splitSizes(r.sizes);
  return {
    slug: r.slug,
    name: r.name,
    category: r.category,
    type: r.type,
    gender: r.gender,
    price,
    compareAtPrice: compare,
    description: r.description,
    images: images.length ? images : Object.values(colorImages).flat(),
    colors: r.colors?.length ? r.colors : undefined,
    colorImages: Object.keys(colorImages).length ? colorImages : undefined,
    sizes: sizes.length ? sizes : undefined,
    soldOutSizes: soldOut.length ? soldOut : undefined,
    inStock: r.in_stock,
    bestSeller: r.best_seller,
    isNew: r.is_new,
    addedRank: rank,
    demo: false,
  };
}

export const findProduct = (list: Product[], slug: string) => list.find((p) => p.slug === slug);
export const pickBestSellers = (list: Product[]) => list.filter((p) => p.bestSeller);
export const pickSimilar = (list: Product[], p: Product, n = 4) =>
  list
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, n);

export const slugify = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "produit";
