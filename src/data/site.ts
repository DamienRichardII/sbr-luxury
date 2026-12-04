// Paramètres centralisés de la boutique — à adapter sans toucher aux composants.
export const siteConfig = {
  name: "SBR Luxury",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "SBR Luxury : sacs, vêtements, chaussures et accessoires de style luxe à prix accessibles. Livraison gratuite en France.",
  currency: "EUR",
  locale: "fr-FR",
  /** Canal de commande actuel : WhatsApp (numéro au format international, sans + ni espaces) */
  whatsapp: { number: "33668290610", display: "+33 6 68 29 06 10" },
  /** Passe à true quand Stripe Checkout est branché */
  paymentsConnected: false,
  /** Passe à true quand Supabase (auth/DB) est branché */
  backendConnected: false,
  freeShippingLabel: "Livraison gratuite en France",
  contactEmail: "sbrluxury@outlook.fr",
  /** Logo officiel : png transparent (header, footer) et version « carte » crème (hero) */
  logo: {
    src: "/logos/sbr-luxury.png", width: 1428, height: 1578,
    plateSrc: "/logos/sbr-luxury-plate.png", plateWidth: 1392, plateHeight: 1542,
  },
  /** Image de fond du hero (optionnelle) : déposer public/images/hero/hero.jpg */
  heroImage: "/images/hero/hero.jpg",
  editorialImage: "/images/editorial/banner.jpg",
} as const;

export const whatsappUrl = (text = "") =>
  `https://wa.me/${siteConfig.whatsapp.number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const socialLinks = [
  { id: "whatsapp", label: "WhatsApp", href: whatsappUrl("Bonjour SBR Luxury, j'ai une question.") },
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@sbrluxury" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/sbr__luxury" },
  { id: "snapchat", label: "Snapchat", href: "https://www.snapchat.com/add/sbrluxury" },
] as const; // URLs à vérifier avec le client (handle @sbrluxury d'après la maquette)

export const socialHandle = "@sbr__luxury";
