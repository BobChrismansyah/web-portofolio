"use client";
import { motion, useScroll, useSpring } from "motion/react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return (
    <motion.div aria-hidden style={{ scaleX: reduce ? scrollYProgress : scaleX }}
      className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-[var(--accent)]" />
  );
}
