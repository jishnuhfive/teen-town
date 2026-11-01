// src/lib/stamps.ts
// The twelve passport stamps, how to earn each one, and earn(): the one place a stamp is given out.
import { addStamp, progress } from "./store";
import { track } from "./track";
import { toast, ui } from "./ui";
import { blip, buzz } from "./audio";
import { PLACES } from "../data/places";
import { LANDMARK_IDS, type BuildingId } from "./types";

export type StampDef = { id: string; name: string; how: string; glyph: string; fill: string };

const visit = (id: BuildingId, fill: string): StampDef => ({
  id: `visit:${id}`, name: PLACES[id].name, how: `Open ${PLACES[id].name} in the town.`, glyph: id, fill,
});

export const STAMPS: StampDef[] = [
  visit("lunch", "#FFE0A6"),
  visit("pantry", "#B7DDB0"),
  visit("library", "#CFE9F5"),
  visit("market", "#FFD9C9"),
  visit("help", "#F7B7A3"),
  visit("fridge", "#CFEFE2"),
  visit("garden", "#D8F3E4"),
  { id: "menu", name: "Menu reader", how: "Look at the school lunch menu.", glyph: "menu", fill: "#FFF0C7" },
  { id: "plan", name: "Planner", how: "Add a lunch to your plan.", glyph: "plan", fill: "#FFE0A6" },
  { id: "save", name: "Keeper", how: "Save a place with the heart button.", glyph: "save", fill: "#F6D0D6" },
  { id: "print", name: "Printer", how: "Print a place sheet or your week.", glyph: "print", fill: "#E6E1F5" },
  { id: "time", name: "Time traveller", how: "Use time travel in the town.", glyph: "time", fill: "#BFE6F7" },
  visit("cityhall", "#F2C7B6"),
  visit("amphitheatre", "#E8EEF5"),
  visit("avalon", "#FFE3D6"),
  visit("greenway", "#CDEBF8"),
  visit("willspark", "#EBDCC8"),
  { id: "explorer", name: "Explorer", how: "Find all five Alpharetta landmarks.", glyph: "explorer", fill: "#FFF0C7" },
];
export const STAMP_BY_ID = Object.fromEntries(STAMPS.map((s) => [s.id, s])) as Record<string, StampDef>;
export const MILESTONES = [3, 9, 18];

// When each stamp was earned, kept next to the stamp list on this device only.
const DATES_KEY = "tt-stamp-dates";
export function stampDates(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(DATES_KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export function earn(id: string) {
  if (!STAMP_BY_ID[id] || progress.get().stamps.includes(id)) return;
  addStamp(id);
  try {
    localStorage.setItem(DATES_KEY, JSON.stringify({ ...stampDates(), [id]: new Date().toISOString() }));
  } catch {
    /* storage blocked: the stamp still counts for this visit */
  }
  track("stamp-earned");
  blip(990);
  buzz(15);
  toast(`New stamp: ${STAMP_BY_ID[id].name}`, id);
  const n = progress.get().stamps.length;
  if (MILESTONES.includes(n)) ui.set((s) => ({ celebrate: s.celebrate + 1 }));
  // Finding all five Alpharetta landmarks earns the Explorer stamp.
  if (id.startsWith("visit:") && LANDMARK_IDS.every((l) => progress.get().stamps.includes(`visit:${l}`))) earn("explorer");
}

export function clearStampDates() {
  try { localStorage.removeItem(DATES_KEY); } catch { /* ignore */ }
}

// Days in a row the site was opened, ending today or yesterday. It never scolds: a broken streak just restarts.
export function streak(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  const key = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
