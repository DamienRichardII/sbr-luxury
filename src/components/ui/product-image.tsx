"use client";
import Image from "next/image";
import { useState } from "react";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

/** Affiche l'image ; si le fichier est absent, une tuile de marque (logo en filigrane) — aucune image inventée. */
export function ProductImage({
  src, alt, sizes, priority, className, imgClassName, label, fallback = "brand",
}: {
  src?: string; alt: string; sizes: string; priority?: boolean; className?: string; imgClassName?: string; label?: string;
  /** "brand" : tuile avec filigrane ; "none" : fond neutre sans contenu (bannières) */
  fallback?: "brand" | "none";
}) {
  const [failed, setFailed] = useState(!src);
  return (
    <div className={cn("relative overflow-hidden bg-stone", className)}>
      {failed ? (
        <div
          {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
          className="absolute inset-0 grid place-items-center bg-gradient-to-br from-stone via-cream to-stone"
        >
          {fallback === "brand" && (
            <div className="flex flex-col items-center gap-2 px-3 text-center">
              <Image src={siteConfig.logo.src} alt="" width={siteConfig.logo.width} height={siteConfig.logo.height} sizes="120px" className="h-auto w-[34%] min-w-14 max-w-24 opacity-[0.16]" />
              {label && <span className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">{label}</span>}
            </div>
          )}
        </div>
      ) : (
        <Image
          src={src!}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          onError={() => setFailed(true)}
          className={cn("object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
