// src/data/resources.ts
// Every resource in Table Town. Facts that the team has not verified stay null: the interface then says
// "Not verified yet — call ahead". Records marked placeholder show a "Sample entry" tag until the team replaces them.
import type { BuildingId } from "../lib/types";
import type { Hours } from "../lib/hours";

export type Resource = {
  id: string; place: BuildingId;
  name: string; org: string; summary: string;       // plain language, grade 6
  offers: string[];                                   // "What you'll find"
  free: boolean | null; kidFriendly: boolean | null; veg: boolean | null; noId: boolean | null; // null = not verified
  hours: Hours; hoursNote?: string;                   // null hours = "Hours not verified yet"
  address: string | null; phone: string | null; website: string | null;
  bring: string[]; expect: string[];                  // the "Before you go" lists
  source: { label: string; url: string | null; verified: string | null }; // verified = ISO date the TEAM checked it
  placeholder?: boolean;                              // shows a "Sample entry" tag
};

const sample = (place: BuildingId, kind: string, what: string): Resource => ({
  id: `sample-${place}`,
  place,
  name: `Sample: ${kind}`,
  org: "Not added yet",
  summary: `This is a sample entry. The team will add a real, checked ${what} here, with its hours, address and phone number.`,
  offers: [],
  free: null, kidFriendly: null, veg: null, noId: null,
  hours: null,
  address: null, phone: null, website: null,
  bring: [], expect: [],
  source: { label: "Not added yet", url: null, verified: null },
  placeholder: true,
});

export const RESOURCES: Resource[] = [
  {
    id: "school-lunch",
    place: "lunch",
    name: "School lunch",
    org: "Fulton County Schools Nutrition",
    summary: "Hot lunch on school days, with a vegetarian choice every day.",
    offers: ["Hot lunch on school days", "A vegetarian choice every day", "Milk with every meal"],
    free: null, kidFriendly: null, veg: true, noId: null,
    hours: null,
    hoursNote: "Served on school days. Add your lunch periods.",
    address: null, phone: null, website: null,
    bring: [], expect: [],
    source: { label: "Fulton County Schools Nutrition", url: null, verified: "2026-10-28" },
  },
  sample("pantry", "food pantry", "food pantry"),
  sample("library", "library program", "library program or summer meal site"),
  sample("market", "farmers market", "market that takes SNAP/EBT"),
  sample("help", "help line", "place to apply for food help"),
  sample("fridge", "community fridge", "community fridge"),
  sample("garden", "community garden", "community garden"),
];
