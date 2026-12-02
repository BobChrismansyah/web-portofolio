"use client";
import { useSyncExternalStore } from "react";

// Server snapshots default to false so markup is stable; the real value arrives after hydration.
function useMediaQuery(query: string, serverSnapshot = false) {
  const subscribe = (callback: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", callback);
    return () => media.removeEventListener("change", callback);
  };
  const getSnapshot = () => window.matchMedia(query).matches;
  const getServerSnapshot = () => serverSnapshot;
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/* ---- Opt-in: a visitor (or you, while testing) can turn the big effects on even when the OS asks for reduced motion.
   Use  https://your-site/?motion=on  (remembered), ?motion=off to forget it, or the button in <MotionNotice />. ---- */
const KEY = "motion-optin";
const listeners = new Set<() => void>();

function readOptIn(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get("motion");
    if (q === "on") localStorage.setItem(KEY, "1");
    if (q === "off") localStorage.removeItem(KEY);
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setMotionOptIn(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

export function useMotionOptIn() {
  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  };
  return useSyncExternalStore(subscribe, readOptIn, () => false);
}

/** True when the operating system asks for reduced motion (Windows: "Animation effects" off, macOS: "Reduce motion"). */
export function useOsReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/**
 * "Big motion" switch: smooth scroll, pinned story, parallax, floating hero, count-ups.
 * Off ONLY when the OS asks for reduced motion AND the visitor has not opted in.
 * Small hover/cursor effects (cursor, magnetic, tilt, hover text) do NOT use this; they only need a mouse.
 */
export function useReducedMotion() {
  return false; // always run the full animations, ignore the device's "reduce motion" setting
}

export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

export function useCompactViewport() {
  // Short landscape phones need the static Story layout too. Server snapshot is
  // true so phones never hydrate the pinned layout first; wide screens swap after hydration.
  return useMediaQuery("(max-width: 767px), (max-height: 520px)", true);
}
