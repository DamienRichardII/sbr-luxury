"use client";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "./field";
import { compressImage } from "./image-utils";
import { slugify } from "@/lib/catalog-shared";
import { categories, genders, productFormSchema, splitList, type AdminRow, type ProductFormInput, type ProductFormOutput } from "./types";

const BUCKET = "product-images";

const defaults = (r?: AdminRow): ProductFormInput => ({
  name: r?.name ?? "",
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
  published: r?.published ?? true,
});

export function ProductForm({ supabase, row, existingTypes, onSaved, onCancel }: {
  supabase: SupabaseClient; row?: AdminRow; existingTypes: string[]; onSaved: () => void; onCancel: () => void;
}) {
  const [images, setImages] = useState<string[]>(row?.images ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: defaults(row),
  });

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const blob = await compressImage(file);
      const path = `${crypto.randomUUID()}.jpg`;
      const { error: e } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || "image/jpeg", cacheControl: "31536000" });
      if (e) { setError(`Envoi de « ${file.name} » impossible : ${e.message}`); break; }
      urls.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
    }
    setImages((prev) => [...prev, ...urls]);
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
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
      compare_at_price: v.compareAtPrice, description: v.description, images,
      colors: splitList(v.colors), sizes: splitList(v.sizes),
      in_stock: v.inStock, best_seller: v.bestSeller, is_new: v.isNew, published: v.published,
    };
    if (row) {
      const { error: e } = await supabase.from("products").update(payload).eq("id", row.id);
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

  const check = "size-5 accent-black";
  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl">{row ? "Modifier le produit" : "Nouveau produit"}</h2>
        <button type="button" onClick={onCancel} className="min-h-11 text-sm underline">Annuler</button>
      </div>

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
        <label htmlFor="photos" className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-ink/80 px-6 text-sm font-medium hover:bg-ink hover:text-white focus-within:outline-2">
          <ImagePlus className="size-4" aria-hidden /> {busy ? "Envoi en cours…" : "Ajouter des photos"}
        </label>
      </fieldset>

      <Field label="Nom du produit" error={errors.name?.message}><input className={inputClass} {...register("name")} /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Catégorie"><select className={inputClass} {...register("category")}>{categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></Field>
        <Field label="Pour" ><select className={inputClass} {...register("gender")}>{genders.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></Field>
        <Field label="Sous-catégorie" error={errors.type?.message} hint="Ex. Sneakers, Sacs à main, Casquettes">
          <input className={inputClass} list="types" {...register("type")} />
        </Field>
        <datalist id="types">{existingTypes.map((t) => <option key={t} value={t} />)}</datalist>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prix (€)" error={errors.price?.message}><input inputMode="decimal" className={inputClass} {...register("price")} /></Field>
        <Field label="Ancien prix barré (€)" error={errors.compareAtPrice?.message} hint="Uniquement pour une vraie promotion. Laisser vide sinon."><input inputMode="decimal" className={inputClass} {...register("compareAtPrice")} /></Field>
      </div>
      <Field label="Description" error={errors.description?.message}><textarea rows={4} className={`${inputClass} py-3`} {...register("description")} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Couleurs" hint="Séparées par des virgules : Noir, Beige"><input className={inputClass} {...register("colors")} /></Field>
        <Field label="Tailles" hint="Séparées par des virgules : S, M, L ou 40, 41, 42"><input className={inputClass} {...register("sizes")} /></Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className={check} {...register("inStock")} /> En stock</label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className={check} {...register("bestSeller")} /> Best seller</label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className={check} {...register("isNew")} /> Nouveauté</label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className={check} {...register("published")} /> Visible sur le site</label>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting || busy}>{isSubmitting ? "Enregistrement…" : "Enregistrer"}</Button>
        <Button variant="outline" onClick={onCancel}>Annuler</Button>
      </div>
    </form>
  );
}
