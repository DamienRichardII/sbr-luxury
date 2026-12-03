import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { supabaseConfigured } from "@/lib/catalog";
import { getServerSupabase } from "@/lib/supabase/server";

/** Appelé par l'admin après chaque modification : rafraîchit immédiatement la boutique. Réservé aux administrateurs. */
export async function POST() {
  if (!supabaseConfigured()) return NextResponse.json({ ok: false }, { status: 503 });
  const supabase = await getServerSupabase();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ ok: false }, { status: 401 });
  const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", auth.user.id).maybeSingle();
  if (!admin) return NextResponse.json({ ok: false }, { status: 403 });
  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
