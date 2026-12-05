"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown, ArrowUpRight, Clapperboard, ImageIcon, Mail, Maximize2,
  Mic2, MonitorPlay, Palette, Scissors, Users,
} from "lucide-react";
import { useSite } from "@/components/providers/SiteProvider";
import { multimediaPhotos, multimediaVideos, photo, videoList, webp, type MultimediaPhoto } from "@/lib/media";
import { Lightbox } from "@/components/ui/Lightbox";
import { ScrambleText } from "@/components/motion/TextEffects";
import { Reveal } from "@/components/motion/Reveal";

type DocVideo = {
  id: string;
  mp4: string;
  poster: string;
  duration: number;
  width: number;
  height: number;
  caption: string;
};

const copy = {
  id: {
    eyebrow: "Multimedia & Produksi Acara",
    title: "Multimedia",
    intro: "Saya bekerja di balik layar untuk membuat acara dan cerita tetap berjalan: mengoperasikan vMix, menangani audio, menjadi bagian dari tim event, lalu mengolah dokumentasinya menjadi video dan desain yang siap tayang.",
    tags: ["vMix", "Sound engineer", "Event crew", "Video editor"],
    ctaDocs: "Lihat dokumentasi",
    ctaProfile: "Kembali ke profil",
    heroTag: "Live production · Makassar",
    heroBadge: "15+ acara",
    rolesIndex: "01",
    rolesTitle: "Di balik layar",
    rolesDesc: "Tiga peran yang paling sering saya pegang saat produksi berlangsung.",
    roles: [
      {
        title: "vMix & Live Switching",
        text: "Mengoperasikan vMix untuk perpindahan kamera, grafis, dan live streaming saat acara berjalan.",
        points: ["Multi-camera switching", "Lower third & overlay", "Live streaming"],
      },
      {
        title: "Sound Engineer",
        text: "Menjaga jalur audio tetap jernih dan stabil dari mixer sampai speaker, di balik layar.",
        points: ["Mixer & mikrofon", "Monitoring audio", "Live event audio"],
      },
      {
        title: "Event & Volunteer",
        text: "Terbiasa dengan ritme kerja tim acara, dari persiapan sampai selesai — termasuk menjadi volunteer di event konser.",
        points: ["Konser & acara komunitas", "Setup sampai teardown", "Koordinasi tim lapangan"],
      },
    ],
    editingIndex: "02",
    editingTitle: "Editing video & foto",
    editingDesc: "Saya juga mengedit video dan foto untuk dokumentasi, sosial media, dan kebutuhan desain acara. Fokusnya sederhana: rapi, enak dilihat, dan sesuai pesan yang mau disampaikan.",
    editingTags: ["Cut & pacing", "Color & audio", "Retouch", "Poster & feed"],
    tools: [
      { name: "Premiere Pro", kind: "Video editing", text: "Penyuntingan utama: cut, pacing, color, audio, dan export." },
      { name: "CapCut", kind: "Video editing", text: "Editing cepat untuk konten vertikal dan sosial media." },
      { name: "Photoshop", kind: "Photo editing", text: "Retouching, compositing, dan penyiapan aset visual." },
      { name: "Canva", kind: "Design", text: "Poster, feed, dan materi promosi acara." },
    ],
    galleryIndex: "03",
    galleryTitle: "Dokumentasi",
    galleryDesc: "Sebagian hasil kerja dan dokumentasi acara. Video sudah dikompres agar ringan dan baru dimuat saat Anda menekan play.",
    videoTitle: "Video",
    photoTitle: "Poster & desain",
    videoNote: "Video dimuat saat diputar.",
    videoFallback: "Browser Anda tidak mendukung video.",
    viewPhoto: "Lihat gambar",
    closingTitle: "Punya acara yang butuh tim di balik layar?",
    closingText: "Saya terbuka untuk produksi live, audio, dokumentasi, dan editing konten.",
    closingCta: "Hubungi saya",
    backHome: "Kembali ke beranda",
  },
  en: {
    eyebrow: "Multimedia & Event Production",
    title: "Multimedia",
    intro: "I work behind the scenes to keep events and stories running: operating vMix, handling audio, joining event crews, then turning the documentation into videos and designs ready to publish.",
    tags: ["vMix", "Sound engineer", "Event crew", "Video editor"],
    ctaDocs: "View documentation",
    ctaProfile: "Back to profile",
    heroTag: "Live production · Makassar",
    heroBadge: "15+ events",
    rolesIndex: "01",
    rolesTitle: "Behind the scenes",
    rolesDesc: "The three roles I usually take while a production is running.",
    roles: [
      {
        title: "vMix & Live Switching",
        text: "Operating vMix for camera switching, graphics, and live streaming while the event is running.",
        points: ["Multi-camera switching", "Lower third & overlay", "Live streaming"],
      },
      {
        title: "Sound Engineer",
        text: "Keeping the audio path clean and stable from mixer to speakers, behind the scenes.",
        points: ["Mixer & microphones", "Audio monitoring", "Live event audio"],
      },
      {
        title: "Event & Volunteer",
        text: "Used to the rhythm of event crews, from setup to wrap-up — including volunteering at concert events.",
        points: ["Concerts & community events", "Setup to teardown", "On-site crew coordination"],
      },
    ],
    editingIndex: "02",
    editingTitle: "Video & photo editing",
    editingDesc: "I also edit videos and photos for documentation, social media, and event design. The goal is simple: clean, pleasant to look at, and on message.",
    editingTags: ["Cut & pacing", "Color & audio", "Retouch", "Poster & feed"],
    tools: [
      { name: "Premiere Pro", kind: "Video editing", text: "Main editing work: cut, pacing, color, audio, and export." },
      { name: "CapCut", kind: "Video editing", text: "Fast editing for vertical content and social media." },
      { name: "Photoshop", kind: "Photo editing", text: "Retouching, compositing, and preparing visual assets." },
      { name: "Canva", kind: "Design", text: "Posters, feeds, and event promotional materials." },
    ],
    galleryIndex: "03",
    galleryTitle: "Documentation",
    galleryDesc: "A selection of work and event documentation. Videos are compressed to stay light and only load when you press play.",
    videoTitle: "Video",
    photoTitle: "Posters & design",
    videoNote: "Video loads when played.",
    videoFallback: "Your browser does not support video.",
    viewPhoto: "View image",
    closingTitle: "Need a crew behind the scenes for your next event?",
    closingText: "I am open to live production, audio, documentation, and content editing work.",
    closingCta: "Contact me",
    backHome: "Back to home",
  },
} as const;

