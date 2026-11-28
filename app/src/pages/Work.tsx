// src/pages/Work.tsx
// Work: "Can I work today?" (Georgia's rules for 14–15 year olds), the work-permit checklist, and jobs near you
// (only employers whose own pages state an age, with the quote and its link), plus a job-hunt tracker kept on
// this device. Nothing here is legal advice, and the page says so.
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Split } from "../components/Split";
import { AboutYou } from "../components/AboutYou";
import { ResourceCard } from "../components/ResourceCard";
import { MapPreview } from "../components/MapPreview";
import { IconClose, IconPlus } from "../components/Icons";
import { EMPLOYERS } from "../data/employers";
import { ALL } from "../lib/places";
import { me, ageLabel } from "../lib/me";
import { permit, jobHunt, JOB_STATUSES, newId, type JobStatus } from "../lib/teenStore";
import { workLimits, isSummerHours } from "../lib/workLimits";
import { earn } from "../lib/stamps";
import { iso, fromIso, fmtLongDay } from "../lib/dates";
import { schoolClosed } from "../lib/menuCycle";
import { fmt12 } from "../lib/hours";
import { usePageReveal } from "../lib/reveal";
import css from "./Work.module.css";

const NO_AGE_FOUND = "We could not find a hiring age on the official pages for: Kroger, Walmart, McDonald's, Culver's, Burger King, Taco Bell, Panera, Jimmy John's and Lava Island. McDonald's and Culver's say the age varies by location.";

// A weekday is a school day unless the district calendar says students are off. A week is a school week unless it is
// summer or students are off all five weekdays.
const isSchoolDay = (x: Date) => x.getDay() !== 0 && x.getDay() !== 6 && !schoolClosed(iso(x));
const isSchoolWeek = (x: Date) => {
  if (isSummerHours(x)) return false;
  const monday = new Date(x.getFullYear(), x.getMonth(), x.getDate() - ((x.getDay() + 6) % 7));
  return [0, 1, 2, 3, 4].some((i) => !schoolClosed(iso(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i))));
};

function CanIWork() {
  const { age } = me.use();
  const [date, setDate] = useState(() => iso(new Date()));
  const d = fromIso(date);
  const [schoolDay, setSchoolDay] = useState(() => isSchoolDay(d));
  const [schoolWeek, setSchoolWeek] = useState(() => isSchoolWeek(d));
  const result = age === null ? null : workLimits(age, d, schoolDay, schoolWeek);
  const used = useRef(false);
  useEffect(() => {
    if (result && !used.current) { used.current = true; earn("limits-check"); }
  }, [result]);

  return (
    <section className={`card ${css.block}`} aria-labelledby="can-work" data-rise>
      <h2 id="can-work">Can I work today?</h2>
      <AboutYou compact />
      <div className={css.inputs}>
        <label className={css.field}>
          <span>Date</span>
          <input className="input" type="date" value={date} onChange={(e) => { if (e.target.value) { setDate(e.target.value); const nd = fromIso(e.target.value); setSchoolDay(isSchoolDay(nd)); setSchoolWeek(isSchoolWeek(nd)); } }} />
        </label>
        <label className={css.check}><input type="checkbox" checked={schoolDay} onChange={(e) => setSchoolDay(e.target.checked)} /> It's a school day</label>
        <label className={css.check}><input type="checkbox" checked={schoolWeek} onChange={(e) => setSchoolWeek(e.target.checked)} /> It's a school week</label>
      </div>
      <div className={css.answer} role="status" aria-live="polite">
        {!result && <p>Set your age above to see the rules for you.</p>}
        {result?.kind === "too-young" && <p>{result.note}</p>}
        {result?.kind === "no-listed-limits" && <p>{result.note}</p>}
        {result?.kind === "restricted" && (
          <>
            <p className={css.big}>You need a work permit.</p>
            <p>
              On {fmtLongDay(d)}: up to <strong>{result.maxHoursToday} hours</strong>. This week: up to <strong>{result.maxHoursThisWeek} hours</strong>.
              {" "}Between <strong>{fmt12(result.earliest)}</strong> and <strong>{fmt12(result.latest)}</strong>{result.latest === "21:00" ? " (summer hours, June 1 to Labor Day)" : " (9:00 PM in summer)"}. Never during school hours.
            </p>
          </>
        )}
      </div>
      <p className="small muted">Source: Georgia Department of Labor, read 2 Nov 2026. This is not legal advice.</p>
    </section>
  );
}

