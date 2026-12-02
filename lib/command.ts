"use client";
import { useSyncExternalStore } from "react";

let open = false;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}

export function setCommandOpen(value: boolean) {
  if (open === value) return;
  open = value;
  listeners.forEach((listener) => listener());
}

export function toggleCommand() {
  setCommandOpen(!open);
}

export function useCommandOpen() {
  return useSyncExternalStore(subscribe, () => open, () => false);
}
