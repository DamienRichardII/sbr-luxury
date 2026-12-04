export interface PageDef { slug: string; label: string; title: string; legal?: boolean; starter: string }

/** Pages modifiables. Le « modèle de départ » n'est qu'une trame : le texte final reste à rédiger (et à faire valider pour le juridique). */
export const PAGE_DEFS: PageDef[] = [
  {
    slug: "faq", label: "FAQ", title: "Questions fréquentes",
    starter: "## Comment commander ?\nAjoutez vos articles au panier puis appuyez sur « Commander sur WhatsApp » : votre panier est envoyé à notre équipe, qui confirme la disponibilité et la suite avec vous.\n\n## Comment payer ?\nLe règlement se fait avec notre équipe sur WhatsApp, après confirmation de votre commande. Aucune donnée bancaire n’est demandée sur ce site.\n\n## La livraison est-elle gratuite ?\nOui, la livraison est gratuite en France.\n\n## Puis-je précommander un article ?\nOui, contactez-nous sur WhatsApp ou en message privé sur Instagram, Snapchat ou TikTok.\n\n## Comment contacter le service client ?\nPar WhatsApp ou via la page Contact, 7j/7.",
  },
  { slug: "histoire", label: "Notre histoire", title: "Notre histoire", starter: "SBR Luxury, c’est le style luxe à prix accessibles.\n\n## Notre univers\nDécrivez ici la marque, son origine et ses valeurs." },
  {
    slug: "cgv", label: "CGV", title: "Conditions générales de vente", legal: true,
    starter: "## 1. Identité du vendeur\nRaison sociale, forme juridique, SIREN, adresse, e-mail, téléphone.\n\n## 2. Produits et prix\nLes prix sont indiqués en euros, toutes taxes comprises.\n\n## 3. Commande\nLa commande est passée via WhatsApp et confirmée après vérification de la disponibilité.\n\n## 4. Paiement\nModes de paiement acceptés et moment du règlement.\n\n## 5. Livraison\nDélais, transporteurs, frais.\n\n## 6. Droit de rétractation\nDélai légal de 14 jours à compter de la réception, selon les conditions légales.\n\n## 7. Garanties\nGarantie légale de conformité et des vices cachés.\n\n## 8. Médiation et litiges\nCoordonnées du médiateur de la consommation.",
  },
  {
    slug: "retours", label: "Retours", title: "Politique de retour", legal: true,
    starter: "## Délai de retour\nIndiquez le délai pour retourner un article.\n\n## Conditions\nÉtat des articles acceptés (non portés, avec étiquettes…).\n\n## Comment faire\nContactez-nous sur WhatsApp avec votre référence de commande.\n\n## Remboursement ou échange\nDélais et modalités.",
  },
  {
    slug: "livraison", label: "Livraison", title: "Livraison",
    starter: "La livraison est gratuite en France.\n\n## Délais\nIndiquez les délais de préparation et de livraison.\n\n## Transporteurs\nNoms des transporteurs et suivi de colis.\n\n## Hors France\nZones desservies et tarifs.",
  },
  {
    slug: "confidentialite", label: "Confidentialité", title: "Politique de confidentialité", legal: true,
    starter: "## Mentions légales\nRaison sociale, SIREN, adresse, directeur de la publication, hébergeur.\n\n## Données collectées\nCe site n’enregistre aucune donnée bancaire. Les commandes envoyées par WhatsApp sont conservées dans un registre interne.\n\n## Vos droits\nAccès, rectification, suppression : contactez-nous par e-mail.\n\n## Cookies\nPrécisez les cookies utilisés, le cas échéant.",
  },
];
