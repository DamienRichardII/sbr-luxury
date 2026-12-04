"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useAdmin } from "./context";
import { PageHeading, Panel, checkClass } from "./ui";
import { inputClass } from "./field";
import type { AdminRow } from "./types";

const round2 = (n: number) => Math.round(n * 100) / 100;
const expired = (r: AdminRow) => !!r.promo_ends_at && new Date(r.promo_ends_at).getTime() < Date.now();

export function PromotionsSection() {
  const { supabase, refreshSite, flash } = useAdmin();
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [percent, setPercent] = useState("20");
  const [end, setEnd] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) flash(`Lecture impossible : ${error.message}`);
    setRows((data as AdminRow[]) ?? []);
  }, [supabase, flash]);
  useEffect(() => { queueMicrotask(() => void load()); }, [load]);

  const chosen = useMemo(() => rows.filter((r) => selected.has(r.id)), [rows, selected]);
  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const allOn = rows.length > 0 && selected.size === rows.length;

  const run = async (updates: { id: string; change: Partial<AdminRow> }[], msg: string) => {
    setBusy(true);
    const results = await Promise.all(updates.map((u) => supabase.from("products").update(u.change).eq("id", u.id)));
    const failed = results.find((r) => r.error);
    if (failed?.error) flash(`Erreur : ${failed.error.message}`);
    else { await refreshSite(); flash(msg); }
    await load();
    setBusy(false);
  };

  const applyPromo = async () => {
    const p = Number(percent.replace(",", "."));
    if (!(p > 0 && p < 90)) return flash("Entrez une remise entre 1 et 89 %.");
    if (!chosen.length) return flash("Sélectionnez au moins un produit.");
    await run(
      chosen.map((r) => {
        const base = r.compare_at_price != null && !expired(r) ? Number(r.compare_at_price) : Number(r.price);
        return { id: r.id, change: { price: round2(base * (1 - p / 100)), compare_at_price: base, promo_ends_at: end ? new Date(`${end}T23:59:59`).toISOString() : null } };
      }),
      `Promotion de ${p} % appliquée à ${chosen.length} produit${chosen.length > 1 ? "s" : ""}.`,
    );
  };
  const endPromo = async () => {
    const withPromo = chosen.filter((r) => r.compare_at_price != null);
    if (!withPromo.length) return flash("Aucun des produits sélectionnés n’est en promotion.");
    if (!window.confirm(`Remettre ${withPromo.length} produit(s) au prix normal ?`)) return;
    await run(
      withPromo.map((r) => ({ id: r.id, change: { price: Number(r.compare_at_price), compare_at_price: null, promo_ends_at: null } })),
      "Promotion terminée : prix normaux rétablis.",
    );
  };
  const flag = (r: AdminRow, key: "best_seller" | "is_new", on: boolean) =>
    run([{ id: r.id, change: { [key]: on } }], key === "best_seller" ? (on ? "Ajouté aux best sellers." : "Retiré des best sellers.") : (on ? "Marqué nouveauté." : "Nouveauté retirée."));

  return (
    <>
      <PageHeading title="Promotions et collections" subtitle="Remises en lot, best sellers et nouveautés." />
      <Panel className="mb-6">
        <h2 className="text-2xl">Promotion en lot</h2>
        <p className="mt-1 text-sm text-muted">Cochez les produits dans la liste, choisissez la remise, puis appliquez. L’ancien prix s’affiche barré sur le site, et le prix normal revient tout seul à la date de fin.</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="space-y-1.5"><span className="block text-sm font-medium">Remise (%)</span><input inputMode="decimal" value={percent} onChange={(e) => setPercent(e.target.value)} className={`${inputClass} w-28`} /></label>
          <label className="space-y-1.5"><span className="block text-sm font-medium">Fin de la promotion (facultatif)</span><input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={`${inputClass} w-48`} /></label>
          <Button onClick={applyPromo} disabled={busy || !chosen.length}>Appliquer à {chosen.length} produit{chosen.length > 1 ? "s" : ""}</Button>
          <Button variant="outline" onClick={endPromo} disabled={busy || !chosen.length}>Terminer la promotion</Button>
        </div>
      </Panel>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">Aucun produit pour le moment.</p>
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-stone bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-stone text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="w-12 p-3"><input type="checkbox" className={checkClass} aria-label="Tout sélectionner" checked={allOn} onChange={() => setSelected(allOn ? new Set() : new Set(rows.map((r) => r.id)))} /></th>
                <th className="p-3 font-medium">Produit</th>
                <th className="p-3 font-medium">Prix</th>
                <th className="p-3 font-medium">Promotion</th>
                <th className="p-3 font-medium">Best seller</th>
                <th className="p-3 font-medium">Nouveauté</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3"><input type="checkbox" className={checkClass} aria-label={`Sélectionner ${r.name}`} checked={selected.has(r.id)} onChange={() => toggle(r.id)} /></td>
                  <td className="p-3 font-medium">{r.name}</td>
                  <td className="p-3">{formatPrice(Number(r.price))}</td>
                  <td className="p-3 text-xs">
                    {r.compare_at_price == null ? <span className="text-muted">–</span> : expired(r)
                      ? <span className="text-muted">Terminée (prix normal affiché)</span>
                      : <>Ancien prix {formatPrice(Number(r.compare_at_price))}{r.promo_ends_at && <> · jusqu’au {new Date(r.promo_ends_at).toLocaleDateString("fr-FR")}</>}</>}
                  </td>
                  <td className="p-3"><input type="checkbox" className={checkClass} aria-label={`${r.name} : best seller`} checked={r.best_seller} disabled={busy} onChange={(e) => flag(r, "best_seller", e.target.checked)} /></td>
                  <td className="p-3"><input type="checkbox" className={checkClass} aria-label={`${r.name} : nouveauté`} checked={r.is_new} disabled={busy} onChange={(e) => flag(r, "is_new", e.target.checked)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
