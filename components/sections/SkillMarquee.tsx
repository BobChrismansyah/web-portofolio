"use client";
import { useRef } from "react";
import { motion, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useSite } from "@/components/providers/SiteProvider";
import { useReducedMotion } from "@/lib/useReducedMotion";

// wraps v into [min, max): keeps the strip looping without ever jumping
const wrap = (min: number, max: number, v: number) => ((((v - min) % (max - min)) + (max - min)) % (max - min)) + min;

/** Endless skills strip that speeds up (and reverses) with how fast you scroll. Pure Motion, no extra dependency. */
export function SkillMarquee() {
  const { profile } = useSite();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0 });
  const base = useMotionValue(0);
  const dir = useRef(-1);
  const { scrollY } = useScroll();
  const smooth = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [-3000, 0, 3000], [-6, 0, 6], { clamp: true });
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    const b = boost.get();
    if (b > 0.2) dir.current = -1; else if (b < -0.2) dir.current = 1; // scrolling down = left, up = right
    const speed = 1.4 * (1 + Math.abs(b)); // % of one strip per second
    base.set(base.get() + dir.current * speed * (delta / 1000));
  });

  const words = [...new Set(profile.skills.flatMap((s) => s.items).filter((s) => s.length < 18))];
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {words.map((w) => (
        <li key={w} className="flex items-center whitespace-nowrap font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl md:text-6xl">
          <span className="marquee-word px-5 md:px-6">{w}</span>
          <span aria-hidden className="text-accent">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div ref={ref} data-skill-marquee className="overflow-hidden border-y border-line py-5 md:py-7" aria-label={words.join(", ")}>
      <motion.div style={{ x }} className="flex w-max">{row(false)}{row(true)}</motion.div>
    </div>
  );
}
