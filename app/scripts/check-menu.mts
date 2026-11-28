// scripts/check-menu.mts
// Checks the repeating monthly menu: run with `npm run check:menu`. Exits non-zero if any check fails.
import { POSTED } from "../src/data/menu.ts";
import { makeMenuLookup, nextMenuDay, parseIso, isoDate } from "../src/lib/menuCycle.ts";

const lookup = makeMenuLookup(POSTED);
let failed = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "  ✓" : "  ✗"} ${what}`);
  if (!ok) failed++;
};
const at = (s: string) => lookup(parseIso(s));

// 1. Every posted school day returns its own posted menu.
const postedDays = Object.entries(POSTED).filter(([, m]) => !m.closed).map(([d]) => d);
check(postedDays.every((d) => { const r = at(d); return "source" in r && r.source === "posted" && r.menu === POSTED[d]; }), `all ${postedDays.length} posted school days return "posted"`);

// 2. November dates use the matching October slot (tested pairs from the update prompt).
const pairs: [string, string][] = [["2026-11-02", "2026-09-28"], ["2026-11-05", "2026-10-01"], ["2026-11-09", "2026-10-05"], ["2026-11-30", "2026-09-28"], ["2027-01-11", "2026-10-05"]];
// School breaks have no menu even though the cycle would give one.
for (const d of ["2026-09-07", "2026-09-24", "2026-11-03", "2026-11-23", "2026-11-26", "2026-12-28", "2027-01-01", "2027-01-04", "2027-01-18", "2027-02-17", "2027-02-19", "2027-03-15", "2027-04-07", "2027-05-28", "2027-06-15", "2026-07-30"]) check(lookup(parseIso(d)).menu === null, `${d} is a school break`);
for (const [date, from] of pairs) {
  const r = at(date);
  check("source" in r && r.source === "cycle" && r.menu === POSTED[from], `${date} repeats the ${from} menu`);
}

// 3. Weekends return "weekend".
check(["2026-11-07", "2026-11-08", "2026-10-31"].every((d) => { const r = at(d); return !r.menu && "reason" in r && r.reason === "weekend"; }), "weekends return \"weekend\"");

// 4. The 12 October slot (no menu posted) is "no-menu", and so is the same slot in November (Mon 9 Nov is week 1, not week 2).
const oct12 = at("2026-10-12");
check(!oct12.menu && "reason" in oct12 && oct12.reason === "no-school", "12 October (a holiday) is \"no-school\"");
const nov16 = at("2026-11-16"); // 3rd week of November, Monday: the slot that 12 October would fill
check(!nov16.menu && "reason" in nov16 && nov16.reason === "no-menu", "the matching November slot (16 Nov) is \"no-menu\"");

// 5. From a Saturday, the next menu day is the following Monday.
const next = nextMenuDay(lookup, parseIso("2026-11-07"));
const afterBreak = nextMenuDay(lookup, parseIso("2026-12-19"));
check(!!afterBreak && isoDate(afterBreak) === "2027-01-05", `nextMenuDay over winter break is Tue 5 Jan (got ${afterBreak ? isoDate(afterBreak) : "none"})`);
check(["2026-12-18", "2027-01-05", "2027-05-27"].every((d) => !!at(d).menu), "the last day of semester, first day back and last day of school have menus");
check(!!next && isoDate(next) === "2026-11-09", `nextMenuDay from Sat 7 Nov is Mon 9 Nov (got ${next ? isoDate(next) : "none"})`);

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll menu checks passed.");
process.exit(failed ? 1 : 0);
