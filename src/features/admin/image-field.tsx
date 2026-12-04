"use client";
import { useRef, useState } from "react";
import { ImagePlus, RotateCcw } from "lucide-react";
import { useAdmin } from "./context";
import { uploadImage } from "./upload";

/** Choix d'une photo (envoi vers Supabase Storage) avec aperçu et retour à l'image par défaut. */
export function ImageField({ label, value, onChange, folder = "site", hint, max = 2000 }: {
  label: string; value: string; onChange: (url: string) => void; folder?: string; hint?: string; max?: number;
}) {
  const { supabase } = useAdmin();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [broken, setBroken] = useState(false);
  const id = `img-${label.replace(/\W+/g, "-").toLowerCase()}`;

  const pick = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await uploadImage(supabase, file, folder, max));
      setBroken(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Envoi impossible");
    }
    setBusy(false);
    if (ref.current) ref.current.value = "";
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid h-24 w-32 shrink-0 place-items-center overflow-hidden rounded-lg border border-stone bg-cream text-xs text-muted">
          {value && !broken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={`Aperçu : ${label}`} className="size-full object-cover" onError={() => setBroken(true)} />
          ) : (
            <span>Aucune photo</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={ref} id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files)} />
          <label htmlFor={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-ink/80 px-5 text-sm font-medium hover:bg-ink hover:text-white">
            <ImagePlus className="size-4" aria-hidden /> {busy ? "Envoi…" : value ? "Changer la photo" : "Choisir une photo"}
          </label>
          {value && (
            <button type="button" onClick={() => { onChange(""); setBroken(false); }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone px-5 text-sm hover:border-ink">
              <RotateCcw className="size-4" aria-hidden /> Retirer
            </button>
          )}
        </div>
      </div>
      {hint && <p className="text-xs text-muted">{hint}</p>}
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
