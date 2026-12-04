import { Fragment, type ReactNode } from "react";

/**
 * Mise en forme simple pour les pages éditées dans l'admin (aucun HTML brut accepté) :
 * « ## Titre », « ### Sous-titre », « - puce », **gras**, liens https://… et paragraphes séparés par une ligne vide.
 */
type Block = { t: "h2" | "h3" | "p" | "ul"; text?: string; items?: string[] };

function parse(src: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (para.length) out.push({ t: "p", text: para.join(" ") });
    if (list.length) out.push({ t: "ul", items: list });
    para = [];
    list = [];
  };
  for (const raw of src.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) flush();
    else if (line.startsWith("### ")) { flush(); out.push({ t: "h3", text: line.slice(4) }); }
    else if (line.startsWith("## ")) { flush(); out.push({ t: "h2", text: line.slice(3) }); }
    else if (/^[-*] /.test(line)) { if (para.length) flush(); list.push(line.slice(2)); }
    else { if (list.length) flush(); para.push(line); }
  }
  flush();
  return out;
}

function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^https?:\/\//.test(part)) return <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline">{part}</a>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function renderBlock(b: Block, i: number) {
  switch (b.t) {
    case "h2": return <h2 key={i} className="mb-2 mt-8 text-2xl first:mt-0">{inline(b.text!)}</h2>;
    case "h3": return <h3 key={i} className="mb-1 mt-5 text-xl">{inline(b.text!)}</h3>;
    case "ul": return <ul key={i} className="list-disc space-y-1 pl-5">{b.items!.map((it, k) => <li key={k}>{inline(it)}</li>)}</ul>;
    default: return <p key={i}>{inline(b.text!)}</p>;
  }
}

export function RichText({ body, accordion }: { body: string; accordion?: boolean }) {
  const blocks = parse(body);
  if (!accordion) return <div className="space-y-4 text-[0.95rem] leading-relaxed">{blocks.map(renderBlock)}</div>;
  // FAQ : chaque « ## Question » devient un accordéon
  const intro: Block[] = [];
  const sections: { q: string; blocks: Block[] }[] = [];
  for (const b of blocks) {
    if (b.t === "h2") sections.push({ q: b.text!, blocks: [] });
    else (sections.length ? sections[sections.length - 1]!.blocks : intro).push(b);
  }
  return (
    <div>
      {intro.length > 0 && <div className="mb-6 space-y-4 text-[0.95rem] leading-relaxed">{intro.map(renderBlock)}</div>}
      <div className="divide-y divide-stone border-y border-stone">
        {sections.map((s) => (
          <details key={s.q} className="group py-1" id={/payer|paiement/i.test(s.q) ? "paiement" : undefined}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl [&::-webkit-details-marker]:hidden">{s.q}<span aria-hidden className="transition-transform group-open:rotate-45">+</span></summary>
            <div className="space-y-3 pb-4 text-sm leading-relaxed text-muted">{s.blocks.map(renderBlock)}</div>
          </details>
        ))}
      </div>
    </div>
  );
}
