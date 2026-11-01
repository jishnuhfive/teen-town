// src/App.tsx
// The router, the shell, settings → <html> attributes, route-change focus and titles, and session tracking.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Shell } from "./components/Shell";
import { settings, progress } from "./lib/store";
import { startSession, pageView, task } from "./lib/track";
import { useReduced } from "./lib/motion";
import { iso } from "./lib/dates";
import Lunch from "./pages/Lunch";
import Work from "./pages/Work";
import Hours from "./pages/Hours";
import Passport from "./pages/Passport";
import About from "./pages/About";

// The Town page carries three.js: load it only when it is visited, so the other pages stay small and fast.
const Town = lazy(() => import("./pages/Town"));

const TITLES: Record<string, string> = {
  "/": "Teen Town — give, work and go in Alpharetta",
  "/lunch": "Lunch · Teen Town",
  "/work": "Work · Teen Town",
  "/hours": "Hours · Teen Town",
  "/passport": "Passport · Teen Town",
  "/about": "About · Teen Town",
};

// Runs once per page load (StrictMode runs effects twice in development; this guard keeps the count honest).
let sessionStarted = false;
function startOnce() {
  if (sessionStarted) return;
  sessionStarted = true;
  startSession();
  task.start("find-lunch");
  const today = iso(new Date());
  if (!progress.get().days.includes(today)) progress.set((s) => ({ days: [...s.days.slice(-59), today] }));
}

function useHtmlSettings() {
  const s = settings.use();
  const reduced = useReduced();
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.contrast = s.highContrast ? "high" : "normal";
    html.dataset.readable = String(s.readable);
    html.dataset.motion = reduced ? "reduce" : "full";
    html.style.setProperty("--text-scale", String(s.textScale));
  }, [s.highContrast, s.readable, s.textScale, reduced]);
}

function RouteEffects() {
  const { pathname } = useLocation();
  const [announce, setAnnounce] = useState("");
  const first = useRef(true);
  useEffect(() => {
    const title = TITLES[pathname] ?? "Teen Town";
    document.title = title;
    pageView();
    if (first.current) { first.current = false; return; }
    setAnnounce(title.replace(" · Teen Town", " page"));
    // Move focus to the new page's heading once it has rendered.
    const t = window.setTimeout(() => {
      const h1 = document.querySelector<HTMLElement>("main h1");
      if (h1) { if (!h1.hasAttribute("tabindex")) h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
      window.scrollTo({ top: 0 });
    }, 60);
    return () => window.clearTimeout(t);
  }, [pathname]);
  return <p className="visually-hidden" aria-live="polite">{announce}</p>;
}

function Loading() {
  return <div className="page"><h1>Teen Town</h1><p className="muted">Building the town…</p></div>;
}

function NotFound() {
  return (
    <div className="page">
      <h1>We couldn't find that page</h1>
      <p>Try the tabs below, or go back to <a href="#/">the town</a>.</p>
    </div>
  );
}

export default function App() {
  useEffect(startOnce, []);
  useHtmlSettings();
  return (
    <HashRouter>
      <RouteEffects />
      <Shell>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Town />} />
            <Route path="/lunch" element={<Lunch />} />
            <Route path="/work" element={<Work />} />
            <Route path="/hours" element={<Hours />} />
            {/* Old Table Town addresses */}
            <Route path="/help" element={<Navigate to="/work" replace />} />
            <Route path="/plan" element={<Navigate to="/lunch?view=plan" replace />} />
            <Route path="/passport" element={<Passport />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Shell>
    </HashRouter>
  );
}
