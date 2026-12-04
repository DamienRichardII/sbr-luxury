"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FileText, ImageIcon, LayoutDashboard, LogOut, Package, Percent, Settings, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";
import { AdminLogin } from "./login";

interface AdminCtx {
  supabase: SupabaseClient;
  /** Rafraîchit immédiatement la boutique publique après une modification. */
  refreshSite: () => Promise<void>;
  flash: (message: string) => void;
}
const Ctx = createContext<AdminCtx | null>(null);
export function useAdmin() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAdmin doit être utilisé dans <AdminProvider>");
  return v;
}

type Auth = "loading" | "out" | "denied" | "in";

const nav = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/produits", label: "Produits", icon: Package },
  { href: "/admin/promotions", label: "Promotions et collections", icon: Percent },
  { href: "/admin/accueil", label: "Accueil et visuels", icon: ImageIcon },
  { href: "/admin/pages", label: "Pages de texte", icon: FileText },
  { href: "/admin/reglages", label: "Réglages du site", icon: Settings },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingBag },
];

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getBrowserSupabase(), []);
  const [auth, setAuth] = useState<Auth>(supabase ? "loading" : "out");
  const [notice, setNotice] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const pathname = usePathname();

  const checkSession = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return setAuth("out");
    const { data: adm } = await supabase.from("admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
    setAuth(adm ? "in" : "denied");
  }, [supabase]);

  useEffect(() => { queueMicrotask(() => void checkSession()); }, [checkSession]);

  const flash = useCallback((m: string) => {
    setNotice(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 4500);
  }, []);
  const refreshSite = useCallback(async () => { await fetch("/api/revalidate", { method: "POST" }).catch(() => {}); }, []);
  const signOut = async () => { await supabase?.auth.signOut(); setAuth("out"); };

  const centered = (c: React.ReactNode) => <main id="contenu" className="mx-auto grid min-h-dvh max-w-[var(--container-page)] place-items-center px-4 py-8 sm:px-6">{c}</main>;

  if (!supabase)
    return centered(
      <div className="max-w-lg rounded-[var(--radius-card)] bg-cream p-6 text-center">
        <h1 className="text-2xl">Administration non configurée</h1>
        <p className="mt-2 text-sm text-muted">Les variables NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY ne sont pas renseignées. Voir le README (section « Administration »).</p>
      </div>,
    );
  if (auth === "loading") return centered(<p className="text-sm text-muted" aria-busy="true">Chargement…</p>);
  if (auth === "out") return centered(<AdminLogin supabase={supabase} onDone={checkSession} />);
  if (auth === "denied")
    return centered(
      <div className="max-w-lg text-center">
        <h1 className="text-2xl">Accès non autorisé</h1>
        <p className="mt-2 text-sm text-muted">Ce compte n’a pas les droits d’administration.</p>
        <Button className="mt-4" variant="outline" onClick={signOut}>Se déconnecter</Button>
      </div>,
    );

  const active = (item: (typeof nav)[number]) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));
  return (
    <Ctx.Provider value={{ supabase, refreshSite, flash }}>
      <div className="min-h-dvh bg-cream/40 lg:grid lg:grid-cols-[16rem_1fr]">
        <aside className="border-b border-stone bg-white lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-5 lg:py-6">
            <Link href="/admin" className="font-serif text-2xl">SBR Luxury <span className="text-xs font-sans uppercase tracking-widest text-muted">admin</span></Link>
            <button type="button" onClick={signOut} aria-label="Se déconnecter" className="grid size-11 place-items-center rounded-full hover:bg-cream lg:hidden"><LogOut className="size-5" aria-hidden /></button>
          </div>
          <nav aria-label="Administration" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active(item) ? "page" : undefined}
                className={cn("flex min-h-11 shrink-0 items-center gap-3 rounded-full px-4 text-sm transition-colors lg:rounded-lg", active(item) ? "bg-ink text-white" : "hover:bg-cream")}
              >
                <item.icon className="size-4" aria-hidden /> {item.label}
              </Link>
            ))}
          </nav>
          <div className="hidden px-3 pt-6 lg:block">
            <Link href="/" className="flex min-h-11 items-center rounded-lg px-4 text-sm text-muted hover:bg-cream">Voir le site</Link>
            <button type="button" onClick={signOut} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-4 text-sm text-muted hover:bg-cream"><LogOut className="size-4" aria-hidden /> Se déconnecter</button>
          </div>
        </aside>
        <main id="contenu" className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {notice && <p role="status" className="pointer-events-auto rounded-full bg-ink px-5 py-3 text-sm text-white shadow-lg">{notice}</p>}
      </div>
    </Ctx.Provider>
  );
}
