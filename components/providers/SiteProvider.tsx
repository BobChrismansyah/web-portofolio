"use client";
import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { messages, profiles, type Locale, type MessageKey, type Profile } from "@/lib/i18n";

const LOCALE_KEY = "locale";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => { if (e.key === LOCALE_KEY) callback(); };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Locale {
  try {
    const stored = localStorage.getItem(LOCALE_KEY);
    if (stored === "id" || stored === "en") return stored;
  } catch {}
  return typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("id") ? "id" : "en";
}

function getServerSnapshot(): Locale {
  return "id";
}

export function setLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {}
  document.documentElement.lang = locale;
  listeners.forEach((listener) => listener());
}

type SiteContextValue = {
  locale: Locale;
  profile: Profile;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: MessageKey) => string;
};

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<SiteContextValue>(() => ({
    locale,
    profile: profiles[locale],
    setLocale,
    toggleLocale: () => setLocale(locale === "id" ? "en" : "id"),
    t: (key) => messages[locale][key] ?? messages.id[key],
  }), [locale]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) throw new Error("useSite must be used inside SiteProvider");
  return context;
}
