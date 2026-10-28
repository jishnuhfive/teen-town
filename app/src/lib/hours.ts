// src/lib/hours.ts
import type { OpenState } from "./types";

// Opening hours as plain data. days: 0 = Sunday … 6 = Saturday. Times are 24-hour "HH:MM" in the venue's local time.
export type Slot = { days: number[]; open: string; close: string };
export type Hours = Slot[] | null; // null = not verified yet

const toMin = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function fmt12(s: string) {
  const [h, m] = s.split(":").map(Number);
  const hh = (h ?? 0) % 12 === 0 ? 12 : (h ?? 0) % 12;
  return `${hh}:${String(m ?? 0).padStart(2, "0")} ${(h ?? 0) < 12 ? "AM" : "PM"}`;
}

export function isOpenAt(hours: Hours, date: Date): OpenState {
  if (!hours) return "unknown";
  const day = date.getDay();
  const min = date.getHours() * 60 + date.getMinutes();
  return hours.some((s) => s.days.includes(day) && min >= toMin(s.open) && min < toMin(s.close)) ? "open" : "closed";
}

// "Closes 5:00 PM", "Opens today 9:00 AM", "Opens Mon 9:00 AM", or null when the hours are unknown.
export function nextChange(hours: Hours, date: Date): string | null {
  if (!hours) return null;
  const day = date.getDay();
  const min = date.getHours() * 60 + date.getMinutes();
  const now = hours.find((s) => s.days.includes(day) && min >= toMin(s.open) && min < toMin(s.close));
  if (now) return `Closes ${fmt12(now.close)}`;
  for (let add = 0; add < 8; add++) {
    const d = (day + add) % 7;
    const starts = hours
      .filter((s) => s.days.includes(d) && (add > 0 || toMin(s.open) > min))
      .map((s) => s.open)
      .sort((a, b) => toMin(a) - toMin(b));
    if (starts[0]) return `Opens ${add === 0 ? "today" : add === 1 ? "tomorrow" : DAY[d]} ${fmt12(starts[0])}`;
  }
  return null;
}
