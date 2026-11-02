// src/lib/workLimits.ts
// Georgia rules for teen work, from the Georgia Department of Labor "Child Labor" pages (read 2026-11-01).
// 14-15 year olds: 3 h on a school day, 8 h on a non-school day, 18 h in a school week, 40 h in a non-school week;
// never during school hours, before 7 a.m., or after 7 p.m. (9 p.m. from June 1 through Labor Day).
// A work permit (employment certificate) is required for every minor under 16. Minimum age 14.
// The DOL sheet lists no hour limits for 16-17 (federal hazardous-job rules still apply).
export type WorkLimits =
  | { kind: "too-young"; note: string }
  | { kind: "restricted"; permitRequired: true; maxHoursToday: number; maxHoursThisWeek: number; earliest: string; latest: string; noWorkDuringSchoolHours: true; note: string }
  | { kind: "no-listed-limits"; permitRequired: false; note: string };

export function laborDay(year: number): Date {
  const d = new Date(year, 8, 1);
  while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
  return d;
}

export function isSummerHours(date: Date): boolean {
  const start = new Date(date.getFullYear(), 5, 1);
  const end = laborDay(date.getFullYear());
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return day >= start && day <= end;
}

export function workLimits(age: number, date: Date, schoolDay: boolean, schoolWeek: boolean): WorkLimits {
  if (age < 14) {
    return { kind: "too-young", note: "Georgia's minimum working age is 14 on the DOL sheet. Some jobs (such as working for a parent's business, or in entertainment) have different rules, so ask the Georgia Department of Labor." };
  }
  if (age < 16) {
    return {
      kind: "restricted", permitRequired: true,
      maxHoursToday: schoolDay ? 3 : 8,
      maxHoursThisWeek: schoolWeek ? 18 : 40,
      earliest: "07:00", latest: isSummerHours(date) ? "21:00" : "19:00",
      noWorkDuringSchoolHours: true,
      note: "You need a work permit before you start. Georgia's limits for 14 and 15 year olds.",
    };
  }
  return { kind: "no-listed-limits", permitRequired: false, note: "At 16 you do not need a work permit, and the Georgia DOL says minors 16 and 17 have no state or federal work hour restrictions. Your employer may still set its own schedule, and some dangerous jobs are off limits under federal rules." };
}
