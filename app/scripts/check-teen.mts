// scripts/check-teen.mts
import assert from "node:assert/strict";
import { workLimits, laborDay, isSummerHours } from "../src/lib/workLimits.ts";
import { mapQuery, mapsEmbedUrl, mapsOpenUrl, mapsDirectionsUrl } from "../src/lib/mapsUrl.ts";
import { totalHours, byOrg, milestonesReached, nextMilestone, growth, daysUntil, toCsv } from "../src/lib/hoursLog.ts";
assert.equal(laborDay(2026).getDate(), 7);
assert.ok(isSummerHours(new Date(2026, 5, 1)) && isSummerHours(new Date(2026, 8, 7)));
assert.ok(!isSummerHours(new Date(2026, 8, 8)) && !isSummerHours(new Date(2026, 4, 31)));
assert.equal(workLimits(13, new Date(2026,10,2), true, true).kind, "too-young");
const a = workLimits(15, new Date(2026,10,2), true, true) as any;
assert.deepEqual([a.maxHoursToday, a.maxHoursThisWeek, a.latest], [3, 18, "19:00"]);
const b = workLimits(14, new Date(2026,6,10), false, false) as any;
assert.deepEqual([b.maxHoursToday, b.maxHoursThisWeek, b.latest], [8, 40, "21:00"]);
assert.equal(workLimits(16, new Date(), true, true).kind, "no-listed-limits");
assert.equal(mapQuery({ name: "X", address: "3595 Webb Bridge Road, Alpharetta, GA 30005" }), "3595 Webb Bridge Road, Alpharetta, GA 30005");
assert.equal(mapQuery({ name: "Avalon", mapQuery: "Avalon Alpharetta GA" }), "Avalon Alpharetta GA");
assert.equal(mapQuery({ name: "Garden" }), "Garden, Alpharetta, GA");
assert.equal(mapQuery({ name: "S", address: "School Nutrition Program, 6201 Powers Ferry Road NW, Atlanta, GA 30339 (mailing address)" }), "School Nutrition Program, 6201 Powers Ferry Road NW, Atlanta, GA 30339");
assert.ok(mapsEmbedUrl("K", { name: "A", address: "10 Park Plaza, Alpharetta, GA 30009" }).startsWith("https://www.google.com/maps/embed/v1/place?key=K&q=10%20Park%20Plaza"));
assert.ok(mapsOpenUrl({ name: "A" }).includes("api=1&query=A%2C%20Alpharetta%2C%20GA"));
assert.ok(mapsDirectionsUrl({ name: "A" }).includes("destination="));
const log = [
  { id: "1", date: "2026-11-02", org: "NFCC", hours: 3, note: "pantry", kind: "volunteer" as const },
  { id: "2", date: "2026-11-09", org: "NFCC", hours: 2.5, note: "", kind: "volunteer" as const },
  { id: "3", date: "2026-11-10", org: "Publix", hours: 4, note: 'said "hi"', kind: "work" as const },
];
assert.equal(totalHours(log), 9.5); assert.equal(totalHours(log, "volunteer"), 5.5);
assert.deepEqual(byOrg(log)[0], { org: "NFCC", hours: 5.5 });
assert.deepEqual(milestonesReached(25), [10, 25]); assert.equal(nextMilestone(100), null); assert.equal(nextMilestone(10), 25);
assert.equal(growth(150), 1); assert.equal(growth(25), 0.25);
assert.equal(daysUntil("2026-12-31", new Date(2026, 10, 1)), 60);
assert.ok(toCsv(log).includes('"said ""hi"""'));
console.log("teen modules OK");
