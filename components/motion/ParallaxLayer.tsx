"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function ParallaxLayer({ children, from = "-15%", to = "15%", className = "" }: {
  children: React.ReactNode; from?: string; to?: string; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [from, to]);
  return <div ref={ref} className={className}><motion.div style={{ y: reduce ? 0 : y }} className="will-change-transform">{children}</motion.div></div>;
}
