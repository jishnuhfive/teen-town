// src/pages/Help.tsx
// The directory: search, the same filter chips as the town, every resource grouped by place,
// and a "Suggest a place" form that validates kindly and never pretends to send anything.
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Split } from "../components/Split";
import { Filters } from "../components/Filters";
import { ResourceCard } from "../components/ResourceCard";
import { BuildingGlyph, IconSearch } from "../components/Icons";
import { PLACES } from "../data/places";
import { LANDMARK_IDS, RESOURCE_IDS, type BuildingId } from "../lib/types";
import { ALL, SERVICES, resourceMatches, type FilterId } from "../lib/places";
import { track } from "../lib/track";
import { usePageReveal } from "../lib/reveal";
import css from "./Help.module.css";

const NOTE_MAX = 200;
const DRAFT_KEY = "tt-suggest-draft";
type Draft = { name: string; type: BuildingId | ""; website: string; note: string };
const EMPTY: Draft = { name: "", type: "", website: "", note: "" };

function readDraft(): Draft {
  try { return { ...EMPTY, ...(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "{}") as Partial<Draft>) }; } catch { return EMPTY; }
}

function validate(d: Draft) {
  const e: Partial<Record<keyof Draft, string>> = {};
  if (!d.name.trim()) e.name = "Please write the name of the place.";
  if (d.website.trim()) {
    try {
      const u = new URL(d.website.trim());
      if (!/^https?:$/.test(u.protocol)) throw new Error();
    } catch {
      e.website = "Please write the full web address, starting with https://";
    }
  }
  if (d.note.length > NOTE_MAX) e.note = `Please keep the note to ${NOTE_MAX} characters or fewer.`;
  return e;
}

