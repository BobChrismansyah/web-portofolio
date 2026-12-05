"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, Download, Mail, MapPin } from "lucide-react";
import { useLenis } from "lenis/react";
import { useSite } from "@/components/providers/SiteProvider";
import { Magnetic } from "@/components/motion/Magnetic";
import { TiltCard } from "@/components/motion/TiltCard";
import { Reveal } from "@/components/motion/Reveal";

const subscribeClock = (callback: () => void) => {
  const timer = window.setInterval(callback, 1000);
  return () => window.clearInterval(timer);
};
const clockSnapshot = () => Math.floor(Date.now() / 1000);

function LocalClock({ locale }: { locale: "id" | "en" }) {
  const seconds = useSyncExternalStore(subscribeClock, clockSnapshot, () => 0);
  if (!seconds) return <span>--:--:--</span>;
  return (
    <span suppressHydrationWarning>
      {new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
        timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
      }).format(new Date(seconds * 1000))}
    </span>
  );
}

export function Footer() {
  const lenis = useLenis();
  const { profile, locale, t } = useSite();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.contact.email);
      setCopied(true);
    } catch {
      window.location.assign(`mailto:${profile.contact.email}`);
    }
  };

  return (
    <footer id="contact" className="relative overflow-hidden border-t border-line">
      <div aria-hidden className="grid-dots pointer-events-none absolute inset-0 opacity-15" />
      <div aria-hidden className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-accent/10 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-6 pb-10 pt-24 md:pt-32">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs tracking-[0.3em] text-accent">06 · {t("contactLabel")}</p>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1.5 text-xs text-muted">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              {t("contactAvailable")}
            </span>
          </div>
          <h2 className="mt-6 font-display text-[clamp(3rem,11vw,8.5rem)] font-bold leading-[0.85] tracking-[-0.05em]">
            <span className="block">{t("contactTitleLead")}</span>{" "}
            <span className="block text-accent">{t("contactTitleAccent")}</span>
          </h2>
          <p className="mt-7 max-w-xl text-sm leading-relaxed text-muted md:text-base">{t("contactBlurb")}</p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <a href={`mailto:${profile.contact.email}`} data-cursor="link"
              className="group flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-y border-line py-5">
              <span className="text-[11px] uppercase tracking-[0.25em] text-muted">{t("contactEmailLabel")}</span>
              <span className="order-3 w-full break-all font-display text-lg font-semibold underline-draw transition-colors group-hover:text-accent sm:text-xl md:order-2 md:w-auto md:text-2xl">
                {profile.contact.email}
              </span>
              <ArrowUpRight size={18} className="order-2 shrink-0 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:order-3" />
            </a>

            <div className="mt-6 flex flex-wrap gap-3">
              <Magnetic>
                <a href={`mailto:${profile.contact.email}`} data-cursor="link"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-bold text-on-accent transition-opacity hover:opacity-90">
                  <Mail size={16} /> {t("contactSend")}
                </a>
              </Magnetic>
              <Magnetic>
                <button type="button" onClick={copyEmail}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold text-fg transition-colors hover:border-accent hover:text-accent">
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? t("contactCopied") : t("contactCopy")}
                </button>
              </Magnetic>
              <Magnetic>
                <a href="/cv.pdf" download data-cursor="link"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold text-fg transition-colors hover:border-accent hover:text-accent">
                  <Download size={15} /> {t("contactCv")}
                </a>
              </Magnetic>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11px] uppercase tracking-[0.25em] text-muted">{t("contactSocials")}</span>
              {profile.socials.map((social) => (
                <Magnetic key={social.url}>
                  <a href={social.url} target="_blank" rel="noreferrer" data-cursor="link"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs text-muted transition-colors hover:border-accent hover:text-accent">
                    {social.label} <ArrowUpRight size={12} />
                  </a>
                </Magnetic>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <TiltCard className="h-full rounded-3xl border border-line bg-surface p-6 md:p-8">
              <div className="flex items-center justify-between gap-4">
                <p className="text-[11px] uppercase tracking-[0.25em] text-muted">{t("contactSignal")}</p>
                <span className="h-2 w-2 rounded-full bg-accent" />
              </div>
              <dl className="mt-6 space-y-3 font-mono text-xs md:text-sm">
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
                  <dt className="shrink-0 text-muted">$ {t("contactLocation")}</dt>
                  <dd className="text-right text-fg">{profile.contact.location}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
                  <dt className="shrink-0 text-muted">$ {t("contactTimezone")}</dt>
                  <dd className="text-right text-fg">WITA · UTC+8</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
                  <dt className="shrink-0 text-muted">$ {t("contactLocalTime")}</dt>
                  <dd className="text-right text-fg"><LocalClock locale={locale} /></dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="shrink-0 text-muted">$ {t("contactReply")}</dt>
                  <dd className="text-right text-fg">{t("contactReplyValue")}</dd>
                </div>
              </dl>
              <p className="mt-6 flex items-center gap-2 border-t border-line pt-5 text-xs text-muted">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                {t("contactOpenHint")}
              </p>
            </TiltCard>
          </Reveal>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-8 text-xs text-muted">
          <p className="font-display text-sm font-bold text-fg">{profile.name}</p>
          <p className="flex items-center gap-1.5"><MapPin size={13} className="text-accent" /> {profile.contact.location}</p>
          <p>© {new Date().getFullYear()} · {t("contactRights")}</p>
          <button type="button" onClick={toTop} data-cursor="link"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-4 py-2 transition-colors hover:border-accent hover:text-accent">
            <ArrowUp size={13} /> {t("contactScrollTop")}
          </button>
        </div>
      </div>
    </footer>
  );
}
