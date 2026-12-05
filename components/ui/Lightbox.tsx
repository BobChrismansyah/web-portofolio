"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { useSite } from "@/components/providers/SiteProvider";

export type LightboxPhoto = {
  alt: string;
  aspect: number;
  blurDataURL: string;
  variants: { width: number; webp: string }[];
};

export function Lightbox({ items, index, onClose, onNavigate }: {
  items: LightboxPhoto[]; index: number; onClose: () => void; onNavigate: (delta: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const touchX = useRef(0);
  const lenis = useLenis();
  const { t } = useSite();
  const closeRef = useRef(onClose);
  const navRef = useRef(onNavigate);

  useEffect(() => {
    closeRef.current = onClose;
    navRef.current = onNavigate;
  }, [onClose, onNavigate]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    lenis?.stop();
    // Reduced-motion path has no Lenis, so lock native scroll instead.
    if (!lenis) document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "ArrowRight") navRef.current(1);
      if (e.key === "ArrowLeft") navRef.current(-1);
      if (e.key === "Tab") {
        const buttons = ref.current?.querySelectorAll("button");
        if (!buttons?.length) return;
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lenis?.start();
      if (!lenis) document.body.style.overflow = "";
      previous?.focus();
    };
  }, [lenis]);

  const item = items[index];
  const variant = item.variants.find((v) => v.width === 1280) ?? item.variants.at(-1)!;
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={item.alt} onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touchX.current; if (Math.abs(d) > 50) onNavigate(d < 0 ? 1 : -1); }}
      className="fixed inset-0 z-[100] grid place-items-center bg-black/95 p-6 backdrop-blur-sm">
      <button type="button" onClick={(e) => { e.stopPropagation(); onClose(); }}
        className="absolute right-6 top-6 h-11 rounded-full border border-white/40 px-4 text-sm text-white hover:border-white">{t("lightboxClose")}</button>
      <button type="button" aria-label={t("lightboxPrev")} onClick={(e) => { e.stopPropagation(); onNavigate(-1); }}
        className="absolute left-4 h-11 w-11 rounded-full border border-white/40 text-white hover:border-white md:left-10">←</button>
      <Image src={variant.webp} alt={item.alt} width={1280} height={Math.round(1280 / item.aspect)}
        placeholder="blur" blurDataURL={item.blurDataURL} sizes="90vw"
        onClick={(e) => e.stopPropagation()} className="max-h-[85svh] w-auto rounded-lg object-contain" />
      <button type="button" aria-label={t("lightboxNext")} onClick={(e) => { e.stopPropagation(); onNavigate(1); }}
        className="absolute right-4 h-11 w-11 rounded-full border border-white/40 text-white hover:border-white md:right-10">→</button>
      <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs tracking-widest text-white/70">
        {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
      </p>
    </div>
  );
}
