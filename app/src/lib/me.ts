// src/lib/me.ts
// "About you": the visitor's first name, age and grade. All optional, and kept only in this device's localStorage.
import { createStore } from "./store";

export type Me = { name: string; age: number | null; grade: 9 | 10 | 11 | 12 | null };
export const me = createStore<Me>("tt-me", { name: "", age: null, grade: null });
export const NAME_MAX = 30;

export const AGES = [13, 14, 15, 16, 17, 18] as const; // 18 means "18 or older"
export const ageLabel = (a: number) => (a >= 18 ? "18+" : String(a));
