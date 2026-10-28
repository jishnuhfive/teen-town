// src/lib/track.ts
import { createStore } from "./store";

// Privacy-friendly, on-device metrics for the "How we measure success" page. In a real launch the same events would
// go to an analytics tool such as GA4 or Plausible; here they stay in localStorage and the page shows them live.
type Metrics = {
  sessions: number;
  singlePageSessions: number; // for bounce rate
  pageViews: number;
  events: Record<string, number>;
  taskMs: Record<string, number[]>; // how long tasks took, in ms
};
export const metrics = createStore<Metrics>("tt-metrics", { sessions: 0, singlePageSessions: 0, pageViews: 0, events: {}, taskMs: {} });

let viewsThisSession = 0;

export function startSession() {
  metrics.set((m) => ({ sessions: m.sessions + 1 }));
  viewsThisSession = 0;
}

export function pageView() {
  viewsThisSession++;
  metrics.set((m) => ({
    pageViews: m.pageViews + 1,
    // a session is counted as a "bounce" until its second page view
    singlePageSessions: m.singlePageSessions + (viewsThisSession === 1 ? 1 : viewsThisSession === 2 ? -1 : 0),
  }));
}

export function track(name: string) {
  metrics.set((m) => ({ events: { ...m.events, [name]: (m.events[name] ?? 0) + 1 } }));
}

// Time how long a task takes: call start("find-lunch") when the visitor begins and stop("find-lunch") when they succeed.
const running = new Map<string, number>();
export const task = {
  start: (name: string) => { running.set(name, performance.now()); },
  stop: (name: string) => {
    const t0 = running.get(name);
    if (t0 === undefined) return;
    running.delete(name);
    const ms = Math.round(performance.now() - t0);
    metrics.set((m) => ({ taskMs: { ...m.taskMs, [name]: [...(m.taskMs[name] ?? []).slice(-49), ms] } }));
  },
};

const median = (a: number[]) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
};

export function summarize(m: Metrics) {
  return {
    sessions: m.sessions,
    pagesPerSession: m.sessions ? +(m.pageViews / m.sessions).toFixed(1) : 0,
    bounceRate: m.sessions ? +((m.singlePageSessions / m.sessions) * 100).toFixed(0) : 0, // %
    timeToFindLunchMs: median(m.taskMs["find-lunch"] ?? []),
    ctr: (clicks: string, views: string) => ((m.events[views] ?? 0) ? +(((m.events[clicks] ?? 0) / (m.events[views] ?? 1)) * 100).toFixed(0) : 0),
  };
}
