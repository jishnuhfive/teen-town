// src/lib/places.ts
// Everything the interface asks about places and resources: open states, filters, freshness, demo hours.
import { RESOURCES, type Resource } from "../data/resources";
import { isOpenAt, nextChange, type Hours } from "./hours";
import { BUILDING_IDS, RESOURCE_IDS, isLandmark, type BuildingId, type OpenState, type ResourceId, type Track } from "./types";
import { fmtDate, fromIso } from "./dates";
import { createStore } from "./store";

// — Dev-only demo hours: `?demo=1` in development fills every null `hours`. Never in a production build. —
const DEMO_HOURS: Hours = [
  { days: [1, 2, 3, 4, 5], open: "09:00", close: "17:00" },
  { days: [6], open: "10:00", close: "14:00" },
];
export const DEMO = import.meta.env.DEV && typeof window !== "undefined" && /[?&]demo=1\b/.test(window.location.search + window.location.hash);

// In demo mode every service gets (fake) hours that count as confirmed, so "Open now" and time travel can be shown.
export const ALL: Resource[] = DEMO
  ? RESOURCES.map((r) => (r.kind === "landmark" ? r : { ...r, hours: r.hours ?? DEMO_HOURS, hoursConfirmed: true }))
  : RESOURCES;
export const byPlace = (id: BuildingId) => ALL.filter((r) => r.place === id);
export const SERVICES = ALL.filter((r) => r.kind !== "landmark");

// Researched is not confirmed: hours drive "Open now", the glow and the filter only once the team has confirmed them.
export const usableHours = (r: Resource): Hours => (r.hoursConfirmed ? r.hours : null);
export const resourceState = (r: Resource, at: Date): OpenState => isOpenAt(usableHours(r), at, r.season);
export const resourceNext = (r: Resource, at: Date) => nextChange(usableHours(r), at, r.season);

// A place is open if any of its resources is open; unknown if any has unconfirmed hours; otherwise closed.
// Landmarks have no hours at all, so they are always "unknown" here (the interface says "Landmark" instead).
export function placeState(id: BuildingId, at: Date): OpenState {
  if (isLandmark(id)) return "unknown";
  const states = byPlace(id).map((r) => resourceState(r, at));
  if (states.includes("open")) return "open";
  if (!states.length || states.includes("unknown")) return "unknown";
  return "closed";
}
export function placeNext(id: BuildingId, at: Date): string | null {
  if (isLandmark(id)) return null;
  for (const r of byPlace(id)) {
    const n = resourceNext(r, at);
    if (n) return n;
  }
  return null;
}
export function allStates(at: Date) {
  return Object.fromEntries(BUILDING_IDS.map((id) => [id, placeState(id, at)])) as Record<BuildingId, OpenState>;
}

// — Filters —
// Teen Town filters by track (Volunteer, Work, Hang out), Free, and Open now (confirmed hours only).
export type FilterId = "give" | "work" | "go" | "free" | "open";
export const FILTERS: { id: FilterId; label: string; track?: Track }[] = [
  { id: "give", label: "Volunteer", track: "give" },
  { id: "work", label: "Work", track: "work" },
  { id: "go", label: "Hang out", track: "go" },
  { id: "free", label: "Free" },
  { id: "open", label: "Open now" },
];
// Filters are about services, so they look only at the seven service buildings. "Open now" appears once any record
// has confirmed hours; "Free" once any record says so.
export const AVAILABLE_FILTERS = FILTERS.filter((f) =>
  f.id === "open" ? ALL.some((r) => usableHours(r) !== null) : f.id === "free" ? ALL.some((r) => r.free !== null) : true,
);

// Old enough? A record with no stated age, or a visitor who hasn't set an age, never blocks.
export const ageOk = (r: Resource, age: number | null) => age === null || r.minAge == null || age >= r.minAge;

export function resourceMatches(r: Resource, active: ReadonlySet<FilterId>, at: Date) {
  for (const f of FILTERS) {
    if (!active.has(f.id)) continue;
    if (f.track) { if (!r.track.includes(f.track)) return false; continue; }
    if (f.id === "open") { if (resourceState(r, at) !== "open") return false; continue; }
    if (f.id === "free" && r.free !== true) return false;
  }
  return true;
}
// The service buildings that match the filters and the visitor's age (landmarks are never filtered or counted).
// A building dims when every record in it is filtered out or too old for the visitor.
export function matchingPlaces(active: ReadonlySet<FilterId>, at: Date, age: number | null = null): Set<BuildingId> | null {
  if (!active.size && age === null) return null;
  return new Set<BuildingId>(RESOURCE_IDS.filter((id: ResourceId) => byPlace(id).some((r) => ageOk(r, age) && resourceMatches(r, active, at))));
}

// — Fresh or Flagged —
export type Freshness = { kind: "fresh" | "stale" | "unverified"; text: string };
export function freshness(r: Resource, now = new Date()): Freshness {
  if (!r.source.verified) return { kind: "unverified", text: "Not confirmed by our team yet" };
  const d = fromIso(r.source.verified);
  const days = (now.getTime() - d.getTime()) / 86_400_000;
  if (days > 90) return { kind: "stale", text: `Needs a re-check (confirmed ${fmtDate(d)})` };
  return { kind: "fresh", text: `Confirmed ${fmtDate(d)}` };
}
export const readText = (r: Resource) => (r.source.read ? `read ${fmtDate(fromIso(r.source.read))}` : null);

// "Before you go" checkboxes, saved on this device.
export const checks = createStore<{ done: Record<string, boolean> }>("tt-checks", { done: {} });

export const STATUS_TEXT: Record<OpenState, string> = { open: "Open now", closed: "Closed", unknown: "Unverified — call ahead" };
