// src/pages/Passport.tsx
// My passport: the Stamp Tree (a peach per stamp), the streak, the eighteen stamps and how to earn them.
// Progress lives only on this device; the streak restarts quietly and never scolds.
import { useEffect, useRef, useState } from "react";
import { Split } from "../components/Split";
import { Stamp } from "../components/Stamp";
import { PeachLogo } from "../components/Icons";
import { progress } from "../lib/store";
import { STAMP_TOTAL } from "../lib/types";
import { STAMPS, stampDates, streak, clearStampDates, validStamps, MILESTONES } from "../lib/stamps";
import { ui } from "../lib/ui";
import { fmtDate } from "../lib/dates";
import { usePageReveal } from "../lib/reveal";
import css from "./Passport.module.css";
import { me } from "../lib/me";

// Eighteen peach spots on the illustrated tree, in the order they grow.
const SPOTS: [number, number][] = [
  [150, 92], [104, 120], [196, 116], [128, 70], [176, 64], [84, 158], [216, 154], [150, 136], [118, 176], [184, 178], [62, 124], [238, 120],
  [150, 40], [104, 92], [198, 88], [70, 150], [230, 146], [150, 182],
];

function StampTreeArt({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 300 300" className={css.tree} role="img" aria-label={`The Stamp Tree with ${n} ${n === 1 ? "peach" : "peaches"}`}>
      <ellipse cx="150" cy="280" rx="110" ry="12" fill="#8CCB6B" stroke="#2B2118" strokeWidth="3" />
      <path d="M95 262h110l-8 20H103Z" fill="#D9D2C5" stroke="#2B2118" strokeWidth="3" strokeLinejoin="round" />
      <path d="M138 262c4-40 2-70-6-96l18 6 18-6c-8 26-10 56-6 96Z" fill="#8A5A33" stroke="#2B2118" strokeWidth="3" strokeLinejoin="round" />
      {[[150, 112, 82, "#5FB46F"], [92, 140, 52, "#3E8E5A"], [208, 136, 52, "#5FB46F"], [150, 62, 50, "#3E8E5A"], [150, 160, 50, "#5FB46F"]].map(([x, y, r, c], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={c as string} stroke="#2B2118" strokeWidth="3" />
      ))}
      {SPOTS.slice(0, n).map(([x, y], i) => (
        <g key={i} className={css.peach} style={{ animationDelay: `${i * 0.05}s` }}>
          <circle cx={x} cy={y} r="10.5" fill="#FF9A6B" stroke="#2B2118" strokeWidth="2.5" />
          <path d={`M${x} ${y - 12}c2-5 7-6 10-5-2 4-6 6-10 5Z`} fill="#3E8E5A" stroke="#2B2118" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}

const SEEN_KEY = "tt-stamps-seen";

export default function Passport() {
  const { stamps: rawStamps, days } = progress.use();
  const stamps = validStamps(rawStamps);
  const { celebrate } = ui.use();
  const name = me.use().name.trim();
  const dates = stampDates();
  const [confirming, setConfirming] = useState(false);
  const [waving, setWaving] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  usePageReveal(root);
  // Stamps earned since the passport was last opened slam in once.
  const [fresh] = useState(() => {
    let seen: string[] = [];
    try { seen = JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]") as string[]; } catch { /* ignore */ }
    return new Set(stamps.filter((s) => !seen.includes(s)));
  });
  useEffect(() => {
    try { sessionStorage.setItem(SEEN_KEY, JSON.stringify(stamps)); } catch { /* ignore */ }
  }, [rawStamps]); // eslint-disable-line
  useEffect(() => {
    if (!celebrate) return;
    setWaving(true);
    const t = window.setTimeout(() => setWaving(false), 1600);
    return () => window.clearTimeout(t);
  }, [celebrate]);

  const n = stamps.length;
  const s = streak(days);
  const nextGoal = MILESTONES.find((m) => m > n);

  return (
    <div className="page" ref={root}>
      <div className="page-head">
        <h1 aria-label="My passport"><Split text="My passport" /></h1>
        <p className="lede">{name ? `${name}, volunteer` : "Volunteer"}, work and explore to collect stamps. Each one grows a peach on the Stamp Tree.</p>
      </div>

      <section className={`card ${css.hero}`} aria-labelledby="tree-title" data-rise>
        <StampTreeArt n={Math.min(n, STAMP_TOTAL)} />
        <div className={css.heroText}>
          <h2 id="tree-title">{n} of {STAMP_TOTAL} stamps</h2>
          <div className={css.meter} aria-hidden="true"><span style={{ width: `${(n / STAMP_TOTAL) * 100}%` }} /></div>
          {s > 0 && <p className={css.streak}>{s === 1 ? "You're here today." : `${s} days in a row.`}</p>}
          <p className="muted">{nextGoal ? `${nextGoal - n} more for the next peach party.` : "Every stamp collected. The tree is full."}</p>
          <div className={css.pip} data-wave={waving || undefined} aria-hidden="true"><PeachLogo width={64} height={64} /></div>
        </div>
      </section>

      <section aria-labelledby="stamps-title" className={css.stampsSection}>
        <h2 id="stamps-title">Stamps</h2>
        {(["Give", "Work", "Go", "School"] as const).map((group) => (
          <div key={group} className={css.group}>
            <h3 className={css.groupTitle}>{group}</h3>
            <ul className={css.grid} role="list">
              {STAMPS.filter((s) => s.group === group).map((def) => {
                const earned = stamps.includes(def.id);
                const d = dates[def.id];
                return (
                  <li key={def.id} data-rise>
                    <Stamp def={def} earned={earned} date={d ? fmtDate(new Date(d)) : null} animate={earned && fresh.has(def.id)} />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <section className={css.privacy} data-rise>
        <p>Your stamps live only on this device. We never see them.</p>
        {!confirming ? (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setConfirming(true)}>Clear my progress</button>
        ) : (
          <div className={css.confirm} role="alertdialog" aria-labelledby="confirm-text">
            <p id="confirm-text"><strong>Clear all stamps, saved places and your lunch plan?</strong> This can't be undone.</p>
            <div className={css.confirmBtns}>
              <button type="button" className="btn btn--small" onClick={() => { progress.reset(); clearStampDates(); setConfirming(false); }}>Yes, clear it</button>
              <button type="button" className="btn btn--ghost btn--small" autoFocus onClick={() => setConfirming(false)}>Keep my progress</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
