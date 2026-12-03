"use client";
import { createContext, useContext, useMemo } from "react";
import type { Product } from "@/types";
import { findProduct } from "@/lib/catalog-shared";

const Ctx = createContext<Product[]>([]);

export function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return <Ctx.Provider value={products}>{children}</Ctx.Provider>;
}

/** Catalogue courant (Supabase ou démo) côté client. */
export function useCatalog() {
  const products = useContext(Ctx);
  return useMemo(() => ({ products, getProduct: (slug: string) => findProduct(products, slug) }), [products]);
}
