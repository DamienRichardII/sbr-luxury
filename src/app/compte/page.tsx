import type { Metadata } from "next";
import { Heart, MessageCircle } from "lucide-react";
import { LoginForm } from "@/features/account/login-form";
import { PageShell } from "@/components/ui/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { siteConfig } from "@/data/site";
import { getSettings } from "@/lib/settings";
import { waUrl } from "@/lib/settings-shared";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = { ...pageMetadata("Mon espace", "Votre espace SBR Luxury : favoris et suivi de commande.", "/compte"), robots: { index: false } };

export default async function Page() {
  const settings = await getSettings();
  if (siteConfig.backendConnected)
    return (
      <PageShell title="Espace abonnés" intro="Suivez vos commandes, vos favoris et accédez à des offres exclusives." narrow>
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] border border-stone p-6 sm:p-8"><LoginForm /></div>
      </PageShell>
    );
  return (
    <PageShell title="Mon espace" intro="L’espace abonné ouvrira prochainement. En attendant, tout se passe sur WhatsApp." narrow>
      <div className="mx-auto grid max-w-xl gap-3">
        <div className="rounded-[var(--radius-card)] border border-stone p-6">
          <h2 className="text-2xl">Suivre ma commande</h2>
          <p className="mt-1 text-sm text-muted">Écrivez-nous avec votre nom et le détail de votre commande, nous vous répondons sur WhatsApp ({settings.whatsappDisplay}).</p>
          <ButtonLink href={waUrl(settings, "Bonjour SBR Luxury, je souhaite suivre ma commande.")} target="_blank" rel="noopener noreferrer" className="mt-4">
            <MessageCircle className="size-4" aria-hidden /> Suivre sur WhatsApp
          </ButtonLink>
        </div>
        <div className="rounded-[var(--radius-card)] border border-stone p-6">
          <h2 className="text-2xl">Mes favoris</h2>
          <p className="mt-1 text-sm text-muted">Vos favoris sont enregistrés sur cet appareil.</p>
          <ButtonLink href="/favoris" variant="outline" className="mt-4"><Heart className="size-4" aria-hidden /> Voir mes favoris</ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
