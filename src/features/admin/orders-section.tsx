"use client";
import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useAdmin } from "./context";
import { Field, inputClass } from "./field";
import { PageHeading, chip } from "./ui";

type Status = "a_confirmer" | "payee" | "expediee" | "annulee";
interface Item { name: string; price: number; quantity: number; color: string | null; size: string | null }
interface Order { id: string; ref: string; created_at: string; status: Status; customer_name: string; customer_phone: string; note: string; items: Item[]; total: number | string }

const LABELS: Record<Status, string> = { a_confirmer: "À confirmer", payee: "Payée", expediee: "Expédiée", annulee: "Annulée" };
const tone: Record<Status, string> = { a_confirmer: "bg-amber-100 text-amber-900", payee: "bg-emerald-100 text-emerald-900", expediee: "bg-stone text-ink", annulee: "bg-red-100 text-red-900" };

function OrderRow({ o, onChange, onDelete }: { o: Order; onChange: (id: string, patch: Partial<Order>, msg: string) => void; onDelete: (o: Order) => void }) {
  const [name, setName] = useState(o.customer_name);
  const [phone, setPhone] = useState(o.customer_phone);
  const [note, setNote] = useState(o.note);
  const count = o.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1 basis-48">
          <p className="font-medium">{o.ref} <span className={`ml-2 rounded-full px-2.5 py-0.5 text-xs ${tone[o.status]}`}>{LABELS[o.status]}</span></p>
          <p className="text-xs text-muted">{new Date(o.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })} · {count} article{count > 1 ? "s" : ""} · {formatPrice(Number(o.total))}{o.customer_name && ` · ${o.customer_name}`}</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">Statut de la commande {o.ref}</span>
          <select value={o.status} onChange={(e) => onChange(o.id, { status: e.target.value as Status }, `Commande ${o.ref} : ${LABELS[e.target.value as Status].toLowerCase()}.`)} className={`${inputClass} min-h-11 w-40`}>
            {(Object.keys(LABELS) as Status[]).map((s) => <option key={s} value={s}>{LABELS[s]}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => onDelete(o)} aria-label={`Supprimer la commande ${o.ref}`} className="grid size-11 place-items-center rounded-full border border-stone text-red-700 hover:border-red-700"><Trash2 className="size-4" aria-hidden /></button>
      </div>
      <details className="mt-2">
        <summary className="min-h-11 cursor-pointer py-2 text-sm underline">Détails et suivi</summary>
        <ul className="mb-4 space-y-1 text-sm">
          {o.items.map((i, k) => <li key={k}>{i.quantity} × {i.name}{(i.color || i.size) && ` (${[i.color, i.size && `taille ${i.size}`].filter(Boolean).join(", ")})`} — {formatPrice(i.price * i.quantity)}</li>)}
        </ul>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nom du client"><input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Téléphone"><input inputMode="tel" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
        </div>
        <Field className="mt-3" label="Note interne"><textarea rows={2} className={`${inputClass} py-3`} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <Button className="mt-3" variant="outline" onClick={() => onChange(o.id, { customer_name: name.trim(), customer_phone: phone.trim(), note: note.trim() }, "Suivi enregistré.")}>Enregistrer le suivi</Button>
      </details>
    </li>
  );
}

export function OrdersSection() {
  const { supabase, flash } = useAdmin();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<Status | "">("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(300);
    if (error) flash(`Lecture impossible : ${error.message}`);
    setOrders((data as Order[]) ?? []);
    setLoaded(true);
  }, [supabase, flash]);
  useEffect(() => { queueMicrotask(() => void load()); }, [load]);

  const change = async (id: string, patch: Partial<Order>, msg: string) => {
    const { error } = await supabase.from("orders").update(patch).eq("id", id);
    if (error) return flash(`Erreur : ${error.message}`);
    flash(msg);
    await load();
  };
  const remove = async (o: Order) => {
    if (!window.confirm(`Supprimer définitivement la commande ${o.ref} ?`)) return;
    const { error } = await supabase.from("orders").delete().eq("id", o.id);
    if (error) return flash(`Erreur : ${error.message}`);
    flash("Commande supprimée.");
    await load();
  };

  const shown = orders.filter((o) => !filter || o.status === filter);
  const count = (s: Status) => orders.filter((o) => o.status === s).length;
  return (
    <>
      <PageHeading title="Commandes" subtitle="Chaque commande envoyée par WhatsApp est enregistrée ici avec sa référence (affichée dans le message du client)." />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        <button type="button" className={chip(!filter)} aria-pressed={!filter} onClick={() => setFilter("")}>Toutes ({orders.length})</button>
        {(Object.keys(LABELS) as Status[]).map((s) => <button key={s} type="button" className={chip(filter === s)} aria-pressed={filter === s} onClick={() => setFilter(s)}>{LABELS[s]} ({count(s)})</button>)}
      </div>
      {!loaded ? (
        <p className="text-sm text-muted" aria-busy="true">Chargement…</p>
      ) : shown.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-cream p-10 text-center">
          <p className="font-serif text-2xl">Aucune commande</p>
          <p className="mt-2 text-sm text-muted">Les commandes apparaissent ici dès qu’un client appuie sur « Commander sur WhatsApp ».</p>
        </div>
      ) : (
        <ul className="divide-y divide-stone rounded-[var(--radius-card)] border border-stone bg-white">
          {shown.map((o) => <OrderRow key={`${o.id}-${o.status}-${o.note}-${o.customer_name}`} o={o} onChange={change} onDelete={remove} />)}
        </ul>
      )}
    </>
  );
}
