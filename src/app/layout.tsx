import type { Metadata, Viewport } from "next";
import { MotionConfig } from "motion/react";
import "@/styles/globals.css";
import { TopBar } from "@/components/layout/top-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/toast";
import { WhatsAppFloat } from "@/components/ui/whatsapp-float";
import { siteConfig } from "@/data/site";
import { getCatalog } from "@/lib/catalog";
import { CatalogProvider } from "@/features/catalog/provider";
import { SettingsProvider } from "@/features/settings/provider";
import { getSettings } from "@/lib/settings";
import { ShopChrome } from "@/components/layout/shop-chrome";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: "SBR Luxury — Mode de luxe à prix accessibles", template: "%s | SBR Luxury" },
  description: siteConfig.description,
  openGraph: { siteName: siteConfig.name, locale: "fr_FR", type: "website" },
  alternates: { canonical: "/" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f0e9dd" };

/** Boutique toujours à jour : les pages sont générées à chaque visite (le catalogue et les réglages viennent de Supabase). */
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [products, settings] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <html lang="fr">
      <body className="antialiased">
        <MotionConfig reducedMotion="user">
          <SettingsProvider settings={settings}>
          <CatalogProvider products={products}>
            <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Aller au contenu</a>
            <ShopChrome top={<><TopBar /><Header /></>} bottom={<><Footer /><WhatsAppFloat /></>}>
              <main id="contenu">{children}</main>
            </ShopChrome>
            <Toaster />
          </CatalogProvider>
          </SettingsProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
