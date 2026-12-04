import type { Metadata } from "next";
import { Todo } from "@/components/ui/page-shell";
import { ManagedPage } from "@/components/ui/managed-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Politique de confidentialité", "Politique de confidentialité et mentions légales de SBR Luxury.", "/confidentialite");
export default function Page() {
  return (
    <ManagedPage
      slug="confidentialite"
      fallbackTitle="Politique de confidentialité"
      fallback={
        <div className="space-y-5 text-[0.95rem] leading-relaxed">
        <p>Ce site n’enregistre aucune donnée bancaire. Les commandes envoyées par WhatsApp sont conservées dans un registre interne (articles commandés), sans nom ni coordonnées tant que vous ne les communiquez pas sur WhatsApp.</p>
        <Todo>mentions légales (raison sociale, SIREN, adresse, hébergeur, directeur de publication), traitements de données, droits RGPD, cookies et consentement si des traceurs non essentiels sont ajoutés.</Todo>
        </div>
      }
    />
  );
}
