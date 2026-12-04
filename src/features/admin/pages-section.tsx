"use client";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { useAdmin } from "./context";
import { Field, inputClass } from "./field";
import { PAGE_DEFS } from "./page-defs";
import { PageHeading, Panel, chip } from "./ui";

interface Row { slug: string; title: string; body: string }

export function PagesSection() {
  const { supabase, refreshSite, flash } = useAdmin();
  const [saved, setSaved] = useState<Record<string, Row>>({});
  const [slug, setSlug] = useState(PAGE_DEFS[0]!.slug);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const def = PAGE_DEFS.find((d) => d.slug === slug)!;

  const open = useCallback((s: string, rows: Record<string, Row>) => {
    const d = PAGE_DEFS.find((x) => x.slug === s)!;
    const r = rows[s];
    setSlug(s); setTitle(r?.title ?? d.title); setBody(r?.body ?? d.starter); setPreview(false);
  }, []);

  useEffect(() => {
    let alive = true;
    supabase.from("pages").select("slug,title,body").then(({ data, error }) => {
      if (error) flash(`Lecture impossible : ${error.message}`);
      const rows = Object.fromEntries(((data ?? []) as Row[]).map((r) => [r.slug, r]));
      if (alive) { setSaved(rows); open(PAGE_DEFS[0]!.slug, rows); }
    });
    return () => { alive = false; };
  }, [supabase, flash, open]);

  const save = async () => {
    if (!body.trim()) return flash("Le texte est vide : utilisez « Revenir au texte par défaut » pour le retirer.");
    setBusy(true);
    const row = { slug, title: title.trim() || def.title, body, updated_at: new Date().toISOString() };
    const { error } = await supabase.from("pages").upsert(row);
    if (error) flash(`Erreur : ${error.message}`);
    else { setSaved((s) => ({ ...s, [slug]: row })); await refreshSite(); flash("Page publiée sur le site."); }
    setBusy(false);
  };
  const reset = async () => {
    if (!window.confirm("Retirer votre texte et revenir au texte par défaut du site ?")) return;
    setBusy(true);
    const { error } = await supabase.from("pages").delete().eq("slug", slug);
    if (error) flash(`Erreur : ${error.message}`);
    else {
      const next = { ...saved }; delete next[slug];
      setSaved(next); open(slug, next); await refreshSite(); flash("Texte par défaut rétabli.");
    }
    setBusy(false);
  };

  return (
    <>
      <PageHeading title="Pages de texte" subtitle="FAQ, histoire de la marque et pages légales." />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {PAGE_DEFS.map((d) => (
          <button key={d.slug} type="button" className={chip(slug === d.slug)} aria-pressed={slug === d.slug} onClick={() => open(d.slug, saved)}>
            {d.label}{saved[d.slug] ? " ✓" : ""}
          </button>
        ))}
      </div>
      <Panel className="space-y-4">
        <p className="text-sm text-muted">
          {saved[slug] ? "Cette page affiche votre texte." : "Cette page affiche encore le texte par défaut du site. Le modèle ci-dessous est une trame : modifiez-la puis publiez."}
        </p>
        {def.legal && <p role="note" className="rounded-lg border border-dashed border-ink/30 bg-cream px-4 py-3 text-sm">Texte juridique : faites-le valider (avocat, ou modèle officiel) avant de le publier.</p>}
        <Field label="Titre de la page"><input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="page-body" className="text-sm font-medium">Texte</label>
          <button type="button" onClick={() => setPreview((p) => !p)} className="min-h-11 text-sm underline">{preview ? "Revenir à l’édition" : "Voir l’aperçu"}</button>
        </div>
        {preview ? (
          <div className="rounded-lg border border-stone p-5"><RichText body={body} accordion={slug === "faq"} /></div>
        ) : (
          <>
            <textarea id="page-body" rows={18} value={body} onChange={(e) => setBody(e.target.value)} className={`${inputClass} py-3 font-mono text-sm`} aria-describedby="page-help" />
            <p id="page-help" className="text-xs text-muted">Mise en forme : « ## Titre » pour un titre (une question dans la FAQ), « - » pour une liste, **gras** pour du gras. Séparez les paragraphes par une ligne vide.</p>
          </>
        )}
        <div className="flex flex-wrap gap-3">
          <Button onClick={save} disabled={busy}>{busy ? "Enregistrement…" : "Publier sur le site"}</Button>
          {saved[slug] && <Button variant="outline" onClick={reset} disabled={busy}>Revenir au texte par défaut</Button>}
        </div>
      </Panel>
    </>
  );
}
