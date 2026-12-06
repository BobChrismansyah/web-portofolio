import { motionValue } from "motion/react";

// One global listener; continuous values never go through React state.
export const cursorX = motionValue(-100);
export const cursorY = motionValue(-100);
export const pointerX = motionValue(0.5);
export const pointerY = motionValue(0.5);

if (typeof window !== "undefined") {
  let queued = false;
  let x = 0;
  let y = 0;
  // Coalesce to one update per frame: a 1000 Hz mouse would otherwise write four motion values 1000 times a second.
  const flush = () => {
    queued = false;
    cursorX.set(x);
    cursorY.set(y);
    pointerX.set(x / window.innerWidth);
    pointerY.set(y / window.innerHeight);
  };
  const track = (cx: number, cy: number) => {
    x = cx;
    y = cy;
    if (queued) return;
    queued = true;
    requestAnimationFrame(flush);
  };
  window.addEventListener("pointermove", (e) => track(e.clientX, e.clientY), { passive: true });
  // Fingers: pointermove is cancelled as soon as the page starts scrolling, so also read touches (passive = scrolling is never blocked).
  const touch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) track(t.clientX, t.clientY);
  };
  window.addEventListener("touchstart", touch, { passive: true });
  window.addEventListener("touchmove", touch, { passive: true });
}
