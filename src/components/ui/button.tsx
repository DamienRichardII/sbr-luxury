import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "solid" | "outline" | "outline-light" | "light";
const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-none px-7 text-xs font-normal uppercase tracking-[0.18em] transition-[background-color,color,border-color,transform,box-shadow] duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const variants: Record<Variant, string> = {
  solid: "bg-ink text-cream hover:bg-transparent hover:text-ink border border-ink",
  outline: "border border-ink/70 text-ink hover:bg-ink hover:text-cream",
  "outline-light": "border border-cream/80 text-cream hover:bg-cream hover:text-ink",
  light: "border border-cream bg-cream text-ink hover:bg-transparent hover:text-cream",
};

export function buttonClass(variant: Variant = "solid", className?: string) {
  return cn(base, variants[variant], className);
}

export function ButtonLink({ variant, className, ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}

export function Button({ variant, className, ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type="button" className={buttonClass(variant, className)} {...props} />;
}
