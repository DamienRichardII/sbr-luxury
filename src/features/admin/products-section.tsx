"use client";
import { useCallback, useEffect, useState } from "react";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useAdmin } from "./context";
import { ProductForm } from "./product-form";
import { PageHeading, chip, checkClass } from "./ui";
import { categories, type AdminRow } from "./types";
import { splitImages } from "@/lib/catalog-shared";

const cover = (r: AdminRow) => { const s = splitImages(r.images); return s.images[0] ?? Object.values(s.colorImages)[0]?.[0]; };

type View = { kind: "list" } | { kind: "form"; row?: AdminRow; duplicate?: boolean };

export function ProductsSection() {
  const { supabase, refreshSite, flash } = useAdmin();
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>({ kind: "list" });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) flash(`Lecture impossible : ${error.message}`);
    setRows((data as AdminRow[]) ?? []);
    setLoaded(true);
  }, [supabase, flash]);
  useEffect(() => { queueMicrotask(() => void load()); }, [load]);

  const patch = async (r: AdminRow, change: Partial<AdminRow>, msg: string) => {
    const { error } = await supabase.from("products").update(change).eq("id", r.id);
    if (error) return flash(`Erreur : ${error.message}`);
    await Promise.all([load(), refreshSite()]);
    flash(msg);
  };
  const remove = async (r: AdminRow) => {
    if (!window.confirm(`Supprimer définitivement « ${r.name} » ? Cette action est irréversible.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", r.id);
    if (error) return flash(`Erreur : ${error.message}`);
    await Promise.all([load(), refreshSite()]);
    flash("Produit supprimé.");
  };

  if (view.kind === "form")
    return (
      <ProductForm
        row={view.row}
        duplicate={view.duplicate}
        existingTypes={Array.from(new Set(rows.map((r) => r.type)))}
        onCancel={() => setView({ kind: "list" })}
        onSaved={async () => { await Promise.all([load(), refreshSite()]); setView({ kind: "list" }); flash("Produit enregistré. Le site est à jour."); }}
      />
    );

  const shown = rows.filter((r) => (!cat || r.category === cat) && `${r.name} ${r.type}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <PageHeading
        title="Produits"
        subtitle={`${rows.length} produit${rows.length > 1 ? "s" : ""}`}
        actions={<Button onClick={() => setView({ kind: "form" })}><Plus className="size-4" aria-hidden /> Nouveau produit</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="block">
          <span className="sr-only">Rechercher un produit</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit…" className="min-h-11 w-full rounded-lg border border-stone bg-white px-4 text-base outline-none focus:border-ink sm:w-72" />
        </label>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          <button type="button" className={chip(!cat)} aria-pressed={!cat} onClick={() => setCat("")}>Tout</button>
          {categories.map((c) => <button key={c.value} type="button" className={chip(cat === c.value)} aria-pressed={cat === c.value} onClick={() => setCat(c.value)}>{c.label}</button>)}
        </div>
      </div>
      {!loaded ? (
        <p className="text-sm text-muted" aria-busy="true">Chargement…</p>
      ) : rows.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-cream p-10 text-center">
          <p className="font-serif text-2xl">Aucun produit pour le moment</p>
          <p className="mt-2 text-sm text-muted">Ajoutez votre premier produit : il apparaîtra sur la boutique immédiatement.</p>
        </div>
      ) : shown.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">Aucun produit ne correspond.</p>
      ) : (
        <ul className="divide-y divide-stone rounded-[var(--radius-card)] border border-stone bg-white px-4">
          {shown.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-4 py-3">
              {cover(r) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover(r)} alt="" className="h-20 w-16 shrink-0 rounded-md bg-stone object-cover" />
              ) : (
                <div className="grid h-20 w-16 shrink-0 place-items-center rounded-md bg-stone text-[0.6rem] text-muted" aria-hidden>Sans photo</div>
              )}
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate text-sm font-medium">{r.name}</p>
                <p className="text-xs text-muted">
                  {r.type} · {formatPrice(Number(r.price))}
                  {r.compare_at_price != null && <> · <span className="line-through">{formatPrice(Number(r.compare_at_price))}</span></>}
                  {!r.published && " · masqué"}
                </p>
              </div>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" className={checkClass} checked={r.in_stock} onChange={(e) => patch(r, { in_stock: e.target.checked }, e.target.checked ? "Remis en stock." : "Marqué en rupture.")} />
                En stock
              </label>
              <div className="flex gap-1">
                <button type="button" onClick={() => setView({ kind: "form", row: r })} aria-label={`Modifier ${r.name}`} className="grid size-11 place-items-center rounded-full border border-stone hover:border-ink"><Pencil className="size-4" aria-hidden /></button>
                <button type="button" onClick={() => setView({ kind: "form", row: r, duplicate: true })} aria-label={`Dupliquer ${r.name}`} className="grid size-11 place-items-center rounded-full border border-stone hover:border-ink"><Copy className="size-4" aria-hidden /></button>
                <button type="button" onClick={() => remove(r)} aria-label={`Supprimer ${r.name}`} className="grid size-11 place-items-center rounded-full border border-stone text-red-700 hover:border-red-700"><Trash2 className="size-4" aria-hidden /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
