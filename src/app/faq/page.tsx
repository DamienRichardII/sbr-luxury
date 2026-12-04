import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/ui/page-shell";
import { RichText } from "@/components/ui/rich-text";
import { getPage, getSettings } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("FAQ", "Questions fréquentes sur SBR Luxury.", "/faq");

export default async function Page() {
  const [page, settings] = await Promise.all([getPage("faq"), getSettings()]);
  const defaults = [
    { q: "Comment commander ?", a: "Ajoutez vos articles au panier puis appuyez sur « Commander sur WhatsApp » : votre panier est envoyé à notre équipe, qui confirme la disponibilité et la suite avec vous." },
    { q: "Comment payer ?", a: "Le règlement se fait avec notre équipe sur WhatsApp, après confirmation de votre commande. Aucune donnée bancaire n’est demandée sur ce site." },
    { q: "La livraison est-elle gratuite ?", a: `${settings.freeShippingLabel}.` },
    { q: "Puis-je précommander un article ?", a: "Oui, contactez-nous sur WhatsApp ou en message privé sur Instagram, Snapchat ou TikTok." },
    { q: "Comment contacter le service client ?", a: `Par WhatsApp au ${settings.whatsappDisplay}, ou via la page Contact, 7j/7.` },
  ];
  return (
    <PageShell title={page?.title ?? "Questions fréquentes"} narrow>
      {page ? (
        <RichText body={page.body} accordion />
      ) : (
        <RichText accordion body={defaults.map((f) => `## ${f.q}\n${f.a}`).join("\n\n")} />
      )}
      <p className="mt-10 text-center text-sm text-muted">Découvrez aussi <Link href="/notre-histoire" className="underline">notre histoire</Link>.</p>
    </PageShell>
  );
}
