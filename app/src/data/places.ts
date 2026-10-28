// src/data/places.ts — the seven buildings (text is final copy; keep as given)
import type { BuildingId } from "../lib/types";
export const PLACES: Record<BuildingId, { name: string; blurb: string }> = {
  lunch:   { name: "Lunch Hall",       blurb: "Today's school lunch, and how to get free or reduced-price meals." },
  pantry:  { name: "The Pantry",       blurb: "Free groceries and food boxes near you." },
  library: { name: "The Library",      blurb: "Free summer meals, classes, books, Wi-Fi and a quiet place to be." },
  market:  { name: "Market Square",    blurb: "Fresh food, and places that take SNAP/EBT and match what you spend." },
  help:    { name: "Help Center",      blurb: "Apply for help with food, find 211, WIC and SNAP, ask someone." },
  fridge:  { name: "Community Fridge", blurb: "Take what you need. Leave what you can. Always free." },
  garden:  { name: "Community Garden", blurb: "Grow food together. Free to join, tools provided." },
};

export const PLACE_NAMES = Object.fromEntries(Object.entries(PLACES).map(([id, p]) => [id, p.name])) as Record<BuildingId, string>;
