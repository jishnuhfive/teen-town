// src/data/places.ts — the twelve places in Teen Town (final copy; keep as given). Seven service buildings
// (give, work, school) and five landmarks (go).
import type { BuildingId } from "../lib/types";
export const PLACES: Record<BuildingId, { name: string; blurb: string }> = {
  pantry:  { name: "Neighbor Aid",        blurb: "Volunteer to help neighbors: pantry, foster families, seniors, kids." },
  library: { name: "Library & History",   blurb: "Study, read, or volunteer: the library and the Historical Society." },
  garden:  { name: "Outdoors & Animals", blurb: "Gardens, recycling, nature and shelter animals." },
  fridge:  { name: "Hours & Awards",     blurb: "Get your hours verified and earn awards." },
  help:    { name: "Work Permit Office", blurb: "How to get a Georgia work permit and what the rules are." },
  cityhall:{ name: "City Jobs",          blurb: "Summer and seasonal jobs from the City of Alpharetta (16+)." },
  lunch:   { name: "Lunch Hall",         blurb: "Today's lunch at Alpharetta High, and meal help." },
  market:  { name: "Farmers Market",     blurb: "Saturday mornings on the Town Green." },
  willspark:{ name: "Wills Park",        blurb: "Trails, a rec center, a pool and horses." },
  greenway:{ name: "Big Creek Greenway", blurb: "A paved trail along the creek." },
  avalon:  { name: "Avalon",             blurb: "A shopping village with a plaza." },
  amphitheatre:{ name: "Amphitheatre",   blurb: "Concerts under a giant shell." },
};
export const LANDMARK_BLURB = "Landmarks are places everyone in Alpharetta knows. They are not services, so they have no hours here.";

export const PLACE_NAMES = Object.fromEntries(Object.entries(PLACES).map(([id, p]) => [id, p.name])) as Record<BuildingId, string>;