function PermitChecklist() {
  const rec = ALL.find((r) => r.id === "ahs-work-permit");
  const { done } = permit.use();
  useEffect(() => { earn("permit-read"); }, []);
  if (!rec) return null;
  const steps = rec.offers.map((s) => s.replace(/^\d+\.\s*/, ""));
  const count = steps.filter((_, i) => done[i]).length;
  const toggle = (i: number, v: boolean) => {
    const next = steps.map((_, j) => (j === i ? v : !!done[j]));
    permit.set({ done: next });
    if (next.every(Boolean)) earn("permit-ready");
  };
  return (
    <section className={`card ${css.block}`} aria-labelledby="permit" data-rise>
      <h2 id="permit">Get your work permit</h2>
      <p>Everyone under 16 needs one. {rec.summary}</p>
      <div className={css.progress} aria-hidden="true"><span style={{ width: `${(count / steps.length) * 100}%` }} /></div>
      <p className="small" aria-live="polite">{count} of {steps.length} steps done</p>
      <ol className={css.steps}>
        {steps.map((s, i) => (
          <li key={s}>
            <label className={css.stepLabel}>
              <input type="checkbox" checked={!!done[i]} onChange={(e) => toggle(i, e.target.checked)} />
              <span>{s}</span>
            </label>
          </li>
        ))}
      </ol>
      {rec.signup?.map((s) => (
        <a key={s.url} className="btn btn--sun" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
      ))}
      <p className="small muted">
        At Alpharetta High: {rec.address} · {rec.phone} · {rec.email}. Read from {rec.source.label} on 2 Nov 2026.
      </p>
    </section>
  );
}

function JobHunt() {
  const { jobs } = jobHunt.use();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Write the name of the business."); return; }
    if (name.trim().length > 80) { setError("Keep the name to 80 characters or fewer."); return; }
    jobHunt.set((s) => ({ jobs: [...s.jobs, { id: newId(), name: name.trim(), status: "Interested" }] }));
    earn("job-tracked");
    setName("");
    setError("");
  };
  return (
    <section className={`card ${css.block}`} aria-labelledby="my-hunt">
      <h3 id="my-hunt">My job hunt</h3>
      <p className="small muted">Kept only on this device.</p>
      <form className={css.addRow} onSubmit={add} noValidate>
        <label className={css.field}>
          <span>Business name</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "hunt-err" : undefined} />
        </label>
        <button type="submit" className="btn btn--small"><IconPlus /> Add</button>
      </form>
      {error && <p id="hunt-err" className="field-error" role="alert">{error}</p>}
      {jobs.length === 0 ? (
        <p className="muted">Nothing yet. Add a place you're interested in, or tap "Add to my job hunt" on a job above.</p>
      ) : (
        <ul className={css.hunt} role="list">
          {jobs.map((j) => (
            <li key={j.id} className={css.huntRow}>
              <span className={css.huntName}>{j.name}</span>
              <label>
                <span className="visually-hidden">Status for {j.name}</span>
                <select value={j.status} onChange={(e) => jobHunt.set((s) => ({ jobs: s.jobs.map((x) => (x.id === j.id ? { ...x, status: e.target.value as JobStatus } : x)) }))}>
                  {JOB_STATUSES.map((st) => <option key={st}>{st}</option>)}
                </select>
              </label>
              <button type="button" className="icon-btn" aria-label={`Remove ${j.name}`} onClick={() => jobHunt.set((s) => ({ jobs: s.jobs.filter((x) => x.id !== j.id) }))}><IconClose /></button>
            </li>
          ))}
        </ul>
      )}
      <p className={css.tip}>Tip: ask a manager how old you must be to work there before you apply.</p>
    </section>
  );
}

