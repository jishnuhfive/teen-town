// src/data/places.ts — the twelve places: seven services and five Alpharetta landmarks (final copy; keep as given)
import type { BuildingId } from "../lib/types";
export const PLACES: Record<BuildingId, { name: string; blurb: string }> = {
  lunch:   { name: "Lunch Hall",          blurb: "Today's lunch at Alpharetta High, and how to get free or reduced-price meals." },
  pantry:  { name: "The Pantry",          blurb: "Free groceries from North Fulton Community Charities, which serves Alpharetta." },
  library: { name: "Alpharetta Library",  blurb: "Free books, Wi-Fi and programs on the Town Green." },
  market:  { name: "Farmers Market",      blurb: "Saturday mornings on the Town Green, April to mid-November." },
  help:    { name: "Help Center",         blurb: "Apply for meal help, SNAP and more. Dial 211 to ask someone." },
  fridge:  { name: "Neighbor Pantries",   blurb: "Free groceries at local churches, on set days each month." },
  garden:  { name: "Community Garden",    blurb: "A volunteer garden at Wills Park, and a farm that grows food for neighbors." },
  cityhall:     { name: "City Hall",        blurb: "The heart of Downtown, right on the Town Green." },
  amphitheatre: { name: "Amphitheatre",     blurb: "Concerts under a giant shell, and the Atlanta Symphony's summer home." },
  avalon:       { name: "Avalon",           blurb: "A shopping village with a fountain and string lights." },
  greenway:     { name: "Big Creek Greenway", blurb: "A paved trail along the creek, free for walking and biking." },
  willspark:    { name: "Wills Park",       blurb: "Alpharetta's biggest park: horses, ball fields, a pool and trails." },
};
export const LANDMARK_BLURB = "Landmarks are places everyone in Alpharetta knows. They are not services, so they have no hours here.";

export const PLACE_NAMES = Object.fromEntries(Object.entries(PLACES).map(([id, p]) => [id, p.name])) as Record<BuildingId, string>;
