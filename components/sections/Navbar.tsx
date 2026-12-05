"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Languages, Menu, Moon, Search, Sun, X } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import { TextRoll } from "@/components/motion/TextEffects";
import { useLenis } from "lenis/react";
import { useFinePointer, useReducedMotion } from "@/lib/useReducedMotion";
import { setCommandOpen } from "@/lib/command";
import { toggleTheme } from "@/lib/theme";
import type { MessageKey } from "@/lib/i18n";

const links: { href: string; key: MessageKey }[] = [
  { href: "#hero", key: "navHome" },
  { href: "#experience", key: "navExperience" },
  { href: "#story", key: "navStory" },
  { href: "#stats", key: "navSummary" },
  { href: "#projects", key: "navProjects" },
  { href: "#gallery", key: "navGallery" },
  { href: "/multimedia", key: "navMultimedia" },
  { href: "#contact", key: "navContact" },
];

const isPage = (href: string) => href.startsWith("/");

export function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#hero");
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const lenis = useLenis();
  const { scrollY } = useScroll();
  const { locale, setLocale, t, profile } = useSite();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const hrefFor = (href: string) => isPage(href) ? href : onHome ? href : `/${href}`;
  const activeFor = (href: string) => isPage(href) ? pathname === href : onHome && active === href;
  useMotionValueEvent(scrollY, "change", (y) => setHidden(y > 200 && y > (scrollY.getPrevious() ?? 0)));

  // While the menu is open the page behind it must not scroll (Lenis stop = html overflow clip).
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [open, lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!onHome) return;
    const targets = links
      .filter((link) => !isPage(link.href))
      .map((link) => document.querySelector(link.href))
      .filter((el): el is Element => Boolean(el));
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActive(`#${visible[0].target.id}`);
    }, { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.1, 0.5] });
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [onHome]);

  return (
    <>
      <a href="#main" className="skip-link">{t("skip")}</a>
      <motion.header animate={{ y: hidden && !open && !reduce && fine ? -100 : 0 }} transition={{ duration: 0.3 }}
        className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/70 backdrop-blur-md">
        <nav aria-label={t("mainMenu")} className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))]">
          <a href={onHome ? "#hero" : "/"} data-cursor="link" className="flex min-h-10 min-w-0 items-center font-display text-base font-bold sm:text-lg"><span className="truncate">{profile.name}</span></a>
          <div className="hidden items-center gap-4 lg:flex">
            {links.map(({ href, key }) => (
              <a key={href} href={hrefFor(href)} data-cursor="link" aria-current={activeFor(href) ? (isPage(href) ? "page" : "location") : undefined}
                className={`group underline-draw text-sm transition-colors hover:text-fg ${activeFor(href) ? "text-accent" : "text-muted"}`}>
                <TextRoll text={t(key)} />
              </a>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button type="button" onClick={toggleTheme} aria-label={t("themeToggle")} title={t("themeToggle")}
              className="theme-toggle grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent">
              <Sun size={16} className="theme-sun" />
              <Moon size={16} className="theme-moon" />
            </button>
            <button type="button" onClick={() => setLocale(locale === "id" ? "en" : "id")}
              aria-label={locale === "id" ? t("langToEn") : t("langToId")} title={locale === "id" ? t("langToEn") : t("langToId")}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] font-semibold tracking-wider text-muted transition-colors hover:border-accent hover:text-accent">
              <Languages size={14} />
              {locale === "id" ? "ID" : "EN"}
            </button>
            <button type="button" onClick={() => setCommandOpen(true)} aria-label={t("cmdOpen")} title={t("cmdOpen")}
              className="hidden h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent sm:grid">
              <Search size={15} />
            </button>
            <a href={onHome ? "#contact" : "/#contact"} data-cursor="link"
              className="hidden rounded-full border border-accent px-4 py-2 text-xs font-semibold text-accent xl:inline-flex">{t("navCta")}</a>
            <button type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t("closeMenu") : t("openMenu")}
              onClick={() => setOpen((v) => !v)}
              className="grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden">
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

      </motion.header>
      {/* Outside the header on purpose: the header has backdrop-blur, which makes `fixed` children size themselves to the 64px header. */}
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-menu" aria-label={t("mobileMenu")} data-mobile-menu
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 bottom-0 top-16 z-[39] overflow-y-auto overscroll-contain border-t border-line bg-bg px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 lg:hidden">
            <button type="button" onClick={() => { setOpen(false); setCommandOpen(true); }}
              className="mb-4 flex min-h-12 w-full items-center justify-between rounded-xl border border-line px-4 py-3 text-sm text-muted hover:border-accent hover:text-accent">
              <span className="flex items-center gap-2"><Search size={15} /> {t("cmdOpenShort")}</span>
            </button>
            <ul className="grid gap-1">
              {links.map(({ href, key }, i) => (
                <li key={href}>
                  <a href={hrefFor(href)} onClick={() => setOpen(false)} data-cursor="link"
                    className={`group flex min-h-14 items-center justify-between border-b border-line py-3 text-lg ${activeFor(href) ? "text-accent" : "text-muted"} hover:text-fg`}>
                    <TextRoll text={t(key)} />
                    <span className="text-[11px] tracking-widest text-accent">{String(i + 1).padStart(2, "0")}</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
