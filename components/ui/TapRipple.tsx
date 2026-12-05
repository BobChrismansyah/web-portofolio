"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";

/** A ring that expands where you tap or click: instant visual feedback on phones, where there is no hover. */
export function TapRipple() {
  const [rings, setRings] = useState<{ id: number; x: number; y: number }[]>([]);
  useEffect(() => {
    let n = 0;
    const onDown = (e: PointerEvent) => {
      const id = ++n;
      setRings((l) => [...l.slice(-5), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => setRings((l) => l.filter((r) => r.id !== id)), 650);
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {rings.map((r) => (
        <motion.span key={r.id} initial={{ scale: 0, opacity: 0.55 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute block h-20 w-20 rounded-full border-2 border-accent" style={{ left: r.x - 40, top: r.y - 40 }} />
      ))}
    </div>
  );
}
