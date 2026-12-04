import { z } from "zod";

export const categories = [
  { value: "sacs", label: "Sacs" },
  { value: "chaussures", label: "Chaussures" },
  { value: "vetements", label: "Vêtements" },
  { value: "accessoires", label: "Accessoires" },
] as const;
export const genders = [
  { value: "femme", label: "Femme" },
  { value: "homme", label: "Homme" },
  { value: "mixte", label: "Mixte" },
] as const;

const num = (msg: string) => z.string().trim().min(1, msg).transform((v) => Number(v.replace(",", "."))).pipe(z.number({ error: msg }).min(0, msg));

export const productFormSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(120),
  category: z.enum(["sacs", "chaussures", "vetements", "accessoires"]),
  type: z.string().trim().min(2, "Sous-catégorie requise").max(60),
  gender: z.enum(["femme", "homme", "mixte"]),
  price: num("Prix invalide"),
  compareAtPrice: z.string().trim().transform((v) => (v === "" ? null : Number(v.replace(",", ".")))).pipe(z.number().min(0).nullable()),
  description: z.string().trim().max(2000),
  colors: z.string().trim(),
  sizes: z.string().trim(),
  inStock: z.boolean(),
  bestSeller: z.boolean(),
  isNew: z.boolean(),
  published: z.boolean(),
  promoEndsAt: z.string().trim().transform((v) => (v ? new Date(`${v}T23:59:59`).toISOString() : null)),
}).refine((v) => v.compareAtPrice == null || v.compareAtPrice > v.price, {
  path: ["compareAtPrice"],
  message: "L’ancien prix doit être supérieur au prix actuel",
}).refine((v) => v.promoEndsAt == null || v.compareAtPrice != null, {
  path: ["promoEndsAt"],
  message: "Renseignez l’ancien prix barré pour programmer une fin de promotion",
});
export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormOutput = z.output<typeof productFormSchema>;

/** Ligne complète lue côté admin (inclut les produits non publiés). */
export interface AdminRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  type: string;
  gender: string;
  price: number | string;
  compare_at_price: number | string | null;
  description: string;
  images: string[];
  colors: string[];
  sizes: string[];
  in_stock: boolean;
  best_seller: boolean;
  is_new: boolean;
  published: boolean;
  promo_ends_at: string | null;
  created_at: string;
}

export const splitList = (s: string) => Array.from(new Set(s.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean)));
