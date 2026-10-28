// src/lib/places.ts
// Everything the interface asks about places and resources: open states, filters, freshness, demo hours.
import { RESOURCES, type Resource } from "../data/resources";
import { isOpenAt, nextChange, type Hours } from "./hours";
import { BUILDING_IDS, type BuildingId, type OpenState } from "./types";
import { fmtDate, fromIso } from "./dates";
import { createStore } from "./store";

// — Dev-only demo hours: `?demo=1` in development fills every null `hours`. Never in a production build. —
const DEMO_HOURS: Hours = [
  { days: [1, 2, 3, 4, 5], open: "09:00", close: "17:00" },
  { days: [6], open: "10:00", close: "14:00" },
];
export const DEMO = import.meta.env.DEV && typeof window !== "undefined" && /[?&]demo=1\b/.test(window.location.search + window.location.hash);

export const ALL: Resource[] = DEMO ? RESOURCES.map((r) => (r.hours ? r : { ...r, hours: DEMO_HOURS })) : RESOURCES;
export const byPlace = (id: BuildingId) => ALL.filter((r) => r.place === id);

// A place is open if any of its resources is open; unknown if any has unverified hours; otherwise closed.
export function placeState(id: BuildingId, at: Date): OpenState {
  const states = byPlace(id).map((r) => isOpenAt(r.hours, at));
  if (states.includes("open")) return "open";
  if (!states.length || states.includes("unknown")) return "unknown";
  return "closed";
}
export function placeNext(id: BuildingId, at: Date): string | null {
  for (const r of byPlace(id)) {
    const n = nextChange(r.hours, at);
    if (n) return n;
  }
  return null;
}
export function allStates(at: Date) {
  return Object.fromEntries(BUILDING_IDS.map((id) => [id, placeState(id, at)])) as Record<BuildingId, OpenState>;
}

// — Filters —
export type FilterId = "open" | "free" | "kid" | "veg" | "noId";
export const FILTERS: { id: FilterId; label: string; field?: keyof Pick<Resource, "free" | "kidFriendly" | "veg" | "noId"> }[] = [
  { id: "open", label: "Open now" },
  { id: "free", label: "Free", field: "free" },
  { id: "kid", label: "Kid-friendly", field: "kidFriendly" },
  { id: "veg", label: "Vegetarian", field: "veg" },
  { id: "noId", label: "No ID needed", field: "noId" },
];
// Chips for a field that is null on every resource are hidden (there would be nothing to match).
export const AVAILABLE_FILTERS = FILTERS.filter((f) =>
  f.field ? ALL.some((r) => r[f.field!] !== null) : ALL.some((r) => r.hours !== null),
);

export function resourceMatches(r: Resource, active: ReadonlySet<FilterId>, at: Date) {
  for (const f of FILTERS) {
    if (!active.has(f.id)) continue;
    if (f.id === "open") { if (isOpenAt(r.hours, at) !== "open") return false; continue; }
    if (r[f.field!] !== true) return false;
  }
  return true;
}
export function matchingPlaces(active: ReadonlySet<FilterId>, at: Date): Set<BuildingId> | null {
  if (!active.size) return null;
  return new Set(BUILDING_IDS.filter((id) => byPlace(id).some((r) => resourceMatches(r, active, at))));
}

// — Fresh or Flagged —
export type Freshness = { kind: "fresh" | "stale" | "unverified"; text: string };
export function freshness(r: Resource, now = new Date()): Freshness {
  if (!r.source.verified) return { kind: "unverified", text: "Not verified yet" };
  const d = fromIso(r.source.verified);
  const days = (now.getTime() - d.getTime()) / 86_400_000;
  if (days > 90) return { kind: "stale", text: `Needs a re-check (checked ${fmtDate(d)})` };
  return { kind: "fresh", text: `Checked ${fmtDate(d)}` };
}

// "Before you go" checkboxes, saved on this device.
export const checks = createStore<{ done: Record<string, boolean> }>("tt-checks", { done: {} });

export const STATUS_TEXT: Record<OpenState, string> = { open: "Open now", closed: "Closed", unknown: "Hours not verified yet" };
