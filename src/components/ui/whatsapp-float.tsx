import { siteConfig, whatsappUrl } from "@/data/site";
import { WhatsappIcon } from "./social-icons";

export function WhatsAppFloat() {
  return (
    <aside aria-label="Contact WhatsApp">
    <a
      href={whatsappUrl("Bonjour SBR Luxury, j'ai une question.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Nous écrire sur WhatsApp (${siteConfig.whatsapp.display})`}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid size-14 place-items-center rounded-full bg-ink text-white shadow-lg ring-1 ring-white/20 transition-transform hover:scale-105 active:scale-95 sm:right-6"
    >
      <WhatsappIcon className="size-6" />
    </a>
    </aside>
  );
}
