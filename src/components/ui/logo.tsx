import Image from "next/image";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

/** variant "light" : logo crème, pour les fonds soie / photo (hero). Par défaut : version taupe foncé, pour fonds clairs. */
export function Logo({ className, priority = false, sizes, variant = "default" }: { className?: string; priority?: boolean; sizes?: string; variant?: "default" | "light" }) {
  const l = siteConfig.logo;
  return (
    <Image
      src={variant === "light" ? l.lightSrc : l.src}
      alt="SBR Luxury"
      width={l.width}
      height={l.height}
      priority={priority}
      sizes={sizes}
      className={cn("h-auto w-full select-none", className)}
    />
  );
}
