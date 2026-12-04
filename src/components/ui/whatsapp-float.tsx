import { getSettings } from "@/lib/settings";
import { GREETING, waUrl } from "@/lib/settings-shared";
import { WhatsappIcon } from "./social-icons";

export async function WhatsAppFloat() {
  const s = await getSettings();
  return (
    <aside aria-label="Contact WhatsApp">
      <a
        href={waUrl(s, GREETING)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Nous écrire sur WhatsApp (${s.whatsappDisplay})`}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid size-14 place-items-center rounded-full bg-ink text-white shadow-lg ring-1 ring-white/20 transition-transform hover:scale-105 active:scale-95 sm:right-6"
      >
        <WhatsappIcon className="size-6" />
      </a>
    </aside>
  );
}
