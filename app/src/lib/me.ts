// src/lib/me.ts
// "About you": the visitor's age and grade. Optional, and kept only in this device's localStorage.
import { createStore } from "./store";

export type Me = { age: number | null; grade: 9 | 10 | 11 | 12 | null };
export const me = createStore<Me>("tt-me", { age: null, grade: null });

export const AGES = [13, 14, 15, 16, 17, 18] as const; // 18 means "18 or older"
export const ageLabel = (a: number) => (a >= 18 ? "18+" : String(a));
