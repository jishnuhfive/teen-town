// src/lib/menuCycle.ts
// The district posts one month of menus, and the same month repeats. This file turns "one posted month" into a menu for ANY date.
//
// How: a school week belongs to the month that holds its THURSDAY. The 1st Thursday's week is cycle week 0, the 2nd is
// week 1, and so on (a month has 4 or 5 Thursdays). Posted days (the real, dated menus) always win; every other school
// day gets the same weekday of the same cycle week from the posted month.
export type MenuDay = { closed?: string; groups: Record<string, string[]> };
export type MenuSource = "posted" | "cycle";
export type MenuResult = { date: string; menu: MenuDay; source: MenuSource } | { date: string; menu: null; reason: "weekend" | "no-menu" | "no-school" };

export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseIso = (s: string) => new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
const mondayFirst = (d: Date) => (d.getDay() + 6) % 7; // Mon 0 … Sun 6

export function cyclePosition(d: Date): { week: number; day: number } | null {
  const day = mondayFirst(d);
  if (day > 4) return null;
  const thursday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (3 - day));
  return { week: Math.floor((thursday.getDate() - 1) / 7), day };
}

export function buildCycle(posted: Record<string, MenuDay>): (MenuDay | undefined)[][] {
  const cycle: (MenuDay | undefined)[][] = [[], [], [], [], []];
  for (const [key, menu] of Object.entries(posted)) {
    if (menu.closed) continue; // a holiday is not part of the repeating pattern
    const pos = cyclePosition(parseIso(key));
    if (pos) cycle[pos.week]![pos.day] = menu;
  }
  return cycle;
}

// Days students have no school, from the official Fulton County Schools 2026–27 calendar (approved 19 Dec 2024):
// holidays, breaks, teacher workdays and the remote-learning election day. Outside the school year it is summer.
const FIRST_DAY = "2026-08-03";
const LAST_DAY = "2027-05-27";
const closedRange = (from: string, to: string, why: string) => {
  const out: Record<string, string> = {};
  for (let d = parseIso(from); isoDate(d) <= to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) out[isoDate(d)] = why;
  return out;
};
const NO_SCHOOL: Record<string, string> = {
  "2026-09-07": "Labor Day",
  ...closedRange("2026-09-21", "2026-09-25", "Fall break"),
  "2026-10-12": "Holiday",
  "2026-11-03": "Remote learning day (Election Day)",
  ...closedRange("2026-11-23", "2026-11-27", "Thanksgiving break"),
  ...closedRange("2026-12-21", "2026-12-31", "Winter break"),
  "2027-01-01": "New Year's Day",
  "2027-01-04": "Teacher workday",
  "2027-01-18": "Martin Luther King Jr. Day",
  ...closedRange("2027-02-15", "2027-02-19", "February break"),
  "2027-03-15": "Holiday",
  ...closedRange("2027-04-05", "2027-04-09", "Spring break"),
};

// Why students have no school on this date, or null on a school day (weekends are handled separately).
export function schoolClosed(date: string): string | null {
  if (date < FIRST_DAY || date > LAST_DAY) return "Summer break";
  return NO_SCHOOL[date] ?? null;
}

export function makeMenuLookup(posted: Record<string, MenuDay>) {
  const cycle = buildCycle(posted);
  return (d: Date): MenuResult => {
    const date = isoDate(d);
    const pos0 = cyclePosition(d);
    if (pos0 && schoolClosed(date)) return { date, menu: null, reason: "no-school" };
    const exact = posted[date];
    if (exact) return exact.closed ? { date, menu: null, reason: "no-menu" } : { date, menu: exact, source: "posted" };
    const pos = cyclePosition(d);
    if (!pos) return { date, menu: null, reason: "weekend" };
    const menu = cycle[pos.week]?.[pos.day];
    return menu ? { date, menu, source: "cycle" } : { date, menu: null, reason: "no-menu" };
  };
}

// The next school day that has a menu, starting from `from` (used when today is a weekend or has no menu).
export function nextMenuDay(lookup: (d: Date) => MenuResult, from: Date, maxDays = 21): Date | null {
  for (let i = 0; i < maxDays; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    if (lookup(d).menu) return d;
  }
  return null;
}
