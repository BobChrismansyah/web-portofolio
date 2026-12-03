"use client";
import { useEffect } from "react";

/**
 * Scroll drives a single CSS var; the backdrop planes sit at different depths so they
 * travel at different rates while the content (the subject) never moves — the dolly-zoom.
 * shortcut: two flat planes approximate the vertigo effect; a true optical dolly zoom needs
 * a multi-plane scene with real Z separation per element — upgrade by putting section media
 * on their own translateZ inside a preserve-3d container.
 */
export function DollyZoom() {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      document.documentElement.style.setProperty("--dolly", p.toFixed(4));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden className="dolly-zoom">
      <div className="dolly-zoom__grid" />
      <div className="dolly-zoom__glow" />
    </div>
  );
}
