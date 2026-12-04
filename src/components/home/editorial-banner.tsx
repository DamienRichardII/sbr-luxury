import { ArrowRight } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { getSettings } from "@/lib/settings";

export async function EditorialBanner() {
  const s = await getSettings();
  return (
    <section aria-labelledby="edito-title" className="relative isolate overflow-hidden bg-stone text-ink">
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(90%_120%_at_85%_40%,#efe8dd_0%,#e6dfd5_60%,#d8cfc2_100%)]" />
      <ProductImage src={s.editorialImage} alt="" sizes="100vw" className="absolute inset-0 -z-10 bg-transparent" fallback="none" imgClassName="object-[70%_center]" />
      <div aria-hidden className="absolute inset-0 -z-[5] bg-gradient-to-t from-stone/90 via-stone/50 to-transparent md:bg-gradient-to-r md:from-stone/90 md:via-stone/50 md:to-transparent" />
      <div className="mx-auto flex min-h-[26rem] max-w-[var(--container-page)] items-end px-5 py-10 sm:px-6 md:min-h-[22rem] md:items-center md:py-14">
        <Reveal className="max-w-md">
          <h2 id="edito-title" className="text-display text-balance">{s.editorialTitle}</h2>
          <ButtonLink href="/best-sellers#collection" variant="outline" className="mt-6 w-full sm:w-auto">
            {s.editorialCta} <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
