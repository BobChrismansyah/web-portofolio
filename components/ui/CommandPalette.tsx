"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import {
  Aperture, BarChart3, BookOpen, Briefcase, Check, Copy, Download, FolderKanban,
  Home, Images, Languages, Mail, Search, SunMoon, X,
} from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import { setCommandOpen, useCommandOpen } from "@/lib/command";
import { toggleTheme } from "@/lib/theme";
import { toggleDollyZoom, useDollyZoom } from "@/lib/dollyzoom";
import type { MessageKey } from "@/lib/i18n";

type Group = "sections" | "projects" | "actions";
type Item = { id: string; group: Group; label: string; hint?: string; icon: React.ReactNode; run: () => void };

const sectionLinks: { href: string; key: MessageKey; icon: React.ReactNode }[] = [
  { href: "#hero", key: "navHome", icon: <Home size={15} /> },
  { href: "#experience", key: "navExperience", icon: <Briefcase size={15} /> },
  { href: "#story", key: "navStory", icon: <BookOpen size={15} /> },
  { href: "#stats", key: "navSummary", icon: <BarChart3 size={15} /> },
  { href: "#projects", key: "navProjects", icon: <FolderKanban size={15} /> },
  { href: "#gallery", key: "navGallery", icon: <Images size={15} /> },
  { href: "#contact", key: "navContact", icon: <Mail size={15} /> },
];

export function CommandPalette() {
  const open = useCommandOpen();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const { locale, setLocale, profile, t } = useSite();
  const dolly = useDollyZoom();
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const close = () => setCommandOpen(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!open);
      } else if (e.key === "Escape" && open) {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    lenis?.stop();
    if (!lenis) document.body.style.overflow = "hidden";
    return () => {
      lenis?.start();
      if (!lenis) document.body.style.overflow = "";
      previous?.focus();
    };
  }, [open, lenis]);

  const goTo = (href: string) => {
    close();
    if (pathname !== "/") {
      router.push(`/${href}`);
      return;
    }
    requestAnimationFrame(() => {
      const el = document.querySelector(href);
      if (!el) return;
      if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -64, duration: 1.1 });
      else el.scrollIntoView({ behavior: "smooth" });
    });
  };

  const downloadCv = () => {
    const anchor = document.createElement("a");
    anchor.href = "/cv.pdf";
    anchor.download = "Bob-Chrismansyah-CV.pdf";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    close();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.contact.email);
      setCopied(true);
    } catch {
      window.location.assign(`mailto:${profile.contact.email}`);
    }
  };

  const items: Item[] = [
    ...sectionLinks.map(({ href, key, icon }) => ({
      id: href, group: "sections" as const, label: t(key), icon, run: () => goTo(href),
    })),
    ...profile.projects.map((project) => ({
      id: project.slug, group: "projects" as const, label: project.title, hint: String(project.year),
      icon: <FolderKanban size={15} />,
      run: () => { close(); router.push(`/projects/${project.slug}`); },
    })),
    {
      id: "theme", group: "actions", label: t("cmdTheme"), icon: <SunMoon size={15} />,
      run: () => { toggleTheme(); close(); },
    },
    {
      id: "dolly", group: "actions", label: t("cmdDollyZoom"), hint: dolly ? "ON" : "OFF",
      icon: <Aperture size={15} />, run: () => { toggleDollyZoom(); close(); },
    },
    {
      id: "locale", group: "actions", label: locale === "id" ? t("langToEn") : t("langToId"),
      icon: <Languages size={15} />, run: () => { setLocale(locale === "id" ? "en" : "id"); close(); },
    },
    {
      id: "copy", group: "actions", label: copied ? t("cmdCopied") : t("cmdCopyEmail"),
      icon: copied ? <Check size={15} /> : <Copy size={15} />, run: copyEmail,
    },
    {
      id: "cv", group: "actions", label: t("cmdDownloadCv"), icon: <Download size={15} />, run: downloadCv,
    },
  ];

  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? items.filter((item) => `${item.label} ${item.hint ?? ""}`.toLowerCase().includes(needle))
    : items;
  const current = filtered.length ? Math.min(active, filtered.length - 1) : -1;
  const groups: { id: Group; label: string }[] = [
    { id: "sections", label: t("cmdSections") },
    { id: "projects", label: t("cmdProjects") },
    { id: "actions", label: t("cmdActions") },
  ];

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(Math.min(filtered.length - 1, current + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(Math.max(0, current - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[current]?.run();
    } else if (e.key === "Escape") {
      close();
    }
  };

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="command" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }} onClick={close}
          className="fixed inset-0 z-[120] bg-black/60 p-4 pt-[10vh] backdrop-blur-sm md:pt-[16vh]">
          <motion.div role="dialog" aria-modal="true" aria-label={t("cmdOpen")} onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search size={16} className="shrink-0 text-muted" />
              <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setActive(0); }} onKeyDown={onKeyDown}
                placeholder={t("cmdPlaceholder")} aria-label={t("cmdPlaceholder")}
                className="h-14 w-full bg-transparent text-sm text-fg outline-none placeholder:text-muted" />
              <button type="button" onClick={close} aria-label={t("lightboxClose")}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted hover:border-accent hover:text-accent">
                <X size={14} />
              </button>
            </div>
            <div className="max-h-[52vh] overflow-y-auto overscroll-contain p-2">
              {groups.map((group) => {
                const groupItems = filtered.filter((item) => item.group === group.id);
                if (!groupItems.length) return null;
                return (
                  <div key={group.id} className="mb-2 last:mb-0">
                    <p className="px-3 pb-1.5 pt-2 text-[10px] uppercase tracking-[0.25em] text-muted">{group.label}</p>
                    {groupItems.map((item) => {
                      flatIndex += 1;
                      const index = flatIndex;
                      return (
                        <button key={item.id} type="button" onMouseEnter={() => setActive(index)} onClick={item.run}
                          aria-current={index === current ? "true" : undefined}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${index === current ? "bg-accent-soft text-fg" : "text-muted hover:bg-accent-soft/60 hover:text-fg"}`}>
                          <span className={index === current ? "text-accent" : "text-muted"}>{item.icon}</span>
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {item.hint && <span className="text-[10px] tracking-widest text-muted">{item.hint}</span>}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
              {!filtered.length && <p className="px-3 py-10 text-center text-sm text-muted">{t("cmdEmpty")}</p>}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-2.5 text-[10px] text-muted">
              <span>{t("cmdHint")}</span>
              <span className="hidden sm:inline">Ctrl K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
