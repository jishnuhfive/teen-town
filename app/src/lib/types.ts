// src/lib/types.ts
// Shared types. The seven places in Table Town, in the order they appear in lists and the stamp passport.
export const BUILDING_IDS = ["lunch", "pantry", "library", "market", "help", "fridge", "garden"] as const;
export type BuildingId = (typeof BUILDING_IDS)[number];

// "unknown" means the hours have not been verified yet. The UI says so; it never guesses.
export type OpenState = "open" | "closed" | "unknown";
