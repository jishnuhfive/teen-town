// src/components/TimeTravel.tsx
// Time travel: pick a day and an hour to see who is open then. Play runs the clock forward; Now comes back.
import { DAYS } from "../lib/dates";
import { IconClock, IconPause, IconPlay } from "./Icons";
import css from "./TimeTravel.module.css";

function fmtClock(hour: number) {
  const q = Math.round(hour * 4) / 4;
  const h = Math.floor(q) % 24;
  const m = Math.round((q - Math.floor(q)) * 60);
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

type Props = {
  day: number; // 0 = Sunday
  hour: number; // 0–24
  isNow: boolean;
  playing: boolean;
  onDay: (d: number) => void;
  onHour: (h: number) => void;
  onNow: () => void;
  onPlay: () => void;
};

export function TimeTravel(p: Props) {
  const label = `${DAYS[p.day]} ${fmtClock(p.hour)}`;
  return (
    <div className={css.root} role="group" aria-label="Time travel: see who is open at another time" data-time-pill>
      <button type="button" className={css.play} onClick={p.onPlay} aria-label={p.playing ? "Pause time travel" : "Play time travel"}>
        {p.playing ? <IconPause /> : <IconPlay />}
      </button>
      <label className={css.day}>
        <span className="visually-hidden">Day</span>
        <select value={p.day} onChange={(e) => p.onDay(Number(e.target.value))}>
          {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
        </select>
      </label>
      <label className={css.slider}>
        <span className="visually-hidden">Time of day</span>
        <input
          type="range"
          min={0}
          max={24}
          step={0.25}
          value={Math.round(p.hour * 4) / 4}
          aria-valuetext={label}
          onChange={(e) => p.onHour(Number(e.target.value))}
        />
      </label>
      <output className={css.out} aria-live="off">
        {!p.isNow && <span className={css.badge}><IconClock /> Time travel</span>}
        <span className={css.label}>{label}</span>
      </output>
      <button type="button" className={css.now} onClick={p.onNow} aria-pressed={p.isNow}>Now</button>
    </div>
  );
}
