"use client";
import { usePathname } from "next/navigation";

/** Affiche l'en-tête/pied de page de la boutique, sauf dans l'espace /admin. */
export function ShopChrome({ top, bottom, children }: { top: React.ReactNode; bottom: React.ReactNode; children: React.ReactNode }) {
  const admin = usePathname().startsWith("/admin");
  return (
    <>
      {!admin && top}
      {children}
      {!admin && bottom}
    </>
  );
}
