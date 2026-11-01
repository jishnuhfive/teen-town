// src/lib/hours.ts
import type { OpenState } from "./types";

// Opening hours as plain data. days: 0 = Sunday … 6 = Saturday. Times are 24-hour "HH:MM" in the venue's local time.
// `nth` limits a slot to one week of the month ("4th Friday" = { days: [5], nth: 4 }).
export type Slot = { days: number[]; open: string; close: string; nth?: number };
// `season` limits everything to a date range (ISO dates, inclusive) and can list days the place is closed anyway.
export type Season = { from: string; to: string; except?: string[] };
export type Hours = Slot[] | null; // null = not verified yet

const toMin = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const nthOf = (d: Date) => Math.floor((d.getDate() - 1) / 7) + 1; // 1 = first such weekday of the month

export function fmt12(s: string) {
  const [h, m] = s.split(":").map(Number);
  const hh = (h ?? 0) % 12 === 0 ? 12 : (h ?? 0) % 12;
  return `${hh}:${String(m ?? 0).padStart(2, "0")} ${(h ?? 0) < 12 ? "AM" : "PM"}`;
}

export function inSeason(season: Season | undefined, date: Date) {
  if (!season) return true;
  const k = iso(date);
  return k >= season.from && k <= season.to && !(season.except ?? []).includes(k);
}

const slotOn = (s: Slot, date: Date) => s.days.includes(date.getDay()) && (!s.nth || s.nth === nthOf(date));

export function isOpenAt(hours: Hours, date: Date, season?: Season): OpenState {
  if (!hours) return "unknown";
  if (!inSeason(season, date)) return "closed";
  const min = date.getHours() * 60 + date.getMinutes();
  return hours.some((s) => slotOn(s, date) && min >= toMin(s.open) && min < toMin(s.close)) ? "open" : "closed";
}

// "Closes 5:00 PM", "Opens today 9:00 AM", "Opens Sat 8:30 AM", "Closed for the season", or null when the hours are unknown.
export function nextChange(hours: Hours, date: Date, season?: Season): string | null {
  if (!hours) return null;
  const min = date.getHours() * 60 + date.getMinutes();
  if (inSeason(season, date)) {
    const now = hours.find((s) => slotOn(s, date) && min >= toMin(s.open) && min < toMin(s.close));
    if (now) return `Closes ${fmt12(now.close)}`;
  }
  for (let add = 0; add < 35; add++) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + add);
    if (!inSeason(season, d)) continue;
    const starts = hours
      .filter((s) => slotOn(s, d) && (add > 0 || toMin(s.open) > min))
      .map((s) => s.open)
      .sort((a, b) => toMin(a) - toMin(b));
    if (starts[0]) {
      const when = add === 0 ? "today" : add === 1 ? "tomorrow" : add < 7 ? DAY[d.getDay()] : `${DAY[d.getDay()]} ${MONTH[d.getMonth()]} ${d.getDate()}`;
      return `Opens ${when} ${fmt12(starts[0])}`;
    }
  }
  return season && date > new Date(season.to + "T23:59:59") ? "Closed for the season" : null;
}
