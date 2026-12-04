import type { CartLine, Product } from "@/types";
import type { Settings } from "@/lib/settings-shared";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { openWhatsApp, orderMessage } from "@/lib/whatsapp";

type Item = Pick<CartLine, "slug" | "quantity" | "color" | "size">;

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newOrderRef() {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `SBR-${Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("")}`;
}

/**
 * Enregistre la commande dans le registre (si Supabase est branché et que le catalogue est réel)
 * puis ouvre WhatsApp avec le récapitulatif. L'enregistrement ne bloque jamais l'ouverture de WhatsApp.
 */
export function placeOrder(items: Item[], products: Product[], settings: Pick<Settings, "whatsappNumber">) {
  const ref = newOrderRef();
  const text = orderMessage(items, products, window.location.origin, ref);
  const rows = items.flatMap((it) => {
    const p = products.find((x) => x.slug === it.slug);
    return p ? [{ slug: p.slug, name: p.name, price: p.price, quantity: it.quantity, color: it.color ?? null, size: it.size ?? null }] : [];
  });
  const supabase = getBrowserSupabase();
  if (supabase && rows.length && products.some((p) => !p.demo)) {
    const total = rows.reduce((s, r) => s + r.price * r.quantity, 0);
    supabase.from("orders").insert({ ref, items: rows, total }).then(() => undefined, () => undefined);
  }
  openWhatsApp(text, settings.whatsappNumber);
}
