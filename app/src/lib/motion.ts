// src/lib/motion.ts
// Whether motion should be reduced: the visitor's setting wins; "follow my device" uses prefers-reduced-motion.
import { useSyncExternalStore } from "react";
import { settings } from "./store";

const query = () => (typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null);
const subscribeSystem = (l: () => void) => {
  const q = query();
  q?.addEventListener("change", l);
  return () => q?.removeEventListener("change", l);
};
const systemReduced = () => query()?.matches ?? false;

export function isReduced() {
  const s = settings.get().reducedMotion;
  return s ?? systemReduced();
}

export function useReduced() {
  const s = settings.use().reducedMotion;
  const sys = useSyncExternalStore(subscribeSystem, systemReduced, systemReduced);
  return s ?? sys;
}
