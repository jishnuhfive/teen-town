// src/lib/hoursLog.ts
// The hours log lives only on the visitor's device (localStorage). Nothing is sent anywhere.
export type LogEntry = { id: string; date: string; org: string; hours: number; note: string; kind: "volunteer" | "work" | "other" };
export const MILESTONES = [10, 25, 50, 100] as const;

export function totalHours(log: LogEntry[], kind?: LogEntry["kind"]): number {
  return Math.round(log.filter((e) => !kind || e.kind === kind).reduce((s, e) => s + e.hours, 0) * 100) / 100;
}
export function byOrg(log: LogEntry[]): { org: string; hours: number }[] {
  const m = new Map<string, number>();
  for (const e of log) m.set(e.org.trim(), (m.get(e.org.trim()) ?? 0) + e.hours);
  return [...m].map(([org, hours]) => ({ org, hours: Math.round(hours * 100) / 100 })).sort((a, b) => b.hours - a.hours);
}
export function milestonesReached(volunteerHours: number): number[] { return MILESTONES.filter((m) => volunteerHours >= m); }
export function nextMilestone(volunteerHours: number): number | null { return MILESTONES.find((m) => volunteerHours < m) ?? null; }
// 0..1 used to grow the Stamp Tree (full size at 100 hours)
export function growth(volunteerHours: number): number { return Math.max(0, Math.min(1, volunteerHours / 100)); }
export function daysUntil(isoDate: string, today: Date): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  const a = Date.UTC(y, m - 1, d), b = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((a - b) / 86400000);
}
export function toCsv(log: LogEntry[]): string {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return ["Date,Organization,Hours,Type,Notes", ...log.map((e) => [e.date, q(e.org), e.hours, e.kind, q(e.note)].join(","))].join("\n");
}
