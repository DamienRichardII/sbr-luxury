import type { Metadata } from "next";
import { Todo } from "@/components/ui/page-shell";
import { ManagedPage } from "@/components/ui/managed-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Notre histoire", "L’histoire de SBR Luxury : le style luxe à prix accessibles.", "/notre-histoire");
export default function Page() {
  return (
    <ManagedPage
      slug="histoire"
      fallbackTitle="Notre histoire"
      fallback={<Todo>présentation de la marque SBR Luxury, à rédiger avec le client.</Todo>}
    />
  );
}
