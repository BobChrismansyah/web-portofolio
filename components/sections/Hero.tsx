"use client";
import Image from "next/image";
import { motion, useSpring, useTransform } from "motion/react";
import { ArrowDown, Clapperboard, MapPin } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import { pointerX, pointerY } from "@/lib/pointer";
import { heroPhoto, webp } from "@/lib/media";
import { InteractiveGrid } from "@/components/motion/InteractiveGrid";
import { HeroShader } from "@/components/motion/HeroShader";
import { MagneticLetterText, ScrambleText } from "@/components/motion/TextEffects";
import { ParallaxLayer } from "@/components/motion/ParallaxLayer";
import { Magnetic } from "@/components/motion/Magnetic";
import { DraggableBadge } from "@/components/motion/DraggableBadge";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function Hero() {
  const reduce = useReducedMotion();
  const { profile, t } = useSite();
  const rotateX = useSpring(useTransform(pointerY, [0, 1], [5, -5]), { stiffness: 120, damping: 20 });
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-5, 5]), { stiffness: 120, damping: 20 });
  const tx = useSpring(useTransform(pointerX, [0, 1], [-18, 18]), { stiffness: 120, damping: 20 });
  const ty = useSpring(useTransform(pointerY, [0, 1], [-14, 14]), { stiffness: 120, damping: 20 });
  const floatX = useTransform(tx, (v) => v * -1.8);
  const floatY = useTransform(ty, (v) => v * -1.8);
  const src = webp(heroPhoto);
  const badges = profile.skills.flatMap((s) => s.items).slice(0, 5);

  return (
    <section id="hero" className="relative isolate flex min-h-svh items-center overflow-clip px-6 pb-20 pt-28">
      <HeroShader />
      <InteractiveGrid />
      <div aria-hidden className="grid-dots absolute inset-0 opacity-20" />
      <div aria-hidden className="pointer-events-none absolute -right-40 top-1/4 h-[36rem] w-[36rem] rounded-full bg-accent/10 blur-[120px]" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <MapPin size={12} className="text-accent" /> {profile.contact.location}
          </p>
          <p className="mt-8 text-sm uppercase tracking-[0.32em] text-accent">{t("heroGreeting")}</p>
          {/* shortcut: title capped at 7rem so the 13-character name fits one column; lift only if the grid widens. */}
          <h1 className="mt-4 font-display text-[clamp(2.75rem,7vw,7rem)] font-bold leading-[0.9] tracking-[-0.04em] text-glow">
            <MagneticLetterText text={profile.name} />
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-snug text-accent md:text-xl">{profile.role}</p>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted md:text-base">{profile.summary}</p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Magnetic><a href="/cv.pdf" download data-cursor="link"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-bold text-on-accent transition-opacity hover:opacity-90">
              {t("heroCv")} <ArrowDown size={15} />
            </a></Magnetic>
            <Magnetic><a href="#contact" data-cursor="link"
              className="inline-flex h-12 items-center rounded-full border border-line px-6 text-sm font-semibold text-fg transition-colors hover:border-accent hover:text-accent">
              {t("heroTalk")}
            </a></Magnetic>
            <Magnetic><a href="/multimedia" data-cursor="link"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-sm font-semibold text-fg transition-colors hover:border-accent hover:text-accent">
              {t("heroMultimedia")} <Clapperboard size={15} />
            </a></Magnetic>
          </div>

          <div className="mt-11">
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted"><ScrambleText text={t("heroStack")} /></p>
            <div className="mt-3 flex flex-wrap gap-2">
              {badges.map((b) => (
                <DraggableBadge key={b} className="rounded-full border border-line bg-surface/70 px-4 py-2 text-xs text-muted">
                  <span className="whitespace-nowrap">{b}</span>
                </DraggableBadge>
              ))}
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <motion.div aria-hidden
            style={reduce ? undefined : { x: floatX, y: floatY }}
            className="absolute -inset-4 rounded-[2.2rem] border border-accent/25" />
          <motion.div aria-hidden
            style={reduce ? undefined : { x: floatX, y: floatY }}
            className="absolute -right-6 -top-6 h-16 w-16 rounded-full border border-accent/40" />
          <motion.div
            style={reduce ? undefined : { rotateX, rotateY, x: tx, y: ty, transformPerspective: 1000 }}
            className="relative">
            <ParallaxLayer from="6%" to="-6%">
              <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface shadow-2xl">
                <Image src={src} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} priority
                  placeholder="blur" blurDataURL={heroPhoto.blurDataURL} sizes="(max-width:1024px) 90vw, 42vw"
                  className="aspect-[4/5] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-linear-to-t from-black/80 to-transparent px-6 pb-5 pt-16">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/80">{profile.education[0].school}</p>
                  <p className="text-xs text-accent">{profile.education[0].end.slice(0, 4)}</p>
                </div>
              </div>
            </ParallaxLayer>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted">
        <span>{t("heroScroll")}</span>
        <motion.span aria-hidden animate={reduce ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
          <ArrowDown size={14} />
        </motion.span>
      </div>
    </section>
  );
}
