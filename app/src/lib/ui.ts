// src/lib/ui.ts
// Shared, in-memory interface state (nothing saved): toasts, Pip's speech bubble, and a few cross-page signals.
import { useSyncExternalStore } from "react";

function memoryStore<T extends object>(initial: T) {
  const listeners = new Set<() => void>();
  let state = initial;
  const get = () => state;
  const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
  return {
    get,
    subscribe,
    use: () => useSyncExternalStore(subscribe, get, get),
    set: (patch: Partial<T> | ((s: T) => Partial<T>)) => {
      state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
      listeners.forEach((l) => l());
    },
  };
}

export type Toast = { id: number; text: string; stampId?: string };
export type UiState = {
  toasts: Toast[];
  pipSay: { text: string; n: number } | null; // a one-off message for Pip's bubble
  filtersOpen: boolean; // the Town page's filter row (toggled from the header)
  presenter: number; // bumped to start or stop presenter mode
  celebrate: number; // bumped when a milestone is reached
};
// On phones the filter row starts closed (the Filters button opens it) so it doesn't cover the town.
const wide = typeof window === "undefined" || window.innerWidth >= 640;
export const ui = memoryStore<UiState>({ toasts: [], pipSay: null, filtersOpen: wide, presenter: 0, celebrate: 0 });

let toastId = 0;
export function toast(text: string, stampId?: string) {
  const t = { id: ++toastId, text, stampId };
  ui.set((s) => ({ toasts: [...s.toasts, t] }));
  window.setTimeout(() => ui.set((s) => ({ toasts: s.toasts.filter((x) => x.id !== t.id) })), 3200);
}
export function pipSay(text: string) {
  ui.set((s) => ({ pipSay: { text, n: (s.pipSay?.n ?? 0) + 1 } }));
}
