"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Maximize2, Play } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import { photoList, videoList, webp, type Video } from "@/lib/media";
import { Lightbox } from "@/components/ui/Lightbox";
import { ScrambleText } from "@/components/motion/TextEffects";
import { Reveal } from "@/components/motion/Reveal";
import { useFinePointer, useReducedMotion } from "@/lib/useReducedMotion";

function VideoTile({ video, reduce }: { video: Video; reduce: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const fine = useFinePointer();
  const { t } = useSite();
  const play = () => { if (!reduce) ref.current?.play().catch(() => {}); };
  const pause = () => { ref.current?.pause(); if (ref.current) ref.current.currentTime = 0; };
  return (
    <figure className="gallery-item mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative" onMouseEnter={play} onMouseLeave={pause} onFocus={play} onBlur={pause}>
        <video ref={ref} controls muted loop playsInline preload="none" width={video.width} height={video.height} poster={video.poster}
          aria-label={video.caption} data-cursor="view" data-cursor-text={t("galleryPlay")}
          className="w-full bg-black">
          <source src={video.webm} type="video/webm" />
          <source src={video.mp4} type="video/mp4" />
        </video>
        {!reduce && fine && (
          <span aria-hidden className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-[11px] uppercase tracking-widest text-white backdrop-blur">
            <Play size={11} /> {t("galleryHoverPlay")}
          </span>
        )}
      </div>
      <figcaption className="flex items-center justify-between gap-3 px-4 py-3 text-xs text-muted">
        <span>{video.caption}</span>
        <span>{video.duration.toFixed(0)}s</span>
      </figcaption>
    </figure>
  );
}

export function GallerySection() {
  const [open, setOpen] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const reduce = useReducedMotion();
  const { t } = useSite();
  const groups = ["all", "community", "portrait", "multimedia", "workspace"];
  const groupLabels: Record<string, string> = {
    all: t("galleryAll"), community: t("galleryCommunity"), portrait: t("galleryPortrait"),
    multimedia: t("galleryMultimedia"), workspace: t("galleryWorkspace"),
  };
  const photos = filter === "all" ? photoList : photoList.filter((p) => p.group === filter);
  const visible = filter === "all" && !showAll ? photos.slice(0, 9) : photos;
  const count = (group: string) => group === "all" ? photoList.length + videoList.length : photoList.filter((p) => p.group === group).length;
  const navigate = (delta: number) => setOpen((i) => i === null ? null : (i + delta + photos.length) % photos.length);

  return (
    <section id="gallery" className="mx-auto max-w-7xl px-6 py-24 md:py-32">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.3em] text-accent">05</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-6xl"><ScrambleText text={t("galleryTitle")} /></h2>
          </div>
          <p className="max-w-sm text-sm text-muted">{t("galleryDesc")}</p>
        </div>
      </Reveal>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label={t("galleryFilterAria")}>
        {groups.map((group) => (
          <button key={group} type="button" onClick={() => setFilter(group)} aria-pressed={filter === group}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-xs transition-colors ${filter === group ? "border-accent bg-accent text-on-accent" : "border-line text-muted hover:border-accent hover:text-accent"}`}>
            {groupLabels[group]}
            <span className={filter === group ? "text-on-accent/70" : "text-muted/70"}>{String(count(group)).padStart(2, "0")}</span>
          </button>
        ))}
      </div>

      <motion.div key={filter} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }} className="gallery-grid mt-10 columns-2 gap-3 sm:gap-4 lg:columns-3">
        {visible.map((p, i) => (
          <button key={p.id} type="button" onClick={() => setOpen(i)}
            aria-label={`${t("galleryViewPhoto")}: ${p.alt}`} data-cursor="view" data-cursor-text={t("projectsView")}
            className="gallery-item group mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-line bg-surface text-left">
            <span className="relative block overflow-hidden">
              <Image src={webp(p, 640)} alt={p.alt} width={640} height={Math.round(640 / p.aspect)}
                placeholder="blur" blurDataURL={p.blurDataURL} sizes="(max-width:640px) 90vw, (max-width:1024px) 45vw, 30vw"
                className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4 text-[11px] uppercase tracking-[0.2em] text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span>{groupLabels[p.group] ?? p.group}</span>
                <Maximize2 size={14} />
              </span>
            </span>
          </button>
        ))}
        {filter === "all" && showAll && videoList.map((v) => <VideoTile key={v.id} video={v} reduce={reduce} />)}
      </motion.div>

      {filter === "all" && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}
            className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm text-muted transition-colors hover:border-accent hover:text-accent">
            {showAll ? t("galleryShowLess") : `${t("galleryShowAll")} (${photos.length + videoList.length})`}
          </button>
        </div>
      )}

      {open !== null && <Lightbox items={photos} index={open} onClose={() => setOpen(null)} onNavigate={navigate} />}
    </section>
  );
}
