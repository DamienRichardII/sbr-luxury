import type { ReactNode } from "react";
import { PageShell } from "@/components/ui/page-shell";
import { RichText } from "@/components/ui/rich-text";
import { getPage } from "@/lib/settings";

/** Affiche le texte rédigé dans l'admin ; sans contenu, affiche le contenu de repli fourni. */
export async function ManagedPage({ slug, fallbackTitle, fallback, accordion }: { slug: string; fallbackTitle: string; fallback: ReactNode; accordion?: boolean }) {
  const page = await getPage(slug);
  if (!page) return <PageShell title={fallbackTitle} narrow>{fallback}</PageShell>;
  return (
    <PageShell title={page.title} narrow>
      <RichText body={page.body} accordion={accordion} />
    </PageShell>
  );
}
