// src/lib/store.ts
import { useSyncExternalStore } from "react";

// A tiny external store saved to localStorage (nothing leaves the device). One store per concern.
export function createStore<T extends object>(key: string, initial: T) {
  const listeners = new Set<() => void>();
  const read = (): T => {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      return raw ? { ...initial, ...(JSON.parse(raw) as Partial<T>) } : initial;
    } catch {
      return initial;
    }
  };
  let state: T = read();
  const get = () => state;
  const commit = (next: T) => {
    state = next;
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(state));
    } catch {
      /* private mode or storage full: keep working in memory */
    }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  };
  return {
    get,
    subscribe,
    use: () => useSyncExternalStore(subscribe, get, get),
    set: (patch: Partial<T> | ((s: T) => Partial<T>)) => commit({ ...state, ...(typeof patch === "function" ? patch(state) : patch) }),
    reset: () => commit(initial),
  };
}

// Visitor settings: every one is a real accessibility control, and the app respects the system settings by default.
export type Settings = {
  reducedMotion: boolean | null; // null = follow the system
  mode2D: boolean; // the flat, no-WebGL version of the town
  textScale: 1 | 1.15 | 1.3;
  highContrast: boolean;
  readable: boolean; // Atkinson Hyperlegible font
  sound: boolean; // off by default
};
export const settings = createStore<Settings>("tt-settings", {
  reducedMotion: null, mode2D: false, textScale: 1, highContrast: false, readable: false, sound: false,
});

// Progress: stamps, the days visited (for the streak), saved resources and the lunch plan. Never leaves this device.
export type Progress = {
  stamps: string[]; // ids such as "visit:lunch", "menu", "plan", "save", "print"
  days: string[]; // ISO dates the site was opened on
  saved: string[]; // resource ids
  plan: Record<string, string[]>; // ISO date -> chosen item names
};
export const progress = createStore<Progress>("tt-progress", { stamps: [], days: [], saved: [], plan: {} });

export function addStamp(id: string) {
  if (!progress.get().stamps.includes(id)) progress.set((s) => ({ stamps: [...s.stamps, id] }));
}
