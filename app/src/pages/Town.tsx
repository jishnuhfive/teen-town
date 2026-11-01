// src/pages/Town.tsx
// The Town: the 3D town (or the 2D town), the filter chips, time travel, the stamp chip, the hero title
// and the place panel. Selection, filters, open states and peaches all flow from here into the town.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import gsap from "gsap";
import { TownCanvas } from "../components/TownCanvas";
import { Town2D } from "../components/Town2D";
import { Split } from "../components/Split";
import { Filters } from "../components/Filters";
import { TimeTravel } from "../components/TimeTravel";
import { PlacePanel } from "../components/PlacePanel";
import { PeachLogo } from "../components/Icons";
import { PLACE_NAMES } from "../data/places";
import { BUILDING_IDS, RESOURCE_IDS, STAMP_TOTAL, type BuildingId } from "../lib/types";
import { ALL, allStates, matchingPlaces, type FilterId } from "../lib/places";
import { settings } from "../lib/store";
import { useReduced } from "../lib/motion";
import { ui, pipSay } from "../lib/ui";
import { useStampCount, visitPlace } from "../lib/stamps";
import { AboutYou } from "../components/AboutYou";
import { me } from "../lib/me";
import { hoursLog } from "../lib/teenStore";
import { daysUntil, growth, totalHours } from "../lib/hoursLog";
import { fmtDate, fromIso } from "../lib/dates";
import { track } from "../lib/track";
import { blip } from "../lib/audio";
import { useGo } from "../lib/nav";
import { chars, rise } from "../lib/reveal";
import css from "./Town.module.css";

const HOUR_EVERY_S = 0.6; // time travel: one hour every 0.6 s while playing
const PRESENTER_S = 24; // presenter mode: 6:00 → 22:00 in 24 s
const HERO_HOLD_MS = 3200;
const INTRO = { filters: 2.0, time: 2.2, tabbar: 2.4 };

const isBuilding = (s: string | null): s is BuildingId => !!s && (BUILDING_IDS as readonly string[]).includes(s);

function pickLite() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return (navigator.hardwareConcurrency ?? 8) <= 4 || window.innerWidth < 700 || !!nav.connection?.saveData;
}
function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

// The moment shown in the town: "now", or a chosen weekday and hour in this week.
type When = { isNow: boolean; day: number; hour: number };
function dateFor(w: When, now: Date) {
  if (w.isNow) return now;
  const d = new Date(now);
  d.setDate(d.getDate() + (w.day - d.getDay()));
  const h = Math.min(w.hour, 23.99);
  d.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0);
  return d;
}

