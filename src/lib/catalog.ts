import "server-only";
import { cache } from "react";
import type { Product } from "@/types";
import { products as demoProducts } from "@/data/products";
import { rowToProduct, type ProductRow } from "@/lib/catalog-shared";
import { publicClient, supabaseConfigured } from "@/lib/supabase/public";

export { supabaseConfigured };

/**
 * Catalogue de la boutique.
 * - Supabase configuré : lecture des produits publiés (cache 60 s, invalidé à chaque enregistrement dans l'admin).
 * - Supabase absent : produits de démonstration (src/data/products.ts).
 * - Supabase configuré mais en erreur : catalogue vide (on n'affiche jamais de produits fictifs en production).
 */
export const getCatalog = cache(async (): Promise<Product[]> => {
  if (!supabaseConfigured()) return demoProducts;
  try {
    const { data, error } = await publicClient(["catalog"])
      .from("products")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data as ProductRow[]).map((r, i) => rowToProduct(r, i + 1));
  } catch (e) {
    console.error("[catalog] lecture Supabase impossible :", e);
    return [];
  }
});
