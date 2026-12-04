"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { categories } from "@/data/categories";
import { defaultSettings, mergeSettings } from "@/lib/settings-shared";
import { useAdmin } from "./context";
import { Field, inputClass } from "./field";
import { ImageField } from "./image-field";
import { PageHeading, Panel } from "./ui";
import { loadRawSettings, patchSettings } from "./settings-api";

interface Form { heroImage: string; editorialImage: string; editorialTitle: string; editorialCta: string; categoryImages: Record<string, string> }

export function HomeSection() {
  const { supabase, refreshSite, flash } = useAdmin();
  const [f, setF] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    loadRawSettings(supabase).then((raw) => {
      const m = mergeSettings(raw);
      const r = raw as Partial<Form>;
      // On affiche la valeur enregistrée (vide = image/texte par défaut du site)
      if (alive) setF({
        heroImage: r.heroImage ?? "", editorialImage: r.editorialImage ?? "",
        editorialTitle: r.editorialTitle ?? m.editorialTitle, editorialCta: r.editorialCta ?? m.editorialCta,
        categoryImages: { ...Object.fromEntries(Object.keys(defaultSettings.categoryImages).map((k) => [k, ""])), ...(r.categoryImages ?? {}) },
      });
    });
    return () => { alive = false; };
  }, [supabase]);

  if (!f) return <p className="text-sm text-muted" aria-busy="true">Chargement…</p>;
  const set = (patch: Partial<Form>) => setF({ ...f, ...patch });

  const save = async () => {
    setSaving(true);
    const err = await patchSettings(supabase, { ...f });
    if (err) flash(`Erreur : ${err}`);
    else { await refreshSite(); flash("Accueil mis à jour."); }
    setSaving(false);
  };

  return (
    <>
      <PageHeading title="Accueil et visuels" subtitle="Les photos de la page d’accueil. Format paysage conseillé pour les grandes images." actions={<Button onClick={save} disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer"}</Button>} />
      <div className="space-y-6">
        <Panel className="space-y-5">
          <h2 className="text-2xl">Photo principale</h2>
          <ImageField label="Photo du haut de page (derrière le logo)" value={f.heroImage} onChange={(heroImage) => set({ heroImage })} hint="Sans photo, le fond noir et beige s’affiche. Une photo sombre ou aérée fonctionne le mieux avec le logo." />
        </Panel>
        <Panel className="space-y-5">
          <h2 className="text-2xl">Bannière éditoriale</h2>
          <ImageField label="Photo de la bannière" value={f.editorialImage} onChange={(editorialImage) => set({ editorialImage })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Titre"><input className={inputClass} value={f.editorialTitle} onChange={(e) => set({ editorialTitle: e.target.value })} /></Field>
            <Field label="Texte du bouton"><input className={inputClass} value={f.editorialCta} onChange={(e) => set({ editorialCta: e.target.value })} /></Field>
          </div>
        </Panel>
        <Panel className="space-y-5">
          <h2 className="text-2xl">Photos des catégories</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {categories.map((c) => (
              <ImageField key={c.slug} label={c.name} folder="categories" max={1400} value={f.categoryImages[c.slug] ?? ""} onChange={(url) => set({ categoryImages: { ...f.categoryImages, [c.slug]: url } })} />
            ))}
          </div>
        </Panel>
        <Button onClick={save} disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer"}</Button>
      </div>
    </>
  );
}
