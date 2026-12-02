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
}
