// src/lib/backup.ts
// Save and load everything Teen Town keeps on this device (hours, job hunt, plan, stamps, settings), as one file.
// There are no accounts, so this is how a teen moves their data to another device or keeps a copy.
const APP = "teen-town";
const PREFIX = "tt-";

const ownKeys = () => Object.keys(localStorage).filter((k) => k.startsWith(PREFIX));

export function downloadBackup() {
  const data: Record<string, unknown> = {};
  for (const k of ownKeys()) {
    try { data[k] = JSON.parse(localStorage.getItem(k) ?? "null"); } catch { /* skip anything unreadable */ }
  }
  const file = JSON.stringify({ app: APP, version: 1, saved: new Date().toISOString(), data }, null, 2);
  const url = URL.createObjectURL(new Blob([file], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `teen-town-my-data-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Checks a backup file and, if it is one of ours, replaces this device's data with it. The caller reloads the page.
export function restoreBackup(text: string): { ok: true; items: number } | { ok: false; error: string } {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return { ok: false, error: "That file isn't a Teen Town backup." }; }
  const p = parsed as { app?: unknown; data?: unknown };
  if (p?.app !== APP || typeof p.data !== "object" || p.data === null) return { ok: false, error: "That file isn't a Teen Town backup." };
  const entries = Object.entries(p.data as Record<string, unknown>).filter(([k, v]) => k.startsWith(PREFIX) && typeof v === "object" && v !== null);
  if (!entries.length) return { ok: false, error: "That backup has nothing in it." };
  try {
    for (const k of ownKeys()) localStorage.removeItem(k);
    for (const [k, v] of entries) localStorage.setItem(k, JSON.stringify(v));
  } catch {
    return { ok: false, error: "This browser wouldn't let us save it. Private windows can block this." };
  }
  return { ok: true, items: entries.length };
}
