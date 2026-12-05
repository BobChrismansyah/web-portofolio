"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import { photo, caseStudyPhoto, webp } from "@/lib/media";
import { Reveal } from "@/components/motion/Reveal";

export function CaseStudy({ slug }: { slug: string }) {
  const { profile, t } = useSite();
  const index = profile.projects.findIndex((p) => p.slug === slug);
  if (index < 0) return null;
  const project = profile.projects[index];
  const next = profile.projects[(index + 1) % profile.projects.length];
  const cover = photo(project.cover);
  const nextCover = photo(next.cover);
  const gallery = project.gallery.flatMap((id) => {
    const shot = caseStudyPhoto(id);
    return shot ? [shot] : [];
  });

  return (
    <article className="mx-auto max-w-4xl px-6 pb-32 pt-28">
      <Link href="/#projects" data-cursor="link" className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent">
        <ArrowLeft size={15} /> {t("caseBack")}
      </Link>

      <header className="mt-10">
        <p className="text-xs tracking-[0.3em] text-accent">{project.period}</p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-[1.02] tracking-tight md:text-6xl">{project.title}</h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted md:text-lg">{project.summary}</p>
      </header>

      {cover && (
        <Reveal className="mt-12">
          <div className="overflow-hidden rounded-3xl border border-line">
            <Image src={webp(cover, 1280)} alt={cover.alt} width={1280} height={Math.round(1280 / cover.aspect)}
              priority placeholder="blur" blurDataURL={cover.blurDataURL} sizes="(max-width:1024px) 100vw, 900px"
              className="h-auto w-full object-cover" />
          </div>
        </Reveal>
      )}

      <Reveal className="mt-12 grid gap-8 border-y border-line py-8 sm:grid-cols-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted">{t("caseOrg")}</p>
          <p className="mt-2 text-sm">{project.company}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted">{t("casePeriod")}</p>
          <p className="mt-2 text-sm">{project.period}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted">{t("caseYear")}</p>
          <p className="mt-2 text-sm">{project.year}</p>
        </div>
      </Reveal>

      <Reveal className="mt-12">
        <h2 className="text-xs uppercase tracking-[0.3em] text-accent">{t("caseWork")}</h2>
        <ul className="mt-6 space-y-4">
          {project.highlights.map((highlight) => (
            <li key={highlight} className="flex gap-4 text-base leading-relaxed text-muted">
              <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              {highlight}
            </li>
          ))}
        </ul>
        <ul className="mt-10 flex flex-wrap gap-2">
          {project.tech.map((tech) => <li key={tech} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{tech}</li>)}
        </ul>
      </Reveal>

      {gallery.length > 0 && (
        <Reveal className="mt-16">
          <h2 className="text-xs uppercase tracking-[0.3em] text-accent">{t("caseGallery")}</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {gallery.map((shot) => (
              <figure key={shot.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
                <Image src={webp(shot, 1280)} alt={shot.alt} width={1280} height={Math.round(1280 / shot.aspect)}
                  placeholder="blur" blurDataURL={shot.blurDataURL} sizes="(max-width:640px) 100vw, 440px"
                  className="h-auto w-full" />
                <figcaption className="px-4 py-3 text-xs leading-relaxed text-muted">{shot.alt}</figcaption>
              </figure>
            ))}
          </div>
        </Reveal>
      )}

      <Reveal className="mt-16 rounded-3xl border border-line bg-surface p-8 md:p-10">
        <p className="text-xs uppercase tracking-[0.3em] text-accent">{t("caseInterest")}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-md font-display text-2xl font-semibold">{t("caseInterestBody")}</p>
          <a href={`mailto:${profile.contact.email}`} data-cursor="link"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-bold text-on-accent transition-opacity hover:opacity-90">
            {t("caseContact")} <ArrowUpRight size={16} />
          </a>
        </div>
      </Reveal>

      <Link href={`/projects/${next.slug}`} data-cursor="view" data-cursor-text={t("caseView")}
        className="group mt-16 flex items-center justify-between gap-6 rounded-3xl border border-line p-6 hover:border-accent/50">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted">{t("caseNext")}</p>
          <p className="mt-2 font-display text-2xl font-semibold group-hover:text-accent">{next.title}</p>
        </div>
        {nextCover && (
          <div className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-line sm:block">
            <Image src={webp(nextCover, 640)} alt={nextCover.alt} width={640} height={Math.round(640 / nextCover.aspect)}
              sizes="112px" className="h-full w-full object-cover" />
          </div>
        )}
      </Link>
    </article>
  );
}
