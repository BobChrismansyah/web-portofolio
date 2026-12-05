import { motionValue } from "motion/react";

// One global listener; continuous values never go through React state.
export const cursorX = motionValue(-100);
export const cursorY = motionValue(-100);
export const pointerX = motionValue(0.5);
export const pointerY = motionValue(0.5);

if (typeof window !== "undefined") {
  window.addEventListener("pointermove", (e) => {
    cursorX.set(e.clientX);
    cursorY.set(e.clientY);
    pointerX.set(e.clientX / window.innerWidth);
    pointerY.set(e.clientY / window.innerHeight);
  }, { passive: true });
  // Fingers: pointermove is cancelled as soon as the page starts scrolling, so also read touches (passive = scrolling is never blocked).
  const touch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    cursorX.set(t.clientX);
    cursorY.set(t.clientY);
    pointerX.set(t.clientX / window.innerWidth);
    pointerY.set(t.clientY / window.innerHeight);
  };
  window.addEventListener("touchstart", touch, { passive: true });
  window.addEventListener("touchmove", touch, { passive: true });
}
