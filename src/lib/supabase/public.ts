import "server-only";
import { createClient } from "@supabase/supabase-js";

export const supabaseConfigured = () =>
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Client de lecture publique (clé anon) lue à chaque visite (aucun cache) : toute modification faite dans l'admin est visible immédiatement. */
export function publicClient(_tags?: string[]) {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
