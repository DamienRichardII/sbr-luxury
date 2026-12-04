import type { SupabaseClient } from "@supabase/supabase-js";

export async function loadRawSettings(supabase: SupabaseClient): Promise<Record<string, unknown>> {
  const { data } = await supabase.from("site_settings").select("value").eq("key", "main").maybeSingle();
  return (data?.value as Record<string, unknown>) ?? {};
}

/** Met à jour une partie des réglages sans écraser le reste. Renvoie un message d'erreur ou null. */
export async function patchSettings(supabase: SupabaseClient, patch: Record<string, unknown>): Promise<string | null> {
  const current = await loadRawSettings(supabase);
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key: "main", value: { ...current, ...patch }, updated_at: new Date().toISOString() });
  return error ? error.message : null;
}
