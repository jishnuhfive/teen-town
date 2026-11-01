// src/lib/stamps.ts
// The eighteen passport stamps (give, work, go, school), how to earn each one, and earn(): the one place a stamp is
// given out. Older Table Town stamps that have a close match are carried over; the rest are ignored.
import { addStamp, progress } from "./store";
import { track } from "./track";
import { toast, ui } from "./ui";
import { blip, buzz } from "./audio";
import { LANDMARK_IDS, type BuildingId } from "./types";

export type StampDef = { id: string; name: string; how: string; glyph: string; fill: string; group: "Give" | "Work" | "Go" | "School" };

export const STAMPS: StampDef[] = [
  { id: "log-first", group: "Give", name: "First hours", how: "Log your first hours.", glyph: "log", fill: "#D8F3E4" },
  { id: "hours-10", group: "Give", name: "10 hours", how: "Log 10 volunteer hours.", glyph: "h10", fill: "#CFEFE2" },
  { id: "hours-25", group: "Give", name: "25 hours", how: "Log 25 volunteer hours.", glyph: "h25", fill: "#B7DDB0" },
  { id: "hours-50", group: "Give", name: "50 hours", how: "Log 50 volunteer hours.", glyph: "h50", fill: "#FFE0A6" },
  { id: "hours-100", group: "Give", name: "100 hours", how: "Log 100 volunteer hours.", glyph: "h100", fill: "#FFC247" },
  { id: "three-orgs", group: "Give", name: "Three places", how: "Log hours with 3 different organisations.", glyph: "orgs", fill: "#F7B7A3" },
  { id: "set-age", group: "Work", name: "About me", how: "Set your age.", glyph: "age", fill: "#E6E1F5" },
  { id: "permit-read", group: "Work", name: "Permit reader", how: "Open the work-permit steps.", glyph: "permit", fill: "#BFE6F7" },
  { id: "permit-ready", group: "Work", name: "Permit ready", how: "Tick all five work-permit steps.", glyph: "permitok", fill: "#CDEBF8" },
  { id: "limits-check", group: "Work", name: "Rule checker", how: "Use \"Can I work today?\".", glyph: "limits", fill: "#FFF0C7" },
  { id: "job-tracked", group: "Work", name: "Job hunter", how: "Add a job to your job hunt.", glyph: "job", fill: "#F2C7B6" },
  { id: "open-map", group: "Go", name: "Map reader", how: "Open a map for a place.", glyph: "map", fill: "#CFE9F5" },
  { id: "saved-3", group: "Go", name: "Keeper", how: "Save 3 places with the heart button.", glyph: "save", fill: "#F6D0D6" },
  { id: "explorer", group: "Go", name: "Explorer", how: "Find all five Alpharetta landmarks.", glyph: "explorer", fill: "#FFF0C7" },
  { id: "lunch-viewed", group: "School", name: "Menu reader", how: "Look at the school lunch menu.", glyph: "menu", fill: "#FFE0A6" },
  { id: "print-sheet", group: "School", name: "Printer", how: "Print your hours sheet or a page.", glyph: "print", fill: "#E6E1F5" },
  { id: "export-csv", group: "School", name: "Backup", how: "Export your hours as a CSV file.", glyph: "csv", fill: "#D8F3E4" },
  { id: "lunch-plan", group: "School", name: "Planner", how: "Add a lunch to your week plan.", glyph: "plan", fill: "#FFD9C9" },
];
export const STAMP_BY_ID = Object.fromEntries(STAMPS.map((s) => [s.id, s])) as Record<string, StampDef>;

// Old Table Town stamp ids with a close new match.
const OLD_TO_NEW: Record<string, string> = { menu: "lunch-viewed", plan: "lunch-plan", print: "print-sheet" };
export const validStamps = (ids: string[]) => [...new Set(ids.map((i) => OLD_TO_NEW[i] ?? i))].filter((i) => STAMP_BY_ID[i]);
export function useStampCount() {
  return validStamps(progress.use().stamps).length;
}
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
  if (!STAMP_BY_ID[id] || validStamps(progress.get().stamps).includes(id)) return;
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
  const n = validStamps(progress.get().stamps).length;
  if (MILESTONES.includes(n)) ui.set((s) => ({ celebrate: s.celebrate + 1 }));
}

// Landmarks visited (for the Explorer stamp), kept on this device only.
const LANDMARKS_KEY = "tt-landmarks-seen";
export function visitPlace(id: BuildingId) {
  if (!(LANDMARK_IDS as readonly string[]).includes(id)) return;
  let seen: string[] = [];
  try { seen = JSON.parse(localStorage.getItem(LANDMARKS_KEY) ?? "[]") as string[]; } catch { /* ignore */ }
  if (!seen.includes(id)) seen.push(id);
  try { localStorage.setItem(LANDMARKS_KEY, JSON.stringify(seen)); } catch { /* ignore */ }
  // Older progress may hold the landmark visit stamps from Table Town; they count too.
  const old = progress.get().stamps.filter((s) => s.startsWith("visit:")).map((s) => s.slice(6));
  if (LANDMARK_IDS.every((l) => seen.includes(l) || old.includes(l))) earn("explorer");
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
