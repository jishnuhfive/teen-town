// src/lib/dates.ts
// Small date helpers. Everything works in the device's local time, as plain ISO dates ("2026-10-28").
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function fromIso(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}
export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
// The Monday of the week a date falls in (Saturday and Sunday look ahead to the next week).
export function mondayOf(d: Date) {
  const day = d.getDay();
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return addDays(x, day === 0 ? 1 : day === 6 ? 2 : 1 - day);
}
export const weekDates = (monday: Date) => [0, 1, 2, 3, 4].map((i) => iso(addDays(monday, i)));

export const fmtShort = (d: Date) => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; // "Wed 28 Oct"
export const fmtDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; // "28 Oct 2026"
export const fmtWeek = (d: Date) => `Week of ${d.getDate()} ${MONTHS_LONG[d.getMonth()]}`; // "Week of 26 October"
export const fmtLongDay = (d: Date) => `${DAYS_LONG[d.getDay()]} ${d.getDate()} ${MONTHS_LONG[d.getMonth()]}`;
