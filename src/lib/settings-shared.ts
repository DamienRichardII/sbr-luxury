import { siteConfig } from "@/data/site";

/** Réglages modifiables depuis l'admin. Tout champ vide retombe sur la valeur par défaut. */
export interface Settings {
  whatsappNumber: string;
  whatsappDisplay: string;
  contactEmail: string;
  freeShippingLabel: string;
  /** 3 messages défilants de la barre du haut */
  announcements: string[];
  tiktok: string;
  instagram: string;
  snapchat: string;
  heroImage: string;
  editorialImage: string;
  editorialTitle: string;
  editorialCta: string;
  categoryImages: Record<string, string>;
}

export const defaultSettings: Settings = {
  whatsappNumber: siteConfig.whatsapp.number,
  whatsappDisplay: siteConfig.whatsapp.display,
  contactEmail: siteConfig.contactEmail,
  freeShippingLabel: siteConfig.freeShippingLabel,
  announcements: ["Livraison gratuite en France 🇫🇷", "Paiement sécurisé", "Service client 7j/7"],
  tiktok: "https://www.tiktok.com/@sbrluxury",
  instagram: "https://www.instagram.com/sbr__luxury",
  snapchat: "https://www.snapchat.com/add/sbrluxury",
  heroImage: siteConfig.heroImage,
  editorialImage: siteConfig.editorialImage,
  editorialTitle: "Des pièces iconiques pour un style unique",
  editorialCta: "Voir toutes les nouveautés",
  categoryImages: {
    sacs: "/images/categories/sacs.jpg",
    chaussures: "/images/categories/chaussures.jpg",
    vetements: "/images/categories/vetements.jpg",
    accessoires: "/images/categories/accessoires.jpg",
    "best-sellers": "/images/categories/best-sellers.jpg",
  },
};

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

/** Fusionne la valeur stockée (partielle, non fiable) avec les valeurs par défaut. */
export function mergeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const d = defaultSettings;
  const ann = Array.isArray(r.announcements) ? r.announcements : [];
  const cats = (r.categoryImages && typeof r.categoryImages === "object" ? r.categoryImages : {}) as Record<string, unknown>;
  return {
    whatsappNumber: str(r.whatsappNumber)?.replace(/\D/g, "") || d.whatsappNumber,
    whatsappDisplay: str(r.whatsappDisplay) ?? d.whatsappDisplay,
    contactEmail: str(r.contactEmail) ?? d.contactEmail,
    freeShippingLabel: str(r.freeShippingLabel) ?? d.freeShippingLabel,
    announcements: d.announcements.map((fallback, i) => str(ann[i]) ?? fallback),
    tiktok: str(r.tiktok) ?? d.tiktok,
    instagram: str(r.instagram) ?? d.instagram,
    snapchat: str(r.snapchat) ?? d.snapchat,
    heroImage: str(r.heroImage) ?? d.heroImage,
    editorialImage: str(r.editorialImage) ?? d.editorialImage,
    editorialTitle: str(r.editorialTitle) ?? d.editorialTitle,
    editorialCta: str(r.editorialCta) ?? d.editorialCta,
    categoryImages: Object.fromEntries(Object.entries(d.categoryImages).map(([k, v]) => [k, str(cats[k]) ?? v])),
  };
}

/** Accepte « 06 12 34 56 78 », « +33 6 12… », « 0033… » et renvoie le format international sans + (33612345678). */
export function normalizePhone(input: string): string | null {
  let d = input.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0") && d.length === 10) d = `33${d.slice(1)}`;
  return /^\d{9,15}$/.test(d) ? d : null;
}

export const waUrl = (s: Pick<Settings, "whatsappNumber">, text = "") =>
  `https://wa.me/${s.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const GREETING = "Bonjour SBR Luxury, j'ai une question.";

export const socialLinksFor = (s: Settings) =>
  [
    { id: "whatsapp", label: "WhatsApp", href: waUrl(s, GREETING) },
    { id: "tiktok", label: "TikTok", href: s.tiktok },
    { id: "instagram", label: "Instagram", href: s.instagram },
    { id: "snapchat", label: "Snapchat", href: s.snapchat },
  ] as const;
