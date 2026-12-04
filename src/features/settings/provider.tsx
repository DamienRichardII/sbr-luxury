"use client";
import { createContext, useContext } from "react";
import { defaultSettings, type Settings } from "@/lib/settings-shared";

const Ctx = createContext<Settings>(defaultSettings);

export function SettingsProvider({ settings, children }: { settings: Settings; children: React.ReactNode }) {
  return <Ctx.Provider value={settings}>{children}</Ctx.Provider>;
}
/** Réglages du site (numéro WhatsApp, annonces, visuels…) côté client. */
export const useSettings = () => useContext(Ctx);
