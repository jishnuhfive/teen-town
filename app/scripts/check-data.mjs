// scripts/check-data.mjs
// Lists every resource that is a placeholder, has unverified hours, was never verified, or is older than 90 days.
// Exits with code 1 if any exist, so the team can run it before presenting:  npm run check-data
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("../src/data/resources.ts", import.meta.url));
const src = readFileSync(file, "utf8");
const STALE_DAYS = 90;

// Real records are object literals inside RESOURCES with an `id: "..."`; sample() calls are placeholders.
const issues = [];
for (const m of src.matchAll(/sample\("(\w+)",\s*"([^"]+)"/g)) issues.push(`sample-${m[1]}: placeholder ("Sample: ${m[2]}"), replace it with a real, checked record`);

const body = src.slice(src.indexOf("export const RESOURCES"));
const records = body.split(/\n  \{\n/).slice(1);
for (const rec of records) {
  const id = rec.match(/id:\s*"([^"]+)"/)?.[1] ?? "(no id)";
  if (/placeholder:\s*true/.test(rec)) issues.push(`${id}: placeholder`);
  if (/hours:\s*null/.test(rec)) issues.push(`${id}: hours not verified (hours: null)`);
  const verified = rec.match(/verified:\s*(null|"([\d-]+)")/);
  if (!verified || verified[1] === "null") issues.push(`${id}: source never verified`);
  else {
    const age = (Date.now() - new Date(`${verified[2]}T00:00:00`).getTime()) / 86_400_000;
    if (age > STALE_DAYS) issues.push(`${id}: last checked ${verified[2]}, over ${STALE_DAYS} days ago`);
  }
  if (/url:\s*null/.test(rec)) issues.push(`${id}: source has no URL`);
}

if (issues.length) {
  console.log(`Table Town data check: ${issues.length} thing(s) to fix before presenting\n`);
  for (const i of issues) console.log(`  • ${i}`);
  process.exit(1);
}
console.log("Table Town data check: everything is verified and fresh.");