export default function Town() {
  const { mode2D } = settings.use();
  const stampCount = useStampCount();
  const { age, grade } = me.use();
  const volunteerHours = totalHours(hoursLog.use().log, "volunteer");
  const { filtersOpen, presenter } = ui.use();
  const reduced = useReduced();
  const go = useGo();
  const [params, setParams] = useSearchParams();

  const [webgl] = useState(hasWebGL);
  const [failed, setFailed] = useState(!webgl);
  const [slow, setSlow] = useState(false);
  const [lite] = useState(pickLite);
  const [ready, setReady] = useState(false);
  const show3D = !mode2D && !failed;

  // — time —
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  const [when, setWhen] = useState<When>(() => ({ isNow: true, day: now.getDay(), hour: now.getHours() + now.getMinutes() / 60 }));
  const [playing, setPlaying] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const at = dateFor(when, now);
  const shownHour = when.isNow ? now.getHours() + now.getMinutes() / 60 : when.hour;
  // States change at the top of the hour while the clock is playing, every 15 minutes otherwise.
  const stateKey = when.isNow ? `now-${now.getHours()}:${now.getMinutes()}` : `${when.day}-${playing || presenting ? Math.floor(when.hour) : when.hour}`;
  const states = useMemo(() => allStates(dateFor(playing || presenting ? { ...when, hour: Math.floor(when.hour) } : when, now)), [stateKey]); // eslint-disable-line

  const usedTime = () => { track("time-travel"); };
  const setDay = (day: number) => { setWhen((w) => ({ isNow: false, day, hour: w.hour })); usedTime(); };
  const setHour = (hour: number) => { setWhen((w) => ({ isNow: false, day: w.day, hour })); usedTime(); };
  const backToNow = () => { setPlaying(false); setPresenting(false); const n = new Date(); setNow(n); setWhen({ isNow: true, day: n.getDay(), hour: n.getHours() + n.getMinutes() / 60 }); };
  const togglePlay = () => {
    setPresenting(false);
    setPlaying((p) => !p);
    setWhen((w) => ({ ...w, isNow: false }));
    usedTime();
  };

  // Playing: the clock runs forward, one hour every 0.6 s, rolling into the next day.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let lastHour = -1;
    const step = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      setWhen((w) => {
        let hour = w.hour + dt / HOUR_EVERY_S;
        let day = w.day;
        if (hour >= 24) { hour -= 24; day = (day + 1) % 7; }
        if (Math.floor(hour) !== lastHour) { lastHour = Math.floor(hour); blip(440); }
        return { isNow: false, day, hour };
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Presenter mode: a dawn-to-night time-lapse, then back to now. P (or the settings sheet) starts and stops it.
  const togglePresenter = useCallback(() => setPresenting((p) => !p), []);
  useEffect(() => { if (presenter) togglePresenter(); }, [presenter, togglePresenter]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if ((e.key === "p" || e.key === "P") && !e.metaKey && !e.ctrlKey && !e.altKey && !["INPUT", "SELECT", "TEXTAREA"].includes(tag)) togglePresenter();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [togglePresenter]);
  useEffect(() => {
    if (!presenting) return;
    setPlaying(false);
    const day = new Date().getDay();
    const k = { h: 6 };
    const tw = gsap.to(k, {
      h: 22,
      duration: PRESENTER_S,
      ease: "none",
      onUpdate: () => setWhen({ isNow: false, day, hour: k.h }),
      onComplete: () => { setPresenting(false); backToNow(); },
    });
    return () => { tw.kill(); };
  }, [presenting]); // eslint-disable-line

  // — filters —
  const [filters, setFilters] = useState<Set<FilterId>>(() => new Set());
  const match = useMemo(() => matchingPlaces(filters, at, age), [filters, stateKey, age]); // eslint-disable-line
  const matchCount = match ? match.size : RESOURCE_IDS.length;
  const onFilters = (next: Set<FilterId>) => { setFilters(next); track("filter-toggle"); };
  useEffect(() => { if (match && match.size === 0) pipSay("Nothing matches that mix. Try fewer filters."); }, [match]);

  // — selection —
  const [selected, setSelected] = useState<BuildingId | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const select = useCallback((id: BuildingId | null) => {
    if (id) {
      opener.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
      track("building-select");
      visitPlace(id);
      blip(660);
    }
    setSelected(id);
  }, []);
  const closePanel = useCallback(() => {
    setSelected(null);
    const o = opener.current;
    opener.current = null;
    if (o && document.contains(o)) o.focus({ preventScroll: true });
  }, []);

  // Arriving from Help's "Show on the town": open that place.
  useEffect(() => {
    const p = params.get("place");
    if (isBuilding(p)) {
      select(p);
      setParams({}, { replace: true });
    }
  }, [params, select, setParams]);

  useEffect(() => { track("town-open"); }, []);
  // If the first frame is slow to arrive (a background tab, a busy device), show the controls anyway.
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  // — the hero title and the intro reveals —
  const hero = useRef<HTMLDivElement>(null);
  const filterRow = useRef<HTMLDivElement>(null);
  const timeRow = useRef<HTMLDivElement>(null);
  const [heroGone, setHeroGone] = useState(false);
  useLayoutEffect(() => {
    if (!show3D) return;
    if (!ready) { // hide the overlays until the town is drawn
      gsap.set([hero.current, filterRow.current, timeRow.current], { autoAlpha: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set(hero.current, { autoAlpha: 1 });
      const pieces = hero.current?.querySelectorAll("[data-piece]");
      if (pieces?.length) chars(pieces, reduced ? 0 : 0.6);
      gsap.fromTo(hero.current?.querySelector("[data-sub]") ?? [], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, delay: reduced ? 0 : 1.1 });
      if (filterRow.current) rise(filterRow.current, reduced ? 0 : INTRO.filters);
      if (timeRow.current) rise(timeRow.current, reduced ? 0 : INTRO.time);
      const bar = document.querySelector("[data-tabbar]");
      if (bar && !reduced) gsap.from(bar, { yPercent: 120, autoAlpha: 0, duration: 0.6, delay: INTRO.tabbar, ease: "back.out(1.4)", clearProps: "transform,opacity,visibility" });
    });
    return () => ctx.revert();
  }, [ready, show3D]); // eslint-disable-line

  useEffect(() => {
    if (!ready || heroGone) return;
    const hide = () => setHeroGone(true);
    const t = window.setTimeout(hide, HERO_HOLD_MS + 1200);
    window.addEventListener("pointermove", hide, { once: true });
    return () => { window.clearTimeout(t); window.removeEventListener("pointermove", hide); };
  }, [ready, heroGone]);

  const peaches = Math.min(stampCount, STAMP_TOTAL);
  // Give / Work / Go: each card turns on the matching filter.
  const pickTrack = (f: FilterId) => { setFilters(new Set([f])); ui.set({ filtersOpen: true }); track("filter-toggle"); setHeroGone(true); };
  const trackCards = (
    <ul className={css.tracks} role="list" aria-label="What do you want to do?">
      {([["give", "Give", "Places that take teen volunteers"], ["work", "Work", "Work permits, hour rules and first jobs"], ["go", "Go", "Free or cheap places to be"]] as const).map(([f, t, d]) => (
        <li key={f}>
          <button type="button" className={css.trackCard} data-track={f} onClick={() => pickTrack(f)}>
            <strong>{t}</strong>
            <span>{d}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  // Seniors (Grade 12) see the service-cord countdown on the home page.
  const cord = ALL.find((r) => r.id === "ahs-service-cord");
  const cordDays = cord?.deadline ? daysUntil(cord.deadline.date, now) : null;
  const cordCard = grade === 12 && cord?.deadline && cordDays !== null && (
    <button type="button" className={css.cord} onClick={() => select("fridge")}>
      <strong>{cordDays > 0 ? `${cordDays} ${cordDays === 1 ? "day" : "days"} to register` : cordDays === 0 ? "Register today" : "Registration date passed"}</strong>
      <span>AHS Service Cord · {cord.deadline.label.replace("Register for the ", "")} by {fmtDate(fromIso(cord.deadline.date))}</span>
    </button>
  );
  const panel = selected && <PlacePanel key={selected} id={selected} at={at} onClose={closePanel} />;

  const timeTravel = (
    <TimeTravel day={when.day} hour={shownHour} isNow={when.isNow} playing={playing || presenting} onDay={setDay} onHour={setHour} onNow={backToNow} onPlay={presenting ? togglePresenter : togglePlay} />
  );
  const stampChip = (
    <a className={css.stampChip} href="#/passport" onClick={(e) => { e.preventDefault(); go("/passport"); }} data-stamp-anchor aria-label={`My passport: ${stampCount} of ${STAMP_TOTAL} stamps`}>
      <PeachLogo width={26} height={26} /> <span>{stampCount} / {STAMP_TOTAL}</span>
    </a>
  );
  const filterBar = filtersOpen && (
    <div id="town-filters">
      <Filters active={filters} onChange={onFilters} count={`${matchCount} of 7 places match`} floating={show3D} extra={<AboutYou compact />} />
    </div>
  );

  if (!show3D) {
    return (
      <div className={`page ${css.page2d}`}>
        <div className={css.head2d}>
          <div>
            <h1 aria-label="Teen Town" tabIndex={-1}><Split text="Teen Town" /></h1>
            <p className={css.tagline}>Your town. Give. Work. Go.</p>
            <p className="lede">Alpharetta's guide for teens: where to volunteer, how to get your first job, and where to hang out. Log your hours and watch your town grow.</p>
          </div>
          {stampChip}
        </div>
        {trackCards}
        {cordCard}
        {failed && !mode2D && (
          <div className={`card ${css.notice}`} role="status">
            <p>The 3D town could not start on this device, so here is the flat town. Everything works the same.</p>
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setFailed(!hasWebGL())}>Try the 3D town again</button>
          </div>
        )}
        {filterBar}
        <Town2D states={states} at={at} match={match} selected={selected} onOpen={select} />
        <div className={css.timeDock} data-hide-on-sheet={selected ? "" : undefined}><div ref={timeRow}>{timeTravel}</div></div>
        {panel}
      </div>
    );
  }

  return (
    <div className={css.town}>
      <TownCanvas
        hour={shownHour}
        open={states}
        names={PLACE_NAMES}
        match={match}
        peaches={peaches}
        selected={selected}
        lite={lite}
        reduced={reduced}
        panelOpen={!!selected}
        growth={growth(volunteerHours)}
        onSelect={(id) => (id ? select(id) : closePanel())}
        onTree={() => go("/passport")}
        onPip={() => { track("pip-click"); blip(660); pipSay("__next"); }}
        onReady={() => setReady(true)}
        onFail={() => setFailed(true)}
        onSlow={() => setSlow(true)}
      />
      <div ref={hero} className={css.hero} data-gone={heroGone || !!selected || undefined}>
        <h1 aria-label="Teen Town" tabIndex={-1} className={css.heroTitle}><Split text="Teen Town" /></h1>
        <div data-sub>
          <p className={css.heroTag}>Your town. Give. Work. Go.</p>
          <p className={css.heroSub}>Alpharetta's guide for teens: where to volunteer, how to get your first job, and where to hang out. Log your hours and watch your town grow.</p>
          {trackCards}
        </div>
      </div>
      <div className={css.topRow}>
        <div ref={filterRow} className={css.filterSlot}>{filterBar}</div>
        <div className={css.rightCol}>
          {stampChip}
          {cordCard}
        </div>
      </div>
      {slow && (
        <div className={`card ${css.slow}`} role="status">
          <p>The town is running slowly on this device. The 2D town is lighter.</p>
          <div className={css.slowBtns}>
            <button type="button" className="btn btn--small" onClick={() => { settings.set({ mode2D: true }); track("mode-2d"); }}>Switch to the 2D town</button>
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setSlow(false)}>Keep 3D</button>
          </div>
        </div>
      )}
      <div className={css.timeDock} data-hide-on-sheet={selected ? "" : undefined}><div ref={timeRow}>{timeTravel}</div></div>
      {panel}
    </div>
  );
}
