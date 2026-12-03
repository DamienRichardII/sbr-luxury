import { useId, cloneElement, isValidElement } from "react";
import { cn } from "@/lib/utils";

export const inputClass = "min-h-12 w-full rounded-lg border border-stone bg-white px-4 text-base outline-none focus:border-ink";

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: React.ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>; className?: string }) {
  const id = useId();
  const desc = error ? `${id}-e` : hint ? `${id}-h` : undefined;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {isValidElement(children) && cloneElement(children, { id, "aria-invalid": !!error, "aria-describedby": desc })}
      {error ? <p id={`${id}-e`} role="alert" className="text-xs text-red-700">{error}</p> : hint ? <p id={`${id}-h`} className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
