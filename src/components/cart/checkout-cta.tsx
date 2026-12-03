"use client";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/store";
import { useCatalog } from "@/features/catalog/provider";
import { orderMessage, openWhatsApp } from "@/lib/whatsapp";

/** CTA de commande : envoie le panier récapitulé à SBR Luxury sur WhatsApp. */
export function CheckoutCTA({ className }: { className?: string }) {
  const lines = useCart((s) => s.lines);
  const { products } = useCatalog();
  return (
    <div className={className}>
      <Button
        className="w-full"
        disabled={lines.length === 0}
        aria-describedby="checkout-note"
        onClick={() => openWhatsApp(orderMessage(lines, products, window.location.origin))}
      >
        <MessageCircle className="size-4" aria-hidden /> Commander sur WhatsApp
      </Button>
      <p id="checkout-note" className="mt-2 text-center text-xs text-muted">
        Votre panier est envoyé à notre équipe sur WhatsApp, qui confirme la disponibilité et le règlement avec vous.
      </p>
    </div>
  );
}
