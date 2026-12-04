"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle } from "lucide-react";
import { Field, inputClass } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { contactSchema, type ContactValues } from "@/lib/schemas";
import { openWhatsApp } from "@/lib/whatsapp";
import { useSettings } from "@/features/settings/provider";

/** Le message est validé puis ouvert dans WhatsApp, prêt à être envoyé à SBR Luxury. */
export function ContactForm() {
  const { whatsappNumber } = useSettings();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });
  const onSubmit = (v: ContactValues) => {
    openWhatsApp(`Bonjour SBR Luxury,\n${v.message}\n\n${v.name}\n${v.email}`, whatsappNumber);
    setSent(true);
    reset();
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-1">
      <Field id="c-name" label="Nom" error={errors.name?.message}>
        <input id="c-name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby="c-name-err" className={inputClass} {...register("name")} />
      </Field>
      <Field id="c-email" label="Adresse e-mail" error={errors.email?.message}>
        <input id="c-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby="c-email-err" className={inputClass} {...register("email")} />
      </Field>
      <Field id="c-msg" label="Message" error={errors.message?.message}>
        <textarea id="c-msg" rows={5} aria-invalid={!!errors.message} aria-describedby="c-msg-err" className={inputClass} {...register("message")} />
      </Field>
      <Button type="submit" className="w-full sm:w-auto"><MessageCircle className="size-4" aria-hidden /> Envoyer sur WhatsApp</Button>
      {sent && <p role="status" className="pt-3 text-sm text-muted">WhatsApp s’est ouvert avec votre message : appuyez sur « Envoyer » pour le transmettre à notre équipe.</p>}
    </form>
  );
}
