import type { CartLine } from "@/types";
import type { Product } from "@/types";
import { waUrl } from "@/lib/settings-shared";
import { formatPrice } from "@/lib/utils";

interface Item { slug: string; quantity: number; color?: string; size?: string }

const itemLine = (it: Item, i: number, origin: string, products: Product[]) => {
  const p = products.find((x) => x.slug === it.slug);
  if (!p) return "";
  const variant = [it.color, it.size && `taille ${it.size}`].filter(Boolean).join(", ");
  const link = origin && !origin.includes("localhost") ? `\n   ${origin}/produit/${p.slug}` : "";
  return `${i + 1}. ${p.name} x ${it.quantity}${variant ? ` (${variant})` : ""} - ${formatPrice(p.price * it.quantity)}${link}`;
};

/** Message de commande prérempli (WhatsApp est le canal de commande et de paiement). */
export function orderMessage(items: (Item | CartLine)[], products: Product[], origin = "", ref = ""): string {
  const total = items.reduce((s, it) => s + (products.find((x) => x.slug === it.slug)?.price ?? 0) * it.quantity, 0);
  return [
    `Bonjour SBR Luxury, je souhaite passer commande${ref ? ` (réf. ${ref})` : ""} :`,
    "",
    ...items.map((it, i) => itemLine(it, i, origin, products)),
    "",
    `Total : ${formatPrice(total)}`,
    "",
    "Nom :",
    "Adresse de livraison :",
    "",
    "Merci de me confirmer la disponibilite et le mode de paiement.",
  ].join("\n");
}

/** Ouvre WhatsApp (nouvel onglet ; repli sur la même fenêtre si le navigateur bloque). */
export function openWhatsApp(text: string, whatsappNumber: string) {
  const url = waUrl({ whatsappNumber }, text);
  const w = window.open(url, "_blank", "noopener,noreferrer");
  if (!w) window.location.href = url;
}
