import { cn } from "@/lib/utils";

export function PageHeading({ title, subtitle, actions }: { title: string; subtitle?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-display">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export const Panel = ({ className, ...p }: React.ComponentProps<"section">) => (
  <section className={cn("rounded-[var(--radius-card)] border border-stone bg-white p-5 sm:p-6", className)} {...p} />
);

export const chip = (on: boolean) =>
  cn("min-h-11 shrink-0 rounded-full border px-4 text-sm transition-colors", on ? "border-ink bg-ink text-white" : "border-stone bg-white hover:border-ink");

export const checkClass = "size-5 accent-black";
