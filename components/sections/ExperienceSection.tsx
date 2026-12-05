"use client";
import { ArrowUpRight } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import { photo, webp } from "@/lib/media";
import { formatRange } from "@/lib/format";
import { FloatingImageHover, ScrambleText } from "@/components/motion/TextEffects";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

const previews = ["multimedia", "setup-at-multimedia", "volunteer"].map((id) => photo(id));

export function ExperienceSection() {
  const { profile, locale, t } = useSite();
  return (
    <section id="experience" className="mx-auto max-w-7xl px-6 py-24 md:py-32">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.3em] text-accent">01</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-6xl"><ScrambleText text={t("experienceTitle")} /></h2>
          </div>
          <p className="max-w-sm text-sm text-muted">{t("experienceDesc")}</p>
        </div>
      </Reveal>

      <div className="mt-14 border-t border-line">
        {profile.experience.map((e, i) => {
          const p = previews[i];
          return (
            <Reveal key={`${e.company}-${e.role}`} delay={i * 0.05}>
              <FloatingImageHover src={p ? webp(p, 640) : undefined} label={t("experienceView")}>
                <article className="group grid gap-5 border-b border-line py-9 md:grid-cols-[10rem_1fr] md:gap-10">
                  <div className="text-sm text-muted">
                    <p className="text-accent">{formatRange(e.start, e.end, locale)}</p>
                    <p className="mt-1 text-xs">{e.location}</p>
                  </div>
                  <div>
                    <h3 data-cursor={p ? "view" : undefined} className="font-display text-2xl font-semibold transition-transform duration-300 md:text-3xl md:group-hover:translate-x-1">
                      {e.role}
                    </h3>
                    <p className="mt-1 text-sm text-accent">{e.company}</p>
                    <ul className="mt-4 max-w-3xl space-y-2 text-sm leading-relaxed text-muted">
                      {e.bullets.map((b, j) => <li key={j} className="flex gap-3"><span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent/70" />{b}</li>)}
                    </ul>
                  </div>
                </article>
              </FloatingImageHover>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mt-20">
        <h3 className="text-xs tracking-[0.3em] text-accent"><ScrambleText text={t("experienceSkills")} /></h3>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{t("networkingNote")}</p>
        <RevealGroup className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.skills.map((s) => (
            <RevealItem key={s.group} className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-sm font-semibold">{s.group}</p>
              <ul className="mt-3 space-y-1.5 text-sm text-muted">
                {s.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </RevealItem>
          ))}
        </RevealGroup>
      </Reveal>

      <div className="mt-20 grid gap-12 lg:grid-cols-2">
        <Reveal>
          <h3 className="text-xs tracking-[0.3em] text-accent">{t("experienceEducation")}</h3>
          <ul className="mt-6 space-y-4">
            {profile.education.map((e) => (
              <li key={e.school} className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-xs text-muted">{formatRange(e.start, e.end, locale)}</p>
                <p className="mt-2 font-display text-lg font-semibold">{e.school}</p>
                <p className="mt-1 text-sm text-muted">{e.degree}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{e.notes}</p>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <h3 className="text-xs tracking-[0.3em] text-accent">{t("experienceCertifications")}</h3>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {profile.certifications.map((c) => (
              <li key={c.name} className="rounded-xl border border-line bg-surface p-4">
                <p className="text-sm font-medium">{c.name}</p>
                <p className="mt-1 text-xs text-muted">{c.date}</p>
              </li>
            ))}
          </ul>
          <a href="/cv.pdf" download data-cursor="link" className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm text-accent underline-draw">
            {t("experienceDownloadCv")} <ArrowUpRight size={14} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
