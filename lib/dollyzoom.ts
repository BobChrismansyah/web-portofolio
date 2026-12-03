"use client";
import { useSyncExternalStore } from "react";

const KEY = "dollyzoom";
const listeners = new Set<() => void>();

function read(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.dollyzoom === "on";
}

export function setDollyZoom(on: boolean) {
  document.documentElement.dataset.dollyzoom = on ? "on" : "off";
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

export function toggleDollyZoom() {
  setDollyZoom(!read());
}

export function useDollyZoom() {
  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  };
  return useSyncExternalStore(subscribe, read, () => false);
}
