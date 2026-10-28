// src/components/ResourceCard.tsx
// One resource: what it is, what you'll find, hours, contact, "Before you go", the source line and actions.
// Every field can be null; a missing fact is said plainly, never guessed.
import { useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import type { Resource } from "../data/resources";
import { fmt12, isOpenAt, nextChange, type Hours } from "../lib/hours";
import { checks, freshness, STATUS_TEXT } from "../lib/places";
import { progress } from "../lib/store";
import { earn } from "../lib/stamps";
import { track } from "../lib/track";
import { printElement } from "../lib/print";
import { isReduced } from "../lib/motion";
import { blip } from "../lib/audio";
import { DAYS } from "../lib/dates";
import { PLACES } from "../data/places";
import { IconHeart, IconLink, IconMap, IconPhone, IconPrint } from "./Icons";
import css from "./ResourceCard.module.css";

function dayRange(days: number[]) {
  const s = [...days].sort((a, b) => a - b);
  const contiguous = s.every((d, i) => i === 0 || d === s[i - 1]! + 1);
  if (s.length > 2 && contiguous) return `${DAYS[s[0]!]}–${DAYS[s[s.length - 1]!]}`;
  return s.map((d) => DAYS[d]).join(", ");
}

function HoursTable({ hours }: { hours: NonNullable<Hours> }) {
  return (
    <table className={css.hours}>
      <caption className="visually-hidden">Opening hours</caption>
      <tbody>
        {hours.map((h, i) => (
          <tr key={i}>
            <th scope="row">{dayRange(h.days)}</th>
            <td>{fmt12(h.open)} – {fmt12(h.close)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const TAGS: { key: "free" | "kidFriendly" | "veg" | "noId"; yes: string; no: string }[] = [
  { key: "free", yes: "Free", no: "Not free" },
  { key: "kidFriendly", yes: "Kid-friendly", no: "Not for kids" },
  { key: "veg", yes: "Vegetarian options", no: "No vegetarian options" },
  { key: "noId", yes: "No ID needed", no: "ID needed" },
];

type Props = { r: Resource; at: Date; headingLevel?: 2 | 3; showOnTown?: boolean };

export function ResourceCard({ r, at, headingLevel = 2, showOnTown }: Props) {
  const root = useRef<HTMLElement>(null);
  const heart = useRef<HTMLSpanElement>(null);
  const saved = progress.use().saved.includes(r.id);
  const done = checks.use().done;
  const fresh = freshness(r);
  const state = isOpenAt(r.hours, at);
  const next = nextChange(r.hours, at);
  const H = (headingLevel === 2 ? "h2" : "h3") as "h2";

  const toggleSave = () => {
    progress.set((s) => ({ saved: saved ? s.saved.filter((x) => x !== r.id) : [...s.saved, r.id] }));
    if (!saved) {
      track("save");
      earn("save");
      blip(660);
      if (heart.current && !isReduced()) gsap.fromTo(heart.current, { scale: 1 }, { keyframes: [{ scale: 1.3, duration: 0.12 }, { scale: 1, duration: 0.12 }] });
    }
  };
  const print = () => {
    track("print");
    earn("print");
    printElement(root.current);
  };

  const tags = TAGS.filter((t) => r[t.key] !== null);
  const field = (label: string, value: ReactNode) => (
    <div className={css.field}><dt>{label}</dt><dd>{value}</dd></div>
  );

  return (
    <article ref={root} className={`card ${css.card}`} aria-labelledby={`res-${r.id}`} data-rise>
      <div className="print-only">
        <p><strong>Table Town</strong> · {PLACES[r.place].name}</p>
      </div>
      <header className={css.head}>
        <div>
          <H id={`res-${r.id}`} className={css.name}>{r.name}</H>
          <p className={css.org}>{r.org}</p>
        </div>
        {r.placeholder && <span className="badge badge--sample">Sample entry</span>}
      </header>

      <p>{r.summary}</p>

      {r.offers.length > 0 && (
        <section className={css.block} aria-label="What you'll find">
          <h3 className={css.sub}>What you'll find</h3>
          <ul className={css.list}>{r.offers.map((o) => <li key={o}>{o}</li>)}</ul>
        </section>
      )}

      {tags.length > 0 && (
        <ul className={css.tags} role="list" aria-label="Details">
          {tags.map((t) => (
            <li key={t.key} className={`badge ${r[t.key] ? "badge--open" : "badge--closed"}`}>{r[t.key] ? t.yes : t.no}</li>
          ))}
        </ul>
      )}

      <section className={css.block} aria-label="Hours">
        <h3 className={css.sub}>Hours</h3>
        {r.hours ? (
          <>
            <p className={css.state}>
              <span className={`badge badge--${state}`}>{STATUS_TEXT[state]}</span>
              {next && <span className="small">{next}</span>}
            </p>
            <HoursTable hours={r.hours} />
          </>
        ) : (
          <p><span className="badge badge--unknown">Hours not verified yet — call ahead</span></p>
        )}
        {r.hoursNote && <p className="small muted">{r.hoursNote}</p>}
      </section>

      <dl className={css.contact}>
        {field("Address", r.address ? <>{r.address}</> : <span className="muted">Not verified yet — call ahead</span>)}
        {field("Phone", r.phone ? <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}><IconPhone /> {r.phone}</a> : <span className="muted">Not verified yet</span>)}
        {field("Website", r.website ? <a href={r.website} rel="noopener noreferrer" target="_blank"><IconLink /> {r.website}</a> : <span className="muted">Not added yet</span>)}
      </dl>

      {(r.bring.length > 0 || r.expect.length > 0) && (
        <section className={css.block} aria-label="Before you go">
          <h3 className={css.sub}>Before you go</h3>
          {r.bring.length > 0 && (
            <fieldset className={css.checks}>
              <legend className="small muted">Things to bring</legend>
              {r.bring.map((b) => {
                const key = `${r.id}:${b}`;
                return (
                  <label key={b} className={css.check}>
                    <input type="checkbox" checked={!!done[key]} onChange={(e) => checks.set((s) => ({ done: { ...s.done, [key]: e.target.checked } }))} />
                    <span>{b}</span>
                  </label>
                );
              })}
            </fieldset>
          )}
          {r.expect.length > 0 && (
            <>
              <h4 className={css.sub4}>What to expect</h4>
              <ul className={css.list}>{r.expect.map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          )}
        </section>
      )}

      <p className={css.source}>
        Source: {r.source.label}
        {r.source.url && <> (<a href={r.source.url} rel="noopener noreferrer" target="_blank">{r.source.url}</a>)</>}
        {" · "}
        <span className={`badge ${fresh.kind === "fresh" ? "badge--open" : fresh.kind === "stale" ? "badge--closed" : "badge--unknown"}`}>{fresh.text}</span>
      </p>

      <div className={css.actions} data-no-print>
        <button type="button" className="btn btn--ghost btn--small" aria-pressed={saved} onClick={toggleSave}>
          <span ref={heart} className={css.heart} data-on={saved}><IconHeart filled={saved} /></span>
          {saved ? "Saved" : "Save"}
        </button>
        {r.address && (
          <a className="btn btn--ghost btn--small" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.address)}`} target="_blank" rel="noopener noreferrer">
            <IconMap /> Directions
          </a>
        )}
        <button type="button" className="btn btn--ghost btn--small" onClick={print}><IconPrint /> Print sheet</button>
        {showOnTown && (
          <Link className="btn btn--sun btn--small" to={`/?place=${r.place}`}>Show on the town</Link>
        )}
      </div>
    </article>
  );
}
