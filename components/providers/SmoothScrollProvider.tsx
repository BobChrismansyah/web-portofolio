"use client";
import { useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

// Keeps ScrollTrigger in step with Lenis; Lenis runs its own RAF so the
// instance from context is always the one actually scrolling.
function ScrollTriggerSync() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    lenis.on("scroll", ScrollTrigger.update);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => { lenis.off("scroll", ScrollTrigger.update); };
  }, [lenis]);
  return null;
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();

  if (reduce) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.08, duration: 1.4, smoothWheel: true, anchors: true, respectReducedMotion: false }}>
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}
