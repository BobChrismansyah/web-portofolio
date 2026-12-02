"use client";
import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useFinePointer } from "@/lib/useReducedMotion";

export function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const rx = useMotionValue(0), ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 200, damping: 20 }), sy = useSpring(ry, { stiffness: 200, damping: 20 });
  if (!fine) return <div className={className}>{children}</div>;
  return (
    <motion.div ref={ref} className={`group relative will-change-transform ${className}`}
      style={{ rotateX: sx, rotateY: sy, transformPerspective: 1000 }}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * 16); rx.set((0.5 - py) * 16);
        ref.current!.style.setProperty("--mouse-x", `${px * 100}%`);
        ref.current!.style.setProperty("--mouse-y", `${py * 100}%`);
      }}
      onMouseLeave={() => { rx.set(0); ry.set(0); }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
        style={{ background: "radial-gradient(circle at var(--mouse-x,50%) var(--mouse-y,50%), var(--accent-soft), transparent 60%)" }} />
      {children}
    </motion.div>
  );
}
