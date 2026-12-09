import { Reveal } from "@/components/ui/reveal";

const steps = [
  { title: "Choisis tes articles", text: "Ajoute-les à ton panier. Tu ne trouves pas ton produit ? Envoie-nous une photo ou la référence sur WhatsApp." },
  { title: "Envoie ta commande", text: "Dans le panier, « Commander sur WhatsApp » ouvre la conversation avec ton récapitulatif et ta référence de commande déjà rédigés." },
  { title: "Confirme avec notre équipe", text: "On vérifie la disponibilité, la taille et ton adresse de livraison, puis on t'indique comment régler ta commande." },
  { title: "C'est commandé !", text: "Une fois le règlement confirmé, on prépare ton colis. Livraison gratuite en France." },
];

export function HowToOrder() {
  return (
    <section aria-labelledby="how-title" className="border-b border-stone bg-cream py-12 lg:py-16">
      <div className="mx-auto max-w-[var(--container-page)] px-4 sm:px-6">
        <Reveal>
          <h2 id="how-title" className="text-title text-center">Comment commander</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-muted">Quatre étapes, directement avec notre équipe sur WhatsApp.</p>
        </Reveal>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.07} className="h-full">
              <li className="flex h-full flex-col gap-3 border border-stone bg-paper p-6">
                <span aria-hidden className="font-serif text-3xl text-muted [font-variant-numeric:lining-nums]">{i + 1}</span>
                <h3 className="text-xl">{s.title}</h3>
                <p className="text-sm text-muted">{s.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
