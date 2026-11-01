// scripts/check-data.mjs
// Lists everything the team still has to confirm before presenting, and exits with code 1 while anything is left:
//   npm run check-data
// It prints placeholders, records the team has not confirmed (source.verified is null), hours that are not confirmed,
// stale confirmations (over 90 days), and every "Did you know?" fact so the team can proofread it.
// It also fails on broken records: a missing track, a minAge that is not a number or null, a sign-up link that is
// not https, or a missing source.read date. Employers are listed until the team confirms each one by phone.
// (Run through tsx so it can read the real TypeScript data files.)
import { RESOURCES } from "../src/data/resources.ts";
import { EMPLOYERS } from "../src/data/employers.ts";

const STALE_DAYS = 90;
const todo = [];
const facts = [];

const broken = [];
for (const r of RESOURCES) {
  const where = `${r.id} (${r.name})`;
  if (!Array.isArray(r.track) || r.track.length === 0) broken.push(`${where}: track is missing`);
  if (r.minAge !== undefined && r.minAge !== null && typeof r.minAge !== "number") broken.push(`${where}: minAge must be a number or null`);
  for (const s of r.signup ?? []) if (!/^https:\/\//.test(s.url)) broken.push(`${where}: sign-up link is not https (${s.url})`);
  if (!r.source.read) broken.push(`${where}: source.read is missing`);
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

for (const e of EMPLOYERS) {
  if (!e.confirmed) todo.push(`${e.id} (${e.name}): employer age not confirmed by phone. Ask the manager, then set confirmed.`);
  if (!/^https:\/\//.test(e.applyUrl) || !/^https:\/\//.test(e.ageUrl)) broken.push(`${e.id}: links must be https`);
}

if (broken.length) {
  console.log(`Broken records (${broken.length}) — fix these first:`);
  for (const b of broken) console.log(`  ✗ ${b}`);
  console.log("");
}
if (facts.length) {
  console.log(`Facts to proofread (${facts.length}):`);
  for (const f of facts) console.log(`  • ${f}`);
  console.log("");
}
if (todo.length || broken.length) {
  console.log(`Teen Town data check: ${todo.length} thing(s) to confirm before presenting\n`);
  for (const t of todo) console.log(`  • ${t}`);
  process.exit(1);
}
console.log("Teen Town data check: every record is confirmed and fresh.");