function Jobs() {
  const { age } = me.use();
  const { jobs } = jobHunt.use();
  const cityJobs = ALL.find((r) => r.id === "alpharetta-city-jobs");
  const sorted = useMemo(() => [...EMPLOYERS].sort((a, b) => a.minAge - b.minAge || a.name.localeCompare(b.name)), []);
  const addJob = (name: string) => {
    if (jobs.some((j) => j.name === name)) return;
    jobHunt.set((s) => ({ jobs: [...s.jobs, { id: newId(), name, status: "Interested" }] }));
    earn("job-tracked");
  };
  return (
    <section className={css.section} aria-labelledby="jobs">
      <h2 id="jobs">Jobs near you</h2>
      {cityJobs && <ResourceCard r={cityJobs} at={new Date()} headingLevel={3} />}
      <p className={css.banner} role="note">We only list employers whose own pages state an age. Stores can differ, so ask the manager before you apply. No pay is shown.</p>
      <ul className={css.employers} role="list">
        {sorted.map((e) => {
          const tooYoung = age !== null && age < e.minAge;
          const inHunt = jobs.some((j) => j.name === e.name);
          return (
            <li key={e.id} className={`card ${css.employer}`} data-rise>
              <div className={css.empHead}>
                <h3>{e.name}</h3>
                <span className={`badge ${age === null ? "badge--info" : tooYoung ? "badge--closed" : "badge--open"}`}>
                  {age === null ? `Ages ${e.minAge}+` : tooYoung ? `Not yet · ${e.minAge}+` : `You can · ${e.minAge}+`}
                </span>
              </div>
              <p>{e.role}</p>
              <p className="small">{e.address}</p>
              <p className={css.quote}>
                Minimum age {e.minAge} · <a href={e.ageUrl} target="_blank" rel="noopener noreferrer">job page</a>: "{e.ageQuote}" · {e.scope === "this location" ? "this location" : "company-wide — this store may differ"}
              </p>
              <p className="small">How to apply: {e.applyVia} · {e.schedule === "seasonal" ? "Seasonal" : "Year-round"}{e.phone ? ` · ${e.phone}` : ""}</p>
              <p className={`small muted ${css.url}`}>{e.applyUrl}</p>
              {e.caveat && <p className="small muted">{e.caveat}</p>}
              <p className="small muted">{e.confirmed ? `Confirmed by our team ${e.confirmed}` : "Read 2 Nov 2026"}</p>
              <MapPreview place={{ name: e.name, address: e.address }} phone={e.phone} />
              <div className={css.empActions}>
                <a className="btn btn--ghost btn--small" href={e.applyUrl} target="_blank" rel="noopener noreferrer">Apply</a>
                <button type="button" className="btn btn--small" disabled={inHunt} onClick={() => addJob(e.name)}>{inHunt ? "In my job hunt" : "Add to my job hunt"}</button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="small muted">{NO_AGE_FOUND}</p>
      <JobHunt />
    </section>
  );
}

export default function Work() {
  const root = useRef<HTMLDivElement>(null);
  usePageReveal(root);
  const rules = ALL.find((r) => r.id === "ga-work-rules");
  const { age } = me.use();
  return (
    <div className="page" ref={root}>
      <div className="page-head">
        <h1 aria-label="Work"><Split text="Work" /></h1>
        <p className="lede">
          Your first job, step by step: the rules for your age, the work permit, and places that hire teens.
          {age !== null && ` Showing what's right for age ${ageLabel(age)}.`}
        </p>
      </div>
      <div className={css.stack}>
        <CanIWork />
        {rules && <ResourceCard r={rules} at={new Date()} headingLevel={2} />}
        <PermitChecklist />
        <Jobs />
      </div>
    </div>
  );
}
