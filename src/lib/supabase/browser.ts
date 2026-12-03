import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;
export const supabaseEnv = () => ({
  url: process.env.NEXT_PUBLIC_SUPABASE_URL,
  key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});
/** Client navigateur (clé publique « anon » : la sécurité repose sur les règles RLS du SQL). */
export function getBrowserSupabase(): SupabaseClient | null {
  const { url, key } = supabaseEnv();
  if (!url || !key) return null;
  return (client ??= createBrowserClient(url, key));
}
