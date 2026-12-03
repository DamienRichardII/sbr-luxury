"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "./field";

const schema = z.object({ email: z.email("E-mail invalide"), password: z.string().min(6, "Mot de passe requis") });
type Values = z.infer<typeof schema>;

export function AdminLogin({ supabase, onDone }: { supabase: SupabaseClient; onDone: () => void }) {
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });
  const submit = handleSubmit(async (v) => {
    setError("");
    const { error: e } = await supabase.auth.signInWithPassword(v);
    if (e) setError("E-mail ou mot de passe incorrect.");
    else onDone();
  });
  return (
    <div className="mx-auto w-full max-w-sm">
      <h1 className="text-display text-center">Administration</h1>
      <p className="mt-2 text-center text-sm text-muted">Connectez-vous pour gérer le catalogue.</p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        <Field label="E-mail" error={errors.email?.message}>
          <input type="email" autoComplete="username" className={inputClass} {...register("email")} />
        </Field>
        <Field label="Mot de passe" error={errors.password?.message}>
          <input type="password" autoComplete="current-password" className={inputClass} {...register("password")} />
        </Field>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Connexion…" : "Se connecter"}</Button>
      </form>
    </div>
  );
}
