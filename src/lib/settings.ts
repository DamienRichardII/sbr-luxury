import "server-only";
import { cache } from "react";
import { defaultSettings, mergeSettings, type Settings } from "@/lib/settings-shared";
import { publicClient, supabaseConfigured } from "@/lib/supabase/public";

/** Réglages du site (Supabase si configuré, sinon valeurs par défaut). */
export const getSettings = cache(async (): Promise<Settings> => {
  if (!supabaseConfigured()) return defaultSettings;
  try {
    const { data, error } = await publicClient(["settings"]).from("site_settings").select("value").eq("key", "main").maybeSingle();
    if (error) throw error;
    return mergeSettings(data?.value);
  } catch (e) {
    console.error("[settings] lecture impossible :", e);
    return defaultSettings;
  }
});

export interface ManagedPage { slug: string; title: string; body: string }

/** Page de texte rédigée dans l'admin ; null si elle n'a pas (encore) de contenu. */
export const getPage = cache(async (slug: string): Promise<ManagedPage | null> => {
  if (!supabaseConfigured()) return null;
  try {
    const { data, error } = await publicClient(["pages"]).from("pages").select("slug,title,body").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return data && data.body.trim() ? (data as ManagedPage) : null;
  } catch (e) {
    console.error("[pages] lecture impossible :", e);
    return null;
  }
});
