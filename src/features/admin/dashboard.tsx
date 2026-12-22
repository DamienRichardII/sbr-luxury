"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAdmin } from "./context";
import { PageHeading, Panel } from "./ui";
import type { AdminRow } from "./types";
import { splitImages } from "@/lib/catalog-shared";

interface Stats { total: number; outOfStock: number; hidden: number; noPhoto: number; pending: number | null }

export function Dashboard() {
  const { supabase } = useAdmin();
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      const [{ data }, orders] = await Promise.all([
        supabase.from("products").select("in_stock,published,images"),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "a_confirmer"),
      ]);
      const rows = (data ?? []) as Pick<AdminRow, "in_stock" | "published" | "images">[];
      if (alive)
        setS({
          total: rows.length,
          outOfStock: rows.filter((r) => !r.in_stock).length,
          hidden: rows.filter((r) => !r.published).length,
          noPhoto: rows.filter((r) => splitImages(r.images).images.length + Object.keys(splitImages(r.images).colorImages).length === 0).length,
          pending: orders.error ? null : (orders.count ?? 0),
        });
    })();
    return () => { alive = false; };
  }, [supabase]);

  const card = (label: string, value: number | null | undefined, href: string, warn = false) => (
    <Link href={href} className="rounded-[var(--radius-card)] border border-stone bg-white p-5 transition-shadow hover:shadow-soft">
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-1 font-serif text-4xl ${warn && value ? "text-red-700" : ""}`}>{value ?? "–"}</p>
    </Link>
  );
  const links = [
    ["/admin/produits", "Ajouter ou modifier un produit", "Photos, prix, stock, tailles, couleurs."],
    ["/admin/promotions", "Lancer une promotion", "Remise en pourcentage sur plusieurs produits, avec date de fin."],
    ["/admin/accueil", "Changer les visuels de l’accueil", "Photo principale, bannière, photos des catégories."],
    ["/admin/pages", "Modifier un texte", "FAQ, notre histoire, CGV, retours, livraison, confidentialité."],
    ["/admin/reglages", "Réglages du site", "Numéro WhatsApp, e-mail, réseaux, messages de la barre du haut."],
    ["/admin/commandes", "Suivre les commandes", "Statut de chaque commande envoyée par WhatsApp."],
  ];
  return (
    <>
      <PageHeading title="Tableau de bord" subtitle="Tout ce qui est modifié ici apparaît tout de suite sur la boutique." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {card("Produits en ligne", s?.total, "/admin/produits")}
        {card("Commandes à confirmer", s?.pending, "/admin/commandes", true)}
        {card("Produits en rupture", s?.outOfStock, "/admin/produits", true)}
        {card("Produits sans photo", s?.noPhoto, "/admin/produits", true)}
      </div>
      {s && s.hidden > 0 && <p className="mt-3 text-sm text-muted">{s.hidden} produit{s.hidden > 1 ? "s" : ""} masqué{s.hidden > 1 ? "s" : ""} (non visibles sur le site).</p>}
      <Panel className="mt-8">
        <h2 className="text-2xl">Que voulez-vous faire ?</h2>
        <ul className="mt-4 grid gap-2 md:grid-cols-2">
          {links.map(([href, title, desc]) => (
            <li key={href}>
              <Link href={href!} className="block rounded-lg border border-stone p-4 hover:border-ink">
                <span className="font-medium">{title}</span>
                <span className="mt-0.5 block text-sm text-muted">{desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