const roleIcons = [MonitorPlay, Mic2, Users] as const;
const toolIcons = [Clapperboard, Scissors, ImageIcon, Palette] as const;

const photoSrc = (p: MultimediaPhoto, width = 640) =>
  p.variants.find((v) => v.width === width)?.webp ?? p.variants.at(-1)!.webp;

const durationLabel = (seconds: number) => {
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

function VideoCard({ video, fallback }: { video: DocVideo; fallback: string }) {
  return (
    <figure className="mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-surface">
      <video controls preload="none" poster={video.poster} width={video.width} height={video.height}
        playsInline aria-label={video.caption} className="h-auto w-full bg-black">
        <source src={video.mp4} type="video/mp4" />
        {fallback}
      </video>
      <figcaption className="flex items-center justify-between gap-3 px-4 py-3 text-xs text-muted">
        <span>{video.caption}</span>
        <span className="shrink-0">{durationLabel(video.duration)}</span>
      </figcaption>
    </figure>
  );
}

export function MultimediaPage() {
  const [open, setOpen] = useState<number | null>(null);
  const { profile, locale } = useSite();
  const c = copy[locale];
  const cover = photo("work-multimedia-foh") ?? photo("multimedia")!;
  const audioEngineer = videoList.find((v) => v.id === "work-as-audio-engineer");
  const videos: DocVideo[] = [
    ...(audioEngineer ? [{ ...audioEngineer, caption: locale === "id" ? "Bekerja sebagai audio engineer" : "Working as an audio engineer" }] : []),
    ...multimediaVideos,
  ];
  const navigate = (delta: number) =>
    setOpen((i) => i === null ? null : (i + delta + multimediaPhotos.length) % multimediaPhotos.length);

  return (
    <>
      <section id="multimedia" className="relative isolate overflow-clip px-6 pb-20 pt-28 md:pb-28 md:pt-36">
        <div aria-hidden className="grid-dots absolute inset-0 opacity-15" />
        <div aria-hidden className="pointer-events-none absolute -right-32 top-24 h-[30rem] w-[30rem] rounded-full bg-accent/10 blur-[120px]" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {c.eyebrow}
            </p>
            <h1 className="mt-6 font-display text-[clamp(3.25rem,9vw,7rem)] font-bold leading-[0.9] tracking-[-0.05em] text-glow">
              {c.title}<span className="text-accent">.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted md:text-base">{c.intro}</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {c.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs text-muted">{tag}</li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#dokumentasi" data-cursor="link"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-bold text-on-accent transition-opacity hover:opacity-90">
                {c.ctaDocs} <ArrowDown size={15} />
              </a>
              <Link href="/" data-cursor="link"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-sm font-semibold text-fg transition-colors hover:border-accent hover:text-accent">
                {c.ctaProfile} <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div aria-hidden className="absolute -inset-4 rounded-[2.2rem] border border-accent/25" />
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface shadow-2xl">
              <Image src={webp(cover, 1280)} alt={cover.alt} width={1280} height={Math.round(1280 / cover.aspect)} priority
                placeholder="blur" blurDataURL={cover.blurDataURL} sizes="(max-width:1024px) 90vw, 42vw"
                className="aspect-[4/5] w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-linear-to-t from-black/80 to-transparent px-5 pb-4 pt-16">
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/80">{c.heroTag}</p>
                <p className="text-[11px] text-accent">vMix · Audio</p>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-line bg-surface/90 px-4 py-3 backdrop-blur sm:block">
              <p className="text-[10px] uppercase tracking-[0.25em] text-muted">{locale === "id" ? "Pengalaman" : "Experience"}</p>
              <p className="mt-1 font-display text-sm font-semibold">{c.heroBadge}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="peran" className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs tracking-[0.3em] text-accent">{c.rolesIndex}</p>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-6xl"><ScrambleText text={c.rolesTitle} /></h2>
            </div>
            <p className="max-w-sm text-sm text-muted">{c.rolesDesc}</p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {c.roles.map((role, i) => {
            const Icon = roleIcons[i];
            return (
              <Reveal key={role.title} delay={i * 0.06} className="h-full">
                <article className="group h-full rounded-3xl border border-line bg-surface p-6 transition-colors hover:border-accent/40">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-line bg-bg text-accent"><Icon size={18} /></span>
                  <h3 className="mt-5 font-display text-xl font-semibold">{role.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{role.text}</p>
                  <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-muted">
                    {role.points.map((point) => (
                      <li key={point} className="flex gap-2"><span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />{point}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="editing" className="border-y border-line bg-surface/30">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <Reveal>
            <p className="text-xs tracking-[0.3em] text-accent">{c.editingIndex}</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-6xl"><ScrambleText text={c.editingTitle} /></h2>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted md:text-base">{c.editingDesc}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {c.editingTags.map((tag) => (
                <span key={tag} className="rounded-full border border-line px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-muted">{tag}</span>
              ))}
            </div>
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-2">
            {c.tools.map((tool, i) => {
              const Icon = toolIcons[i];
              return (
                <Reveal key={tool.name} delay={i * 0.05}>
                  <div className="h-full rounded-2xl border border-line bg-bg p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] uppercase tracking-[0.22em] text-accent">{tool.kind}</span>
                      <Icon size={16} className="text-muted" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold">{tool.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{tool.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section id="dokumentasi" className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs tracking-[0.3em] text-accent">{c.galleryIndex}</p>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-6xl"><ScrambleText text={c.galleryTitle} /></h2>
            </div>
            <p className="max-w-md text-sm text-muted">{c.galleryDesc}</p>
          </div>
        </Reveal>

        <div className="mt-12">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xs tracking-[0.3em] text-accent">{c.videoTitle}</h3>
            <p className="text-[11px] text-muted">{c.videoNote}</p>
          </div>
          <div className="mt-5 columns-1 gap-4 sm:columns-2">
            {videos.map((video) => <VideoCard key={video.id} video={video} fallback={c.videoFallback} />)}
          </div>
        </div>

        <div className="mt-16">
          <h3 className="text-xs tracking-[0.3em] text-accent">{c.photoTitle}</h3>
          <div className="mt-5 columns-2 gap-3 lg:columns-3">
            {multimediaPhotos.map((p, i) => (
              <button key={p.id} type="button" onClick={() => setOpen(i)}
                aria-label={`${c.viewPhoto}: ${p.alt}`} data-cursor="view" data-cursor-text={c.viewPhoto}
                className="gallery-item group mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-line bg-surface text-left">
                <span className="relative block overflow-hidden">
                  <Image src={photoSrc(p, 640)} alt={p.alt} width={640} height={Math.round(640 / p.aspect)}
                    placeholder="blur" blurDataURL={p.blurDataURL} sizes="(max-width:640px) 45vw, (max-width:1024px) 30vw, 22vw"
                    className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </span>
                <span className="flex items-start justify-between gap-2 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
                  <span>{p.caption}</span>
                  <Maximize2 size={12} className="mt-0.5 shrink-0 text-accent" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {open !== null && (
          <Lightbox items={multimediaPhotos} index={open} onClose={() => setOpen(null)} onNavigate={navigate} />
        )}
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-8 md:pb-32">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 md:p-12">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/10 blur-[80px]" />
            <div className="relative flex flex-wrap items-center justify-between gap-8">
              <div>
                <h2 className="font-display text-2xl font-bold md:text-4xl">{c.closingTitle}</h2>
                <p className="mt-3 max-w-xl text-sm text-muted">{c.closingText}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href={`mailto:${profile.contact.email}`} data-cursor="link"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-bold text-on-accent transition-opacity hover:opacity-90">
                  <Mail size={16} /> {c.closingCta}
                </a>
                <Link href="/" data-cursor="link"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold text-fg transition-colors hover:border-accent hover:text-accent">
                  {c.backHome} <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
