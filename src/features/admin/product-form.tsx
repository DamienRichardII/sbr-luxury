"use client";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "./field";
import { useAdmin } from "./context";
import { uploadImage } from "./upload";
import { checkClass } from "./ui";
import { joinImages, slugify, splitImages } from "@/lib/catalog-shared";
import { categories, genders, productFormSchema, splitList, type AdminRow, type ProductFormInput, type ProductFormOutput } from "./types";

const defaults = (r: AdminRow | undefined, duplicate: boolean): ProductFormInput => ({
  name: r ? (duplicate ? `${r.name} (copie)` : r.name) : "",
  category: (r?.category as ProductFormInput["category"]) ?? "sacs",
  type: r?.type ?? "",
  gender: (r?.gender as ProductFormInput["gender"]) ?? "mixte",
  price: r ? String(r.price) : "",
  compareAtPrice: r?.compare_at_price != null ? String(r.compare_at_price) : "",
  description: r?.description ?? "",
  colors: r?.colors.join(", ") ?? "",
  sizes: r?.sizes.join(", ") ?? "",
  inStock: r?.in_stock ?? true,
  bestSeller: r?.best_seller ?? false,
  isNew: r?.is_new ?? false,
  published: duplicate ? false : (r?.published ?? true),
  promoEndsAt: r?.promo_ends_at ? r.promo_ends_at.slice(0, 10) : "",
});