function SuggestForm() {
  const [d, setD] = useState<Draft>(readDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [sent, setSent] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const refs = { name: useRef<HTMLInputElement>(null), website: useRef<HTMLInputElement>(null), note: useRef<HTMLTextAreaElement>(null) };

  useEffect(() => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch { /* keep going without a draft */ }
  }, [d]);

  const set = (k: keyof Draft, v: string) => {
    setD((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: validate({ ...d, [k]: v })[k] }));
  };
  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate(d);
    setErrors(e);
    const first = (Object.keys(e) as (keyof Draft)[])[0];
    if (first) {
      summary.current?.focus();
      return;
    }
    setSent(true);
    setD(EMPTY);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  };
  const errList = Object.entries(errors).filter(([, v]) => v) as [keyof Draft, string][];
  const desc = (k: keyof Draft, hint?: string) => [hint && `${k}-hint`, errors[k] && `${k}-err`].filter(Boolean).join(" ") || undefined;

  if (sent) {
    return (
      <div className={`card ${css.form}`} role="status">
        <h3>Thank you.</h3>
        <p>In a real launch this goes to a human, who checks it before it appears.</p>
        <button type="button" className="btn btn--ghost btn--small" onClick={() => setSent(false)}>Suggest another place</button>
      </div>
    );
  }
  return (
    <form className={`card ${css.form}`} onSubmit={submit} noValidate aria-labelledby="suggest-title">
      <div ref={summary} tabIndex={-1} aria-live="assertive" className={css.summary} data-show={errList.length > 0 || undefined}>
        {errList.length > 0 && (
          <>
            <p><strong>Please fix {errList.length === 1 ? "this" : `these ${errList.length} things`}:</strong></p>
            <ul>{errList.map(([k, v]) => <li key={k}><a href={`#f-${k}`} onClick={(e) => { e.preventDefault(); document.getElementById(`f-${k}`)?.focus(); }}>{v}</a></li>)}</ul>
          </>
        )}
      </div>
      <div>
        <label className="label" htmlFor="f-name">Name of the place (needed)</label>
        <input ref={refs.name} id="f-name" className="input" required autoComplete="organization" value={d.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={desc("name")} />
        {errors.name && <p id="name-err" className="field-error">{errors.name}</p>}
      </div>
      <div>
        <label className="label" htmlFor="f-type">What kind of place is it?</label>
        <select id="f-type" className="select" value={d.type} onChange={(e) => set("type", e.target.value)}>
          <option value="">Not sure</option>
          {RESOURCE_IDS.map((id) => <option key={id} value={id}>{PLACES[id].name}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="f-website">Website (if it has one)</label>
        <input ref={refs.website} id="f-website" className="input" type="url" inputMode="url" autoComplete="url" placeholder="https://" value={d.website} onChange={(e) => set("website", e.target.value)} aria-invalid={!!errors.website} aria-describedby={desc("website")} />
        {errors.website && <p id="website-err" className="field-error">{errors.website}</p>}
      </div>
      <div>
        <label className="label" htmlFor="f-note">A short note (if you like)</label>
        <textarea ref={refs.note} id="f-note" className="textarea" value={d.note} onChange={(e) => set("note", e.target.value)} aria-invalid={!!errors.note} aria-describedby={desc("note", "hint")} />
        <p id="note-hint" className="small muted">{d.note.length} of {NOTE_MAX} characters. Please don't include names, phone numbers or anything private.</p>
        {errors.note && <p id="note-err" className="field-error">{errors.note}</p>}
      </div>
      <p className="small muted">Your draft stays on this device until you send it. Nothing is sent anywhere in this student demo.</p>
      <button type="submit" className="btn">Suggest this place</button>
    </form>
  );
}

export default function Help() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Set<FilterId>>(() => new Set());
  const [now, setNow] = useState(() => new Date());
  const root = useRef<HTMLDivElement>(null);
  usePageReveal(root);
  // "Open now" badges refresh every minute.
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  const q = query.trim().toLowerCase();
  const matchesText = (r: (typeof ALL)[number]) => !q || [r.name, r.org, r.summary, PLACES[r.place].name, ...r.offers, ...(r.facts ?? [])].join(" ").toLowerCase().includes(q);
  // Filters are about services; landmarks are listed after them and only follow the search box.
  const results = useMemo(() => SERVICES.filter((r) => resourceMatches(r, filters, now)).filter(matchesText), [filters, now, q]); // eslint-disable-line
  const landmarks = useMemo(() => ALL.filter((r) => r.kind === "landmark").filter(matchesText), [q]); // eslint-disable-line
  const places = RESOURCE_IDS.filter((id) => results.some((r) => r.place === id));
  const landmarkPlaces = LANDMARK_IDS.filter((id) => landmarks.some((r) => r.place === id));

  return (
    <div className="page" ref={root}>
      <div className="page-head">
        <h1 aria-label="Find help"><Split text="Find help" /></h1>
        <p className="lede">Every place in Table Town, in one list. Places we haven't checked yet say so: please call ahead.</p>
      </div>

      <div className={css.tools} data-rise>
        <label className={css.search}>
          <span className="visually-hidden">Search places and help</span>
          <IconSearch aria-hidden="true" />
          <input className="input" type="search" placeholder="Search (for example, groceries or SNAP)" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <Filters active={filters} onChange={(f) => { setFilters(f); track("filter-toggle"); }} count={`${results.length} of ${SERVICES.length} listings match`} />
      </div>

      {places.length === 0 && landmarkPlaces.length === 0 && (
        <p className={css.none} role="status">Nothing matches that. Try fewer filters or another word.</p>
      )}
      {places.map((id) => (
        <section key={id} className={css.group} aria-labelledby={`h-${id}`}>
          <div className={css.groupHead} data-rise>
            <BuildingGlyph id={id} size={52} />
            <div>
              <h2 id={`h-${id}`}>{PLACES[id].name}</h2>
              <p className="muted">{PLACES[id].blurb}</p>
            </div>
          </div>
          <div className={css.grid}>
            {results.filter((r) => r.place === id).map((r) => <ResourceCard key={r.id} r={r} at={now} headingLevel={3} showOnTown />)}
          </div>
        </section>
      ))}

      {landmarkPlaces.length > 0 && (
        <section className={css.group} aria-labelledby="around-alpharetta">
          <h2 id="around-alpharetta">Around Alpharetta</h2>
          <p className="muted">Landmarks everyone in Alpharetta knows. They are not services, so they have no hours here.</p>
          {landmarkPlaces.map((id) => (
            <div key={id} className={css.group}>
              <div className={css.groupHead} data-rise>
                <BuildingGlyph id={id} size={52} />
                <div>
                  <h3>{PLACES[id].name}</h3>
                  <p className="muted">{PLACES[id].blurb}</p>
                </div>
              </div>
              <div className={css.grid}>
                {landmarks.filter((r) => r.place === id).map((r) => <ResourceCard key={r.id} r={r} at={now} headingLevel={3} showOnTown />)}
              </div>
            </div>
          ))}
        </section>
      )}

      <section className={css.group} aria-labelledby="suggest-title">
        <h2 id="suggest-title">Suggest a place</h2>
        <p className="muted">Know a place that helps people eat? Tell us, and a person will check it.</p>
        <SuggestForm />
      </section>
    </div>
  );
}
