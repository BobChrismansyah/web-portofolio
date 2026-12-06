"use client";
import { ReactLenis } from "lenis/react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();

  if (reduce) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.08, duration: 1.4, smoothWheel: true, anchors: true, respectReducedMotion: false }}>
      {children}
    </ReactLenis>
  );
}
