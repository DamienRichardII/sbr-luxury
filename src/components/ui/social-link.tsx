import { InstagramIcon, SnapchatIcon, TiktokIcon, WhatsappIcon } from "./social-icons";

export function SocialIcon({ id, className }: { id: string; className?: string }) {
  if (id === "tiktok") return <TiktokIcon className={className} />;
  if (id === "instagram") return <InstagramIcon className={className} />;
  if (id === "whatsapp") return <WhatsappIcon className={className} />;
  return <SnapchatIcon className={className} />;
}
