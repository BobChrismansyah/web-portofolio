"use client";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import type { Project } from "@/lib/i18n";
import { photo, webp } from "@/lib/media";
import { TiltCard } from "@/components/motion/TiltCard";
import { ScrambleText } from "@/components/motion/TextEffects";
import { Reveal } from "@/components/motion/Reveal";
import { useCompactViewport, useReducedMotion } from "@/lib/useReducedMotion";

function ProjectCard({ project, index, total }: { project: Project; index: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const compact = useCompactViewport();
  const { t } = useSite();
  const cover = photo(project.cover) ?? photo("multimedia")!;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 12vh", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.65, 1], [1, 1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0.7, 1], [1, 0.6]);
  const staticCard = reduce || compact;

  return (
    <motion.div ref={ref} style={{ top: `calc(12vh + ${index * 24}px)`, scale: staticCard ? 1 : scale, opacity: staticCard ? 1 : opacity }}
      className={staticCard ? "" : "md:sticky"}>
      <TiltCard className="overflow-hidden rounded-3xl border border-line bg-surface">
        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[1.05fr_1fr] md:items-center md:p-10">
          <div>
            <div className="flex items-center justify-between gap-4 text-[11px] tracking-[0.25em] text-muted">
              <span className="text-accent">{project.year}</span>
              <span>{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
            </div>
            <h3 className="mt-5 font-display text-3xl font-bold leading-tight md:text-4xl">
              <Link href={`/projects/${project.slug}`} data-cursor="link" className="underline-draw">{project.title}</Link>
            </h3>
            <p className="mt-5 text-sm leading-relaxed text-muted md:text-base">{project.summary}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {project.tech.map((t) => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t}</li>)}
            </ul>
            <Link href={`/projects/${project.slug}`} data-cursor="link"
              className="mt-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent underline-draw">
              {t("projectsCaseStudy")} <ArrowUpRight size={16} />
            </Link>
          </div>
          <Link href={`/projects/${project.slug}`} data-cursor="view" data-cursor-text={t("projectsView")}
            className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-line md:aspect-[5/4]">
            <Image src={webp(cover, 1280)} alt={cover.alt} width={1280} height={Math.round(1280 / cover.aspect)}
              placeholder="blur" blurDataURL={cover.blurDataURL} sizes="(max-width:768px) 90vw, 45vw"
              className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-105" />
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 to-transparent opacity-60" />
          </Link>
        </div>
      </TiltCard>
    </motion.div>
  );
}

export function ProjectsSection() {
  const { profile, t } = useSite();
  return (
    <section id="projects" className="mx-auto max-w-7xl px-6 pb-32 pt-24 md:pt-32">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.3em] text-accent">04</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-6xl"><ScrambleText text={t("projectsTitle")} /></h2>
          </div>
          <p className="max-w-sm text-sm text-muted">{t("projectsDesc")}</p>
        </div>
      </Reveal>
      <div className="mt-16 space-y-[16vh]">
        {profile.projects.map((p, i) => <ProjectCard key={p.slug} project={p} index={i} total={profile.projects.length} />)}
      </div>
    </section>
  );
}
