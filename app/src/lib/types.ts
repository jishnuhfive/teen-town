// src/lib/types.ts
// Shared types. The places in Teen Town, in the order they appear in lists and the stamp passport.
export const RESOURCE_IDS = ["lunch", "pantry", "library", "market", "help", "fridge", "garden"] as const;
export const LANDMARK_IDS = ["cityhall", "amphitheatre", "avalon", "greenway", "willspark"] as const;
export const BUILDING_IDS = [...RESOURCE_IDS, ...LANDMARK_IDS] as const;
export type ResourceId = (typeof RESOURCE_IDS)[number];
export type LandmarkId = (typeof LANDMARK_IDS)[number];
export type BuildingId = (typeof BUILDING_IDS)[number];
export const isLandmark = (id: BuildingId): id is LandmarkId => (LANDMARK_IDS as readonly string[]).includes(id);
// 12 resource stamps + 5 landmark visits + 1 "explorer" for finding all five landmarks.
export const STAMP_TOTAL = 18;

// "unknown" means the hours have not been verified yet. The UI says so; it never guesses.
export type OpenState = "open" | "closed" | "unknown";

// What a place or record is for: give (volunteer), work (jobs), go (places to be), school (lunch and meal help).
export type Track = "give" | "work" | "go" | "school";
