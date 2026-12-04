"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { mergeSettings, normalizePhone } from "@/lib/settings-shared";
import { useAdmin } from "./context";
import { Field, inputClass } from "./field";
import { PageHeading, Panel } from "./ui";
import { loadRawSettings, patchSettings } from "./settings-api";

const url = z.string().trim().refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Lien invalide (doit commencer par https://)");
const schema = z.object({
  whatsapp: z.string().trim().refine((v) => normalizePhone(v) !== null, "Numéro invalide (ex. 06 12 34 56 78 ou +33 6 12 34 56 78)"),
  contactEmail: z.email("E-mail invalide"),
  freeShippingLabel: z.string().trim().min(3, "Texte requis").max(80),
  a1: z.string().trim().max(80), a2: z.string().trim().max(80), a3: z.string().trim().max(80),
  instagram: url, tiktok: url, snapchat: url,
});
type Values = z.infer<typeof schema>;

export function SettingsSection() {
  const { supabase, refreshSite, flash } = useAdmin();
  const [ready, setReady] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    let alive = true;
    loadRawSettings(supabase).then((raw) => {
      const s = mergeSettings(raw);
      if (!alive) return;
      reset({
        whatsapp: s.whatsappDisplay, contactEmail: s.contactEmail, freeShippingLabel: s.freeShippingLabel,
        a1: s.announcements[0], a2: s.announcements[1], a3: s.announcements[2],
        instagram: s.instagram, tiktok: s.tiktok, snapchat: s.snapchat,
      });
      setReady(true);
    });
    return () => { alive = false; };
  }, [supabase, reset]);

  const submit = handleSubmit(async (v) => {
    const err = await patchSettings(supabase, {
      whatsappNumber: normalizePhone(v.whatsapp), whatsappDisplay: v.whatsapp, contactEmail: v.contactEmail,
      freeShippingLabel: v.freeShippingLabel, announcements: [v.a1, v.a2, v.a3],
      instagram: v.instagram, tiktok: v.tiktok, snapchat: v.snapchat,
    });
    if (err) return flash(`Erreur : ${err}`);
    await refreshSite();
    flash("Réglages enregistrés.");
  });

  if (!ready) return <p className="text-sm text-muted" aria-busy="true">Chargement…</p>;
  return (
    <form onSubmit={submit} noValidate>
      <PageHeading title="Réglages du site" subtitle="Coordonnées, messages et réseaux sociaux affichés sur la boutique." actions={<Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Enregistrement…" : "Enregistrer"}</Button>} />
      <div className="space-y-6">
        <Panel className="space-y-4">
          <h2 className="text-2xl">Contact et commandes</h2>
          <Field label="Numéro WhatsApp des commandes" error={errors.whatsapp?.message} hint="Les commandes et les boutons « Écrire sur WhatsApp » ouvrent ce numéro."><input inputMode="tel" className={inputClass} {...register("whatsapp")} /></Field>
          <Field label="E-mail de contact" error={errors.contactEmail?.message}><input type="email" className={inputClass} {...register("contactEmail")} /></Field>
          <Field label="Texte de livraison" error={errors.freeShippingLabel?.message} hint="Affiché dans le panier et sur les fiches produit."><input className={inputClass} {...register("freeShippingLabel")} /></Field>
        </Panel>
        <Panel className="space-y-4">
          <h2 className="text-2xl">Barre d’annonces du haut</h2>
          <p className="text-sm text-muted">Trois messages qui défilent en haut du site.</p>
          <Field label="Message 1" error={errors.a1?.message}><input className={inputClass} {...register("a1")} /></Field>
          <Field label="Message 2" error={errors.a2?.message}><input className={inputClass} {...register("a2")} /></Field>
          <Field label="Message 3" error={errors.a3?.message}><input className={inputClass} {...register("a3")} /></Field>
        </Panel>
        <Panel className="space-y-4">
          <h2 className="text-2xl">Réseaux sociaux</h2>
          <Field label="Instagram" error={errors.instagram?.message}><input type="url" className={inputClass} {...register("instagram")} /></Field>
          <Field label="TikTok" error={errors.tiktok?.message}><input type="url" className={inputClass} {...register("tiktok")} /></Field>
          <Field label="Snapchat" error={errors.snapchat?.message}><input type="url" className={inputClass} {...register("snapchat")} /></Field>
        </Panel>
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Enregistrement…" : "Enregistrer"}</Button>
      </div>
    </form>
  );
}
