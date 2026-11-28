// src/components/TownCanvas.tsx
import { useEffect, useRef } from "react";
import { createTownController, type TownController } from "../lib/three/controller";
import { BUILDING_IDS, isLandmark, type BuildingId, type OpenState } from "../lib/types";
import { IconFlag } from "./Icons";
import css from "./TownCanvas.module.css";

type Props = {
  hour: number; // 0–24, the time shown in the town
  open: Partial<Record<BuildingId, OpenState>>;
  names: Record<BuildingId, string>;
  match: ReadonlySet<BuildingId> | null; // null = no filter active
  peaches: number; // stamps collected, 0–12
  selected: BuildingId | null;
  lite: boolean;
  reduced: boolean;
  onSelect: (id: BuildingId | null) => void;
  onTree: () => void;
  onPip: () => void;
  onReady: () => void;
  onFail: () => void; // WebGL is missing, or the device is too slow: switch to the 2D town
  onSlow?: () => void; // the device is struggling: offer the 2D town (falls back to onFail)
  panelOpen?: boolean; // the info panel is open: shift the town left on wide screens
  growth?: number; // 0–1: how much the Stamp Tree has grown with volunteer hours
};

const STATUS: Record<OpenState, string> = { open: "open now", closed: "closed now", unknown: "" };
const SHORT: Record<OpenState, string> = { open: "Open", closed: "Closed", unknown: "" };

export function TownCanvas(p: Props) {
  const host = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const ctl = useRef<TownController | null>(null);
  const labels = useRef<Partial<Record<BuildingId, HTMLButtonElement | null>>>({});
  const latest = useRef(p);
  useEffect(() => { latest.current = p; });

  // Create the controller once (StrictMode runs this twice in development: dispose cleans up the first).
  useEffect(() => {
    const el = host.current!;
    const skyEl = sky.current!;
    let c: TownController;
    try {
      c = createTownController(
        el,
        {
          onSelect: (id) => latest.current.onSelect(id),
          onHover: () => {},
          onTree: () => latest.current.onTree(),
          onPip: () => latest.current.onPip(),
          onReady: () => latest.current.onReady(),
          onSlow: () => (latest.current.onSlow ?? latest.current.onFail)(),
          onSky: (s) => {
            skyEl.style.setProperty("--sky-top", s.top);
            skyEl.style.setProperty("--sky-bottom", s.bottom);
            skyEl.style.setProperty("--stars", String(s.stars));
          },
          // Write straight to the DOM: React must not re-render 30 times a second.
          onLabels: (pos) => {
            for (const id of BUILDING_IDS) {
              const b = labels.current[id];
              if (!b) continue;
              const L = pos[id];
              b.style.transform = `translate(${L.x}px, ${L.y}px) translate(-50%, -100%)`;
              b.style.opacity = L.visible ? "1" : "0";
              b.style.pointerEvents = L.visible ? "auto" : "none";
            }
          },
        },
        { lite: latest.current.lite, reduced: latest.current.reduced },
      );
    } catch (e) {
      console.error("Teen Town: WebGL failed", e);
      latest.current.onFail();
      return;
    }
    ctl.current = c;
    return () => {
      c.dispose();
      ctl.current = null;
    };
  }, []);

  useEffect(() => ctl.current?.setTime(p.hour), [p.hour]);
  useEffect(() => ctl.current?.setOpen(p.open), [p.open]);
  useEffect(() => ctl.current?.setMatch(p.match), [p.match]);
  useEffect(() => ctl.current?.setPeaches(p.peaches), [p.peaches]);
  useEffect(() => ctl.current?.setReduced(p.reduced), [p.reduced]);
  useEffect(() => ctl.current?.setPanelOpen(!!p.panelOpen), [p.panelOpen]);
  useEffect(() => ctl.current?.setGrowth(p.growth ?? 0), [p.growth]);

  // ?stats=1: a small corner readout of draw calls and triangles, for checking the performance budget.
  const statsEl = useRef<HTMLOutputElement>(null);
  const showStats = /[?&]stats=1\b/.test(window.location.search + window.location.hash);
  useEffect(() => {
    if (!showStats) return;
    const t = window.setInterval(() => {
      const s = ctl.current?.stats();
      if (s && statsEl.current) statsEl.current.textContent = `${s.calls} draw calls · ${(s.triangles / 1000).toFixed(0)}k triangles`;
    }, 500);
    return () => window.clearInterval(t);
  }, [showStats]);
  useEffect(() => {
    if (p.selected) ctl.current?.select(p.selected);
    else ctl.current?.resetView();
  }, [p.selected]);

  return (
    <div className={css.root}>
      <div ref={sky} className={css.sky}>
        <div className={css.stars} />
      </div>
      <div ref={host} className={css.host} role="img" aria-label="A small floating town with twelve Alpharetta places to volunteer, work and hang out. Use the list of places, or the 2D version, to explore without the 3D view." />
      <div className={css.tiltTop} aria-hidden="true" />
      <div className={css.tiltBottom} aria-hidden="true" />
      {showStats && <output ref={statsEl} className={css.stats} aria-hidden="true" />}
      <nav aria-label="Places in Teen Town" className={css.labels}>
        {BUILDING_IDS.map((id) => {
          // Landmarks are not services: they say "Landmark" with a flag, never an open/closed dot.
          const landmark = isLandmark(id);
          const state = p.open[id] ?? "unknown";
          return (
            <button
              key={id}
              ref={(el) => { labels.current[id] = el; }}
              className={css.label}
              data-state={landmark ? "landmark" : state}
              aria-pressed={p.selected === id}
              aria-label={landmark ? `${p.names[id]} Landmark` : SHORT[state] ? `${p.names[id]} ${SHORT[state]}` : p.names[id]}
              onClick={() => p.onSelect(p.selected === id ? null : id)}
            >
              {landmark ? <IconFlag className={css.flag} aria-hidden="true" /> : state !== "unknown" && <span className={css.dot} aria-hidden="true" />}
              {p.names[id]}
              {(landmark || SHORT[state]) && " "}
              {(landmark || SHORT[state]) && <span className={css.status}>{landmark ? "Landmark" : SHORT[state]}</span>}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
