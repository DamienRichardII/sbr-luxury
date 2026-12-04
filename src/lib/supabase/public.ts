import "server-only";
import { createClient } from "@supabase/supabase-js";

export const supabaseConfigured = () =>
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Client de lecture publique (clé anon) dont les requêtes sont mises en cache 60 s et invalidables par tag. */
export function publicClient(tags: string[]) {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60, tags } }) },
  });
}
