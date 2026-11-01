// src/components/ResourceCard.tsx
// One resource: what it is, what you'll find, hours, contact, "Before you go", the source line and actions.
// Every field can be null; a missing fact is said plainly, never guessed.
import { useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { NOTICES, type Resource } from "../data/resources";
import { fmt12, type Hours, type Season } from "../lib/hours";
import { checks, freshness, resourceNext, resourceState, STATUS_TEXT } from "../lib/places";
import { progress } from "../lib/store";
import { earn } from "../lib/stamps";
import { track } from "../lib/track";
import { printElement } from "../lib/print";
import { isReduced } from "../lib/motion";
import { blip } from "../lib/audio";
import { DAYS, fmtDate, fromIso } from "../lib/dates";
import { PLACES } from "../data/places";
import { IconFlag, IconHeart, IconLink, IconPhone, IconPrint } from "./Icons";
import { MapPreview } from "./MapPreview";
import { me } from "../lib/me";
import { daysUntil } from "../lib/hoursLog";
import css from "./ResourceCard.module.css";

function dayRange(days: number[]) {
  const s = [...days].sort((a, b) => a - b);
  const contiguous = s.every((d, i) => i === 0 || d === s[i - 1]! + 1);
  if (s.length > 2 && contiguous) return `${DAYS[s[0]!]}–${DAYS[s[s.length - 1]!]}`;
  return s.map((d) => DAYS[d]).join(", ");
}

const NTH = ["", "1st", "2nd", "3rd", "4th", "5th"];
const TRACK_LABEL = { give: "Volunteer", work: "Work", go: "Hang out", school: "School" } as const;

function HoursTable({ hours, season }: { hours: NonNullable<Hours>; season?: Season }) {
  return (
    <>
      <table className={css.hours}>
        <caption className="visually-hidden">Opening hours</caption>
        <tbody>
          {hours.map((h, i) => (
            <tr key={i}>
              <th scope="row">{h.nth ? `${NTH[h.nth]} ${dayRange(h.days)} of the month` : dayRange(h.days)}</th>
              <td>{fmt12(h.open)} – {fmt12(h.close)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {season && (
        <p className="small muted">
          Season: {fmtDate(fromIso(season.from))} to {fmtDate(fromIso(season.to))}
          {season.except?.length ? ` (closed ${season.except.map((d) => fmtDate(fromIso(d))).join(", ")})` : ""}.
        </p>
      )}
    </>
  );
}

const webHref = (w: string) => (/^https?:\/\//.test(w) ? w : `https://${w}`);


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
  const landmark = r.kind === "landmark";
  const guide = r.kind === "guide";
  const { age } = me.use();
  const teenRole = r.track.includes("give") || r.track.includes("work");
  const ageBadge =
    typeof r.minAge === "number"
      ? age === null
        ? { cls: "badge--info", text: `Ages ${r.minAge}+` }
        : age >= r.minAge
          ? { cls: "badge--open", text: `You can · ${r.minAge}+` }
          : { cls: "badge--closed", text: `Not yet · ${r.minAge}+` }
      : teenRole ? { cls: "badge--unknown", text: "Age not listed — ask" } : null;
  const days = r.deadline ? daysUntil(r.deadline.date, new Date()) : null;
  const state = resourceState(r, at);
  const next = resourceNext(r, at);
  const mapQuery = r.address ?? r.mapQuery ?? null;
  const H = (headingLevel === 2 ? "h2" : "h3") as "h2";

  const toggleSave = () => {
    progress.set((s) => ({ saved: saved ? s.saved.filter((x) => x !== r.id) : [...s.saved, r.id] }));
    if (!saved) {
      track("save");
      if (progress.get().saved.length >= 3) earn("saved-3");
      blip(660);
      if (heart.current && !isReduced()) gsap.fromTo(heart.current, { scale: 1 }, { keyframes: [{ scale: 1.3, duration: 0.12 }, { scale: 1, duration: 0.12 }] });
    }
  };
  const print = () => {
    track("print");
    earn("print-sheet");
    printElement(root.current);
  };

  const tags = TAGS.filter((t) => r[t.key] !== null);
  const field = (label: string, value: ReactNode) => (
    <div className={css.field}><dt>{label}</dt><dd>{value}</dd></div>
  );

  return (
    <article ref={root} className={`card ${css.card}`} aria-labelledby={`res-${r.id}`} data-rise>
      <div className="print-only">
        <p><strong>Teen Town</strong> · {PLACES[r.place].name}</p>
      </div>
      <header className={css.head}>
        <div>
          <H id={`res-${r.id}`} className={css.name}>{r.name}</H>
          <p className={css.org}>{r.org}</p>
        </div>
        {r.placeholder && <span className="badge badge--sample">Sample entry</span>}
        {landmark && <span className="badge badge--sun"><IconFlag /> Landmark</span>}
      </header>

      {NOTICES[r.id] && <p className={css.notice} role="note">{NOTICES[r.id]}</p>}

      <ul className={css.tags} role="list" aria-label="For">
        {r.track.map((t) => <li key={t} className={css.track} data-track={t}>{TRACK_LABEL[t]}</li>)}
        {ageBadge && <li className={`badge ${ageBadge.cls}`}>{ageBadge.text}</li>}
        {r.needsParent && <li className="badge badge--sun">Parent signs if you're under 18</li>}
      </ul>
      {r.ageNote && <p className="small muted">{r.ageNote}</p>}

      <p>{r.summary}</p>

      {r.deadline && days !== null && (
        <p className={css.deadline}>
          <strong>{r.deadline.label}:</strong> by {fmtDate(fromIso(r.deadline.date))}
          {days > 0 ? ` (${days} ${days === 1 ? "day" : "days"} left)` : days === 0 ? " (today)" : " (the date has passed)"}
        </p>
      )}

      {r.offers.length > 0 && (
        <section className={css.block} aria-label={guide ? "Steps and rules" : "What you'll find"}>
          <h3 className={css.sub}>{guide ? "Steps and rules" : "What you'll find"}</h3>
          {guide ? (
            <ol className={css.list}>{r.offers.map((o) => <li key={o}>{o.replace(/^\d+\.\s*/, "")}</li>)}</ol>
          ) : (
            <ul className={css.list}>{r.offers.map((o) => <li key={o}>{o}</li>)}</ul>
          )}
        </section>
      )}

      {r.signup && r.signup.length > 0 && (
        <div className={css.signup} data-no-print>
          {r.signup.map((s) => (
            <a key={s.url} className="btn btn--sun btn--small" href={s.url} target="_blank" rel="noopener noreferrer">Sign up: {s.label}</a>
          ))}
        </div>
      )}

      {tags.length > 0 && (
        <ul className={css.tags} role="list" aria-label="Details">
          {tags.map((t) => (
            <li key={t.key} className={`badge ${r[t.key] ? "badge--open" : "badge--closed"}`}>{r[t.key] ? t.yes : t.no}</li>
          ))}
        </ul>
      )}

      {r.facts && r.facts.length > 0 && (
        <section className={css.block} aria-label="Did you know?">
          <h3 className={css.sub}>Did you know?</h3>
          <ul className={css.list}>{r.facts.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
      )}

      {!landmark && !guide && (
        <section className={css.block} aria-label="Hours">
          <h3 className={css.sub}>Hours</h3>
          {r.hours && r.hoursConfirmed ? (
            <>
              <p className={css.state}>
                <span className={`badge badge--${state}`}>{STATUS_TEXT[state]}</span>
                {next && <span className="small">{next === "Closed for the season" ? "Closed for the season. Returns in spring; dates not posted yet." : next}</span>}
              </p>
              <HoursTable hours={r.hours} season={r.season} />
            </>
          ) : r.hours ? (
            <>
              <p className={css.state}><span className="badge badge--unknown">Unverified</span></p>
              <p className="small">Hours from {r.source.label}, not confirmed by our team yet. Call ahead.</p>
              <HoursTable hours={r.hours} season={r.season} />
            </>
          ) : (
            <p><span className="badge badge--unknown">Hours not confirmed yet — call ahead</span></p>
          )}
          {r.hoursNote && <p className="small muted">{r.hoursNote}</p>}
        </section>
      )}
      {landmark && r.hoursNote && <p className="small muted">{r.hoursNote}</p>}

      <dl className={css.contact}>
        {field("Address", r.address ? <>{r.address}</> : <span className="muted">{r.mapQuery ? `Search maps for "${r.mapQuery}"` : "Not confirmed yet — call ahead"}</span>)}
        {field("Phone", r.phone ? <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}><IconPhone /> {r.phone}</a> : <span className="muted">Not listed</span>)}
        {r.email && field("Email", <a href={`mailto:${r.email}`}>{r.email}</a>)}
        {field("Website", r.website ? <a href={webHref(r.website)} rel="noopener noreferrer" target="_blank"><IconLink /> {r.website}</a> : <span className="muted">Not listed</span>)}
      </dl>

      {!landmark && (r.bring.length > 0 || r.expect.length > 0) && (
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
        Read from {r.source.label}{r.source.read ? ` on ${fmtDate(fromIso(r.source.read))}` : ""}
        {r.source.url && <> · <a href={r.source.url} rel="noopener noreferrer" target="_blank" className={css.url}>{r.source.url}</a></>}
        {" · "}
        <span className={`badge ${fresh.kind === "fresh" ? "badge--open" : fresh.kind === "stale" ? "badge--closed" : "badge--unknown"}`}>{fresh.text}</span>
      </p>

      {r.kind !== "guide" && mapQuery && (
        <section className={css.block} aria-label="Map">
          <h3 className={css.sub}>Map</h3>
          <MapPreview place={{ name: r.name, address: r.address, mapQuery: r.mapQuery }} phone={r.phone} />
        </section>
      )}

      <div className={css.actions} data-no-print>
        <button type="button" className="btn btn--ghost btn--small" aria-pressed={saved} onClick={toggleSave}>
          <span ref={heart} className={css.heart} data-on={saved}><IconHeart filled={saved} /></span>
          {saved ? "Saved" : "Save"}
        </button>
        <button type="button" className="btn btn--ghost btn--small" onClick={print}><IconPrint /> Print sheet</button>
        {showOnTown && (
          <Link className="btn btn--sun btn--small" to={`/?place=${r.place}`}>Show on the town</Link>
        )}
      </div>
    </article>
  );
}
