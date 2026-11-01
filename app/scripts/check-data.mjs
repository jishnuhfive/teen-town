// scripts/check-data.mjs
// Lists everything the team still has to confirm before presenting, and exits with code 1 while anything is left:
//   npm run check-data
// It prints placeholders, records the team has not confirmed (source.verified is null), hours that are not confirmed,
// stale confirmations (over 90 days), and every "Did you know?" fact so the team can proofread it.
// (Run through tsx so it can read the real TypeScript data file.)
import { RESOURCES } from "../src/data/resources.ts";

const STALE_DAYS = 90;
const todo = [];
const facts = [];

for (const r of RESOURCES) {
  const where = `${r.id} (${r.name})`;
  if (r.placeholder) todo.push(`${where}: placeholder, replace it with a real, checked record`);
  if (!r.source.verified) todo.push(`${where}: not confirmed by the team yet (source.verified is null). Call ${r.phone ?? "them"} and set the date.`);
  else {
    const age = (Date.now() - new Date(`${r.source.verified}T00:00:00`).getTime()) / 86_400_000;
    if (age > STALE_DAYS) todo.push(`${where}: confirmed ${r.source.verified}, over ${STALE_DAYS} days ago`);
  }
  if (r.hours && !r.hoursConfirmed) todo.push(`${where}: has hours but hoursConfirmed is false (the town shows "Unverified")`);
  if (!r.source.url) todo.push(`${where}: the source has no web address`);
  for (const f of r.facts ?? []) facts.push(`${r.name}: ${f}`);
}

if (facts.length) {
  console.log(`Facts to proofread (${facts.length}):`);
  for (const f of facts) console.log(`  • ${f}`);
  console.log("");
}
if (todo.length) {
  console.log(`Table Town data check: ${todo.length} thing(s) to confirm before presenting\n`);
  for (const t of todo) console.log(`  • ${t}`);
  process.exit(1);
}
console.log("Table Town data check: every record is confirmed and fresh.");
