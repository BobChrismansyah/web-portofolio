"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useLenis } from "lenis/react";
import { useSite } from "@/components/providers/SiteProvider";
import { photo, webp } from "@/lib/media";
import { useReducedMotion, useCompactViewport } from "@/lib/useReducedMotion";
import { ScrambleText } from "@/components/motion/TextEffects";

const opacityRanges = [
  [0, 0.235, 0.25], [0.235, 0.25, 0.485, 0.5], [0.485, 0.5, 0.735, 0.75], [0.735, 0.75, 1, 1],
];
const opacityValues = [[1, 1, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 1, 1, 1]];
const scaleRanges = [[0, 0.25], [0.25, 0.5], [0.5, 0.75], [0.75, 1]];

export function StorySection() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const compact = useCompactViewport();
  const lenis = useLenis();
  const { profile, t } = useSite();
  const chapterData = [
    { id: "web", year: "2021", title: profile.experience[0].role, text: profile.experience[0].bullets.join(" "), image: photo("work-ppgt-website") },
    { id: "lab", year: "2024", title: profile.experience[1].role, text: profile.experience[1].bullets.join(" "), image: photo("story-virtual-lab") },
    { id: "org", year: "2022", title: profile.experience[2].role, text: profile.experience[2].bullets.join(" "), image: photo("story-vice-secretary") },
    { id: "ml", year: "2023", title: "Bangkit Academy — Machine Learning", text: profile.education[1].notes, image: photo("story-bangkit") },
  ];
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const op0 = useTransform(scrollYProgress, opacityRanges[0], opacityValues[0]);
  const op1 = useTransform(scrollYProgress, opacityRanges[1], opacityValues[1]);
  const op2 = useTransform(scrollYProgress, opacityRanges[2], opacityValues[2]);
  const op3 = useTransform(scrollYProgress, opacityRanges[3], opacityValues[3]);
  const s0 = useTransform(scrollYProgress, scaleRanges[0], [1, 0.95]);
  const s1 = useTransform(scrollYProgress, scaleRanges[1], [1, 0.95]);
  const s2 = useTransform(scrollYProgress, scaleRanges[2], [1, 0.95]);
  const s3 = useTransform(scrollYProgress, scaleRanges[3], [1, 0.95]);
  const opacities = [op0, op1, op2, op3];
  const scales = [s0, s1, s2, s3];
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(3, Math.max(0, Math.floor(v * 4)))));

  const goTo = (i: number) => {
    const top = (ref.current?.offsetTop ?? 0) + i * window.innerHeight;
    if (lenis) lenis.scrollTo(top, { duration: 1.2 });
    else window.scrollTo({ top, behavior: "smooth" });
  };

  const visual = (p: NonNullable<(typeof chapterData)[number]["image"]>) => (
    <Image src={webp(p, 1280)} alt={p.alt} width={1280} height={Math.round(1280 / p.aspect)}
      placeholder="blur" blurDataURL={p.blurDataURL} sizes="(max-width:768px) 90vw, 45vw"
      className="h-full w-full object-cover" />
  );

  if (reduce || compact) return (
    <section id="story" ref={ref} className="mx-auto max-w-6xl space-y-24 px-6 py-24 md:py-32">
      <div>
        <p className="text-xs tracking-[0.3em] text-accent">02</p>
        <h2 className="mt-3 font-display text-4xl font-bold md:text-6xl"><ScrambleText text={t("storyTitle")} /></h2>
      </div>
      {chapterData.map((c, i) => (
        <article key={c.id} className="grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm tracking-widest text-accent">{c.year} · {t("storyChapter")} {String(i + 1).padStart(2, "0")}</p>
            <h3 className="mt-3 font-display text-3xl font-semibold">{c.title}</h3>
            <p className="mt-4 text-muted">{c.text}</p>
          </div>
          {c.image && <div className="aspect-[4/3] overflow-hidden rounded-xl border border-line">{visual(c.image)}</div>}
        </article>
      ))}
    </section>
  );

  return (
    <section id="story" ref={ref} className="relative h-[400vh]" aria-label={t("storyAria")}>
      <div className="sticky top-0 flex h-svh w-full items-center overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-6">
          <div className="mb-10 flex items-center justify-between">
            <h2 className="flex items-center gap-3 text-xs tracking-[0.3em] text-muted">
              <span className="text-accent">02</span>
              <span className="h-px w-10 bg-line" />
              <ScrambleText text={t("storyTitle")} />
            </h2>
            <p className="font-display text-sm text-muted">{String(active + 1).padStart(2, "0")} / 04</p>
          </div>

          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div className="relative h-[46vh]">
              {chapterData.map((c, i) => (
                <motion.div key={c.id} style={{ opacity: opacities[i], scale: scales[i] }}
                  className="absolute inset-0 flex flex-col justify-center">
                  <p className="text-sm tracking-widest text-accent">{c.year} · {t("storyChapter")} {String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-4 font-display text-4xl font-semibold leading-tight md:text-5xl">{c.title}</h3>
                  <p className="mt-5 max-w-prose text-sm leading-relaxed text-muted md:text-base">{c.text}</p>
                </motion.div>
              ))}
            </div>
            <div className="relative h-[52vh] overflow-hidden rounded-2xl border border-line">
              {chapterData.map((c, i) => c.image && (
                <motion.div key={c.id} style={{ opacity: opacities[i] }} className="absolute inset-0">{visual(c.image)}</motion.div>
              ))}
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
            </div>
          </div>
        </div>

        <nav aria-label={t("storyChapterAria")} className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col items-center gap-1">
          <div className="relative h-24 w-px bg-line">
            <motion.div aria-hidden style={{ scaleY: scrollYProgress }} className="absolute inset-0 origin-top bg-accent" />
          </div>
          {chapterData.map((c, i) => (
            <button key={c.id} type="button" onClick={() => goTo(i)} aria-label={`${t("storyChapterAria")} ${i + 1}: ${c.title}`} aria-current={i === active ? "step" : undefined}
              className="group grid h-8 w-8 place-items-center">
              <span className={`h-2.5 w-2.5 rounded-full border border-fg/40 transition-transform group-hover:scale-125 group-focus-visible:scale-125 ${i === active ? "bg-accent" : "bg-transparent"}`} />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
