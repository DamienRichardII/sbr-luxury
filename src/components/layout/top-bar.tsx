"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Lock, Headphones } from "lucide-react";
import { useSettings } from "@/features/settings/provider";
import { socialLinksFor } from "@/lib/settings-shared";
import { SocialIcon } from "@/components/ui/social-link";

const icons = [Heart, Lock, Headphones];

export function TopBar() {
  const settings = useSettings();
  const socialLinks = socialLinksFor(settings);
  const messages = settings.announcements.map((text, n) => ({ icon: icons[n % icons.length]!, text }));
  const [i, setI] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % messages.length), 3500);
    return () => clearInterval(t);
  }, [messages.length]);
  const M = messages[i % messages.length]!;
  return (
    <section aria-label="Informations boutique" className="border-b border-stone bg-stone/60 text-ink">
      <div className="mx-auto flex h-10 max-w-[var(--container-page)] items-center justify-between gap-4 px-4 text-xs sm:px-6">
        {/* Mobile : un message à la fois, jamais coupé */}
        <div className="relative h-full flex-1 overflow-hidden md:hidden" aria-live="off">
          <AnimatePresence mode="wait">
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 flex items-center justify-center gap-2"
            >
              <M.icon className="size-3.5" aria-hidden /> {M.text}
            </motion.p>
          </AnimatePresence>
        </div>
        <ul className="hidden items-center gap-5 md:flex">
          {messages.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 whitespace-nowrap"><Icon className="size-3.5" aria-hidden />{text}</li>
          ))}
        </ul>
        <div className="hidden items-center gap-3 md:flex">
          <span className="text-muted">Suis-nous :</span>
          {socialLinks.map((s) => (
            <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-muted">
              <SocialIcon id={s.id} className="size-3.5" /> <span className="hidden lg:inline">{s.label}</span>
              <span className="sr-only lg:hidden">{s.label}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