export function ProductForm({ row, duplicate = false, existingTypes, onSaved, onCancel }: {
  row?: AdminRow; duplicate?: boolean; existingTypes: string[]; onSaved: () => void; onCancel: () => void;
}) {
  const { supabase } = useAdmin();
  const editing = !!row && !duplicate;
  const initial = splitImages(row?.images);
  const [images, setImages] = useState<string[]>(initial.images);
  const [colorImages, setColorImages] = useState<Record<string, string[]>>(initial.colorImages);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: defaults(row, duplicate),
  });

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      try { urls.push(await uploadImage(supabase, file, "products")); }
      catch (e) { setError(`Envoi de « ${file.name} » impossible : ${e instanceof Error ? e.message : "erreur"}`); break; }
    }
    setImages((prev) => [...prev, ...urls]);
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };
  const colorList = splitList(watch("colors") ?? "");
  const uploadColor = async (color: string, files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      try { urls.push(await uploadImage(supabase, file, "products")); }
      catch (e) { setError(`Envoi de « ${file.name} » impossible : ${e instanceof Error ? e.message : "erreur"}`); break; }
    }
    setColorImages((prev) => ({ ...prev, [color]: [...(prev[color] ?? []), ...urls] }));
    setBusy(false);
  };
  const move = (i: number, d: number) => setImages((a) => {
    const n = [...a]; const j = i + d;
    if (j < 0 || j >= n.length) return a;
    [n[i], n[j]] = [n[j]!, n[i]!];
    return n;
  });

  const submit = handleSubmit(async (v) => {
    setError("");
    const payload = {
      name: v.name, category: v.category, type: v.type, gender: v.gender, price: v.price,
      compare_at_price: v.compareAtPrice, promo_ends_at: v.promoEndsAt, description: v.description,
      images: joinImages(images, Object.fromEntries(Object.entries(colorImages).filter(([k, a]) => a.length && splitList(v.colors).includes(k)))),
      colors: splitList(v.colors),
      sizes: splitList(v.sizes),
      in_stock: v.inStock, best_seller: v.bestSeller, is_new: v.isNew, published: v.published,
    };
    if (editing) {
      const { error: e } = await supabase.from("products").update(payload).eq("id", row!.id);
      if (e) return setError(e.message);
    } else {
      const base = slugify(v.name);
      let slug = base;
      for (let n = 2; n < 50; n++) {
        const { data } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
        if (!data) break;
        slug = `${base}-${n}`;
      }
      const { error: e } = await supabase.from("products").insert({ ...payload, slug });
      if (e) return setError(e.message);
    }
    onSaved();
  });

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-display">{editing ? "Modifier le produit" : duplicate ? "Dupliquer le produit" : "Nouveau produit"}</h1>
        <button type="button" onClick={onCancel} className="min-h-11 text-sm underline">Annuler</button>
      </div>
      {duplicate && <p className="rounded-lg bg-cream px-4 py-3 text-sm text-muted">La copie est enregistrée masquée : cochez « Visible sur le site » quand elle est prête.</p>}

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Photos <span className="font-normal text-muted">(la première est la photo principale)</span></legend>
        {images.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((src, i) => (
              <li key={src} className="space-y-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Photo ${i + 1}`} className="aspect-[4/5] w-full rounded-lg bg-stone object-cover" />
                <div className="flex justify-between">
                  <button type="button" aria-label={`Monter la photo ${i + 1}`} disabled={i === 0} onClick={() => move(i, -1)} className="grid size-11 place-items-center rounded-full border border-stone disabled:opacity-30"><ArrowUp className="size-4" aria-hidden /></button>
                  <button type="button" aria-label={`Descendre la photo ${i + 1}`} disabled={i === images.length - 1} onClick={() => move(i, 1)} className="grid size-11 place-items-center rounded-full border border-stone disabled:opacity-30"><ArrowDown className="size-4" aria-hidden /></button>
                  <button type="button" aria-label={`Retirer la photo ${i + 1}`} onClick={() => setImages((a) => a.filter((_, k) => k !== i))} className="grid size-11 place-items-center rounded-full border border-stone text-red-700"><Trash2 className="size-4" aria-hidden /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <input ref={fileRef} id="photos" type="file" accept="image/*" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
        <label htmlFor="photos" className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-ink/80 px-6 text-sm font-medium hover:bg-ink hover:text-white">
          <ImagePlus className="size-4" aria-hidden /> {busy ? "Envoi en cours…" : "Ajouter des photos"}
        </label>
      </fieldset>

      <Field label="Nom du produit" error={errors.name?.message}><input className={inputClass} {...register("name")} /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Catégorie"><select className={inputClass} {...register("category")}>{categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></Field>
        <Field label="Pour"><select className={inputClass} {...register("gender")}>{genders.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></Field>
        <Field label="Sous-catégorie" error={errors.type?.message} hint="Ex. Sneakers, Sacs à main, Casquettes">
          <input className={inputClass} list="types" {...register("type")} />
        </Field>
        <datalist id="types">{existingTypes.map((t) => <option key={t} value={t} />)}</datalist>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Prix (€)" error={errors.price?.message}><input inputMode="decimal" className={inputClass} {...register("price")} /></Field>
        <Field label="Ancien prix barré (€)" error={errors.compareAtPrice?.message} hint="Uniquement pour une vraie promotion."><input inputMode="decimal" className={inputClass} {...register("compareAtPrice")} /></Field>
        <Field label="Fin de la promotion" error={errors.promoEndsAt?.message} hint="Après cette date, le site revient au prix normal."><input type="date" className={inputClass} {...register("promoEndsAt")} /></Field>
      </div>
      <Field label="Description" error={errors.description?.message}><textarea rows={4} className={`${inputClass} py-3`} {...register("description")} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Couleurs" hint="Séparées par des virgules : Noir, Beige. Les champs de photos par couleur apparaissent juste en dessous."><input className={inputClass} {...register("colors")} /></Field>
        <Field label="Tailles" hint="Séparées par des virgules : S, M, L ou 40, 41, 42"><input className={inputClass} {...register("sizes")} /></Field>
      </div>
      {colorList.length > 0 && (
        <fieldset className="space-y-4">
          <legend className="text-sm font-medium">Photos par couleur <span className="font-normal text-muted">(facultatif : le site affiche ces photos quand le client choisit la couleur)</span></legend>
          {colorList.map((c, ci) => (
            <div key={c} className="space-y-2 border border-stone p-3">
              <p className="text-sm font-medium">{c}</p>
              {(colorImages[c] ?? []).length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {(colorImages[c] ?? []).map((src, i) => (
                    <li key={src} className="w-20 space-y-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`${c}, photo ${i + 1}`} className="aspect-[4/5] w-full bg-stone object-cover" />
                      <button type="button" aria-label={`Retirer la photo ${i + 1} de ${c}`} onClick={() => setColorImages((p) => ({ ...p, [c]: (p[c] ?? []).filter((_, k) => k !== i) }))} className="grid h-9 w-full place-items-center border border-stone text-red-700"><Trash2 className="size-4" aria-hidden /></button>
                    </li>
                  ))}
                </ul>
              )}
              <input id={`color-photos-${ci}`} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void uploadColor(c, e.target.files); e.target.value = ""; }} />
              <label htmlFor={`color-photos-${ci}`} className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-ink/80 px-4 text-sm hover:bg-ink hover:text-white"><ImagePlus className="size-4" aria-hidden /> {busy ? "Envoi en cours…" : `Ajouter des photos ${c}`}</label>
            </div>
          ))}
        </fieldset>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className={checkClass} {...register("inStock")} /> En stock</label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className={checkClass} {...register("bestSeller")} /> Best seller</label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className={checkClass} {...register("isNew")} /> Nouveauté</label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className={checkClass} {...register("published")} /> Visible sur le site</label>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting || busy}>{isSubmitting ? "Enregistrement…" : "Enregistrer"}</Button>
        <Button variant="outline" onClick={onCancel}>Annuler</Button>
      </div>
    </form>
  );
}
