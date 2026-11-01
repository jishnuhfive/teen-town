// src/lib/teenStore.ts
// The teen's own records: the hours log, the job hunt and the work-permit checklist.
// Everything stays in this device's localStorage. Nothing is sent anywhere.
import { createStore } from "./store";
import type { LogEntry } from "./hoursLog";

export const hoursLog = createStore<{ log: LogEntry[] }>("tt-hours", { log: [] });

export type JobStatus = "Interested" | "Applied" | "Interview" | "Offer";
export const JOB_STATUSES: JobStatus[] = ["Interested", "Applied", "Interview", "Offer"];
export const jobHunt = createStore<{ jobs: { id: string; name: string; status: JobStatus }[] }>("tt-jobs", { jobs: [] });

export const permit = createStore<{ done: boolean[] }>("tt-permit", { done: [false, false, false, false, false] });

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
