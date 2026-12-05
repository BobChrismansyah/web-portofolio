"use client";
import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite } from "@/components/providers/SiteProvider";
import { TiltCard } from "@/components/motion/TiltCard";
import { ScrambleText } from "@/components/motion/TextEffects";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const decimals = Number.isInteger(value) ? 0 : 2;
  const [n, setN] = useState(value);
  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, { duration: 1.2, onUpdate: (v) => setN(Number(v.toFixed(decimals))) });
    return () => controls.stop();
  }, [inView, reduce, value, decimals]);
  return <span ref={ref}>{reduce ? value.toFixed(decimals) : n.toFixed(decimals)}{Number.isInteger(value) ? "+" : ""}</span>;
}

export function StatsSection() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { profile, t } = useSite();

  useEffect(() => {
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-stat]", {
        y: 30, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out",
        scrollTrigger: { trigger: ref.current, start: "top 80%" },
      });
    }, ref);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <section id="stats" ref={ref} className="mx-auto max-w-7xl px-6 py-24 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs tracking-[0.3em] text-accent">03</p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-6xl"><ScrambleText text={t("statsTitle")} /></h2>
        </div>
        <p className="max-w-sm text-sm text-muted">{t("statsDesc")}</p>
      </div>

      <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
        {profile.stats.map((s, i) => (
          <div key={s.label} data-stat>
            <TiltCard className="h-full rounded-2xl border border-line bg-surface p-6">
              <p className="text-[11px] tracking-[0.25em] text-muted">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-8 font-display text-4xl font-bold text-accent md:text-5xl">
                <Counter value={s.value} />
              </p>
              <p className="mt-2 text-sm text-muted">{s.label}</p>
            </TiltCard>
          </div>
        ))}
      </div>
    </section>
  );
}
