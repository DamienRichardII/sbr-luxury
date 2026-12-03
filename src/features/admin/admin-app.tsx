"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { formatPrice } from "@/lib/utils";
import { AdminLogin } from "./login";
import { ProductForm } from "./product-form";
import type { AdminRow } from "./types";

type Auth = "loading" | "out" | "denied" | "in";
type View = { kind: "list" } | { kind: "form"; row?: AdminRow };

export function AdminApp() {
  const supabase = useMemo(() => getBrowserSupabase(), []);
  const [auth, setAuth] = useState<Auth>(supabase ? "loading" : "out");
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [view, setView] = useState<View>({ kind: "list" });
  const [q, setQ] = useState("");
  const [notice, setNotice] = useState("");

  const refreshSite = useCallback(() => fetch("/api/revalidate", { method: "POST" }).catch(() => {}), []);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    setRows((data as AdminRow[]) ?? []);
  }, [supabase]);

  const checkSession = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return setAuth("out");
    const { data: adm } = await supabase.from("admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (!adm) return setAuth("denied");
    setAuth("in");
    await load();
  }, [supabase, load]);

  useEffect(() => { queueMicrotask(() => void checkSession()); }, [checkSession]);

  const flash = (m: string) => { setNotice(m); window.setTimeout(() => setNotice(""), 4000); };
  const shown = rows.filter((r) => `${r.name} ${r.type} ${r.category}`.toLowerCase().includes(q.trim().toLowerCase()));

  const patch = async (r: AdminRow, change: Partial<AdminRow>, msg: string) => {
    const { error } = await supabase!.from("products").update(change).eq("id", r.id);
    if (error) return flash(`Erreur : ${error.message}`);
    await Promise.all([load(), refreshSite()]);
    flash(msg);
  };
  const remove = async (r: AdminRow) => {
    if (!window.confirm(`Supprimer définitivement « ${r.name} » ? Cette action est irréversible.`)) return;
    const { error } = await supabase!.from("products").delete().eq("id", r.id);
    if (error) return flash(`Erreur : ${error.message}`);
    await Promise.all([load(), refreshSite()]);
    flash("Produit supprimé.");
  };

  const shell = (children: React.ReactNode) => (
    <main id="contenu" className="mx-auto min-h-dvh max-w-[var(--container-page)] px-4 py-8 sm:px-6">{children}</main>
  );

  if (!supabase)
    return shell(
      <div className="mx-auto max-w-lg rounded-[var(--radius-card)] bg-cream p-6 text-center">
        <h1 className="text-2xl">Administration non configurée</h1>
        <p className="mt-2 text-sm text-muted">Les variables NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY ne sont pas renseignées. Voir le README (section « Administration »).</p>
      </div>,
    );
  if (auth === "loading") return shell(<p className="text-center text-sm text-muted" aria-busy="true">Chargement…</p>);
  if (auth === "out") return shell(<AdminLogin supabase={supabase} onDone={checkSession} />);
  if (auth === "denied")
    return shell(
      <div className="mx-auto max-w-lg text-center">
        <h1 className="text-2xl">Accès non autorisé</h1>
        <p className="mt-2 text-sm text-muted">Ce compte n’a pas les droits d’administration.</p>
        <Button className="mt-4" variant="outline" onClick={async () => { await supabase.auth.signOut(); setAuth("out"); }}>Se déconnecter</Button>
      </div>,
    );

  if (view.kind === "form")
    return shell(
      <ProductForm
        supabase={supabase}
        row={view.row}
        existingTypes={Array.from(new Set(rows.map((r) => r.type)))}
        onCancel={() => setView({ kind: "list" })}
        onSaved={async () => { await Promise.all([load(), refreshSite()]); setView({ kind: "list" }); flash("Produit enregistré. Le site est à jour."); }}
      />,
    );

  return shell(
    <>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-display">Catalogue</h1>
          <p className="text-sm text-muted">{rows.length} produit{rows.length > 1 ? "s" : ""} · <Link href="/" className="underline">Voir le site</Link></p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setView({ kind: "form" })}><Plus className="size-4" aria-hidden /> Nouveau produit</Button>
          <Button variant="outline" onClick={async () => { await supabase.auth.signOut(); setAuth("out"); }}><LogOut className="size-4" aria-hidden /> Quitter</Button>
        </div>
      </header>
      <div aria-live="polite" className="min-h-6 text-sm font-medium">{notice}</div>
      <label className="block">
        <span className="sr-only">Rechercher un produit</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit…" className="mb-4 min-h-12 w-full rounded-lg border border-stone bg-white px-4 text-base outline-none focus:border-ink sm:max-w-sm" />
      </label>
      {rows.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-cream p-10 text-center">
          <p className="font-serif text-2xl">Aucun produit pour le moment</p>
          <p className="mt-2 text-sm text-muted">Ajoutez votre premier produit : il apparaîtra sur la boutique immédiatement.</p>
        </div>
      ) : (
        <ul className="divide-y divide-stone border-y border-stone">
          {shown.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-4 py-3">
              {r.images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.images[0]} alt="" className="h-20 w-16 shrink-0 rounded-md bg-stone object-cover" />
              ) : (
                <div className="grid h-20 w-16 shrink-0 place-items-center rounded-md bg-stone text-[0.6rem] text-muted" aria-hidden>Sans photo</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.name}</p>
                <p className="text-xs text-muted">{r.type} · {formatPrice(Number(r.price))}{!r.published && " · masqué"}</p>
              </div>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" className="size-5 accent-black" checked={r.in_stock} onChange={(e) => patch(r, { in_stock: e.target.checked }, e.target.checked ? "Remis en stock." : "Marqué en rupture.")} />
                En stock
              </label>
              <div className="flex gap-1">
                <button type="button" onClick={() => setView({ kind: "form", row: r })} aria-label={`Modifier ${r.name}`} className="grid size-11 place-items-center rounded-full border border-stone hover:border-ink"><Pencil className="size-4" aria-hidden /></button>
                <button type="button" onClick={() => remove(r)} aria-label={`Supprimer ${r.name}`} className="grid size-11 place-items-center rounded-full border border-stone text-red-700 hover:border-red-700"><Trash2 className="size-4" aria-hidden /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>,
  );
}
