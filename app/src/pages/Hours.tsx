// src/pages/Hours.tsx
// The hours log: log volunteer and work hours, see totals and milestones, watch the tree grow, print a sheet a
// supervisor can sign, export a CSV, copy a letter request, and back up or delete everything. All of it stays on
// this device (localStorage). The log is the teen's own copy; verification must come from the organization.
import { useMemo, useRef, useState, type FormEvent } from "react";
import { Split } from "../components/Split";
import { AboutYou } from "../components/AboutYou";
import { IconClose, IconCopy, IconPrint } from "../components/Icons";
import { ALL } from "../lib/places";
import { me } from "../lib/me";
import { hoursLog, jobHunt, permit, newId } from "../lib/teenStore";
import { byOrg, growth, milestonesReached, nextMilestone, toCsv, totalHours, MILESTONES, type LogEntry } from "../lib/hoursLog";
import { earn } from "../lib/stamps";
import { iso, fmtDate, fromIso } from "../lib/dates";
import { printElement } from "../lib/print";
import { track } from "../lib/track";
import { usePageReveal } from "../lib/reveal";
import css from "./Hours.module.css";

type Draft = { date: string; org: string; hours: string; kind: LogEntry["kind"]; note: string };
const blank = (): Draft => ({ date: iso(new Date()), org: "", hours: "1", kind: "volunteer", note: "" });
const ORG_SUGGESTIONS = [...new Set(ALL.filter((r) => r.track.includes("give")).map((r) => r.org))].sort();
const NFCC_EMAIL = "vsharma@nfcchelp.org"; // NFCC's own page says to email this address for a service-hours letter

function validate(d: Draft) {
  const e: Partial<Record<keyof Draft, string>> = {};
  if (!d.date) e.date = "Pick the date.";
  else if (d.date > iso(new Date())) e.date = "The date can't be in the future.";
  else if (d.date < `${new Date().getFullYear() - 6}-01-01`) e.date = "That date is too long ago. Use a date from the last few years.";
  if (!d.org.trim()) e.org = "Write the organization's name.";
  const h = Number(d.hours);
  if (!d.hours || Number.isNaN(h)) e.hours = "Write the number of hours.";
  else if (h < 0.25 || h > 12) e.hours = "Hours must be between 0.25 and 12.";
  else if (Math.round(h * 4) !== h * 4) e.hours = "Use quarter hours (for example 1.25 or 2.5).";
  if (d.note.length > 200) e.note = "Keep the note to 200 characters or fewer.";
  return e;
}

// Stamps for logging: first entry, volunteer-hour milestones, three different organizations.
function awardStamps(log: LogEntry[]) {
  if (log.length) earn("log-first");
  const v = totalHours(log, "volunteer");
  for (const m of milestonesReached(v)) earn(`hours-${m}`);
  if (new Set(log.filter((e) => e.kind === "volunteer").map((e) => e.org.trim().toLowerCase())).size >= 3) earn("three-orgs");
}

function TreeArt({ g }: { g: number }) {
  const s = 0.82 + 0.36 * g; // same growth as the 3D Stamp Tree
  return (
    <svg viewBox="0 0 200 200" className={css.tree} role="img" aria-label={`Your tree is ${Math.round(g * 100)}% grown`}>
      <ellipse cx="100" cy="186" rx="70" ry="8" fill="#8CCB6B" stroke="#2B2118" strokeWidth="2.5" />
      <g style={{ transform: `scale(${s})`, transformOrigin: "100px 186px", transition: "transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)" }}>
        <path d="M92 186c3-30 2-52-4-70l12 4 12-4c-6 18-7 40-4 70Z" fill="#8A5A33" stroke="#2B2118" strokeWidth="2.5" strokeLinejoin="round" />
        {[[100, 84, 50, "#5FB46F"], [62, 104, 32, "#3E8E5A"], [138, 100, 32, "#5FB46F"], [100, 50, 30, "#3E8E5A"]].map(([x, y, r, c], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={c as string} stroke="#2B2118" strokeWidth="2.5" />
        ))}
      </g>
    </svg>
  );
}

export default function Hours() {
  const { log } = hoursLog.use();
  const [draft, setDraft] = useState<Draft>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [undo, setUndo] = useState<{ entry: LogEntry; index: number } | null>(null);
  const [letterOrg, setLetterOrg] = useState("");
  const [copied, setCopied] = useState<"" | "done" | "fallback">("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  usePageReveal(root);

  const sorted = useMemo(() => [...log].sort((a, b) => b.date.localeCompare(a.date)), [log]);
  const vol = totalHours(log, "volunteer");
  const work = totalHours(log, "work");
  const next = nextMilestone(vol);
  const orgs = byOrg(log);

  const set = (k: keyof Draft, v: string) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: validate({ ...draft, [k]: v })[k] }));
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = validate(draft);
    setErrors(err);
    if (Object.keys(err).length) {
      document.getElementById(`log-${Object.keys(err)[0]}`)?.focus();
      return;
    }
    const entry: LogEntry = { id: editing ?? newId(), date: draft.date, org: draft.org.trim(), hours: Number(draft.hours), kind: draft.kind, note: draft.note.trim() };
    const nextLog = editing ? log.map((x) => (x.id === editing ? entry : x)) : [...log, entry];
    hoursLog.set({ log: nextLog });
    awardStamps(nextLog);
    setEditing(null);
    setDraft(blank());
  };
  const edit = (e: LogEntry) => {
    setEditing(e.id);
    setDraft({ date: e.date, org: e.org, hours: String(e.hours), kind: e.kind, note: e.note });
    document.getElementById("log-date")?.focus();
  };
  const remove = (e: LogEntry) => {
    const index = log.findIndex((x) => x.id === e.id);
    hoursLog.set({ log: log.filter((x) => x.id !== e.id) });
    setUndo({ entry: e, index });
    if (editing === e.id) { setEditing(null); setDraft(blank()); }
  };
  const undoRemove = () => {
    if (!undo) return;
    const l = [...hoursLog.get().log];
    l.splice(undo.index, 0, undo.entry);
    hoursLog.set({ log: l });
    setUndo(null);
  };

  const download = (name: string, type: string, text: string) => {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const exportCsv = () => { download("teen-town-hours.csv", "text/csv", toCsv(sorted)); earn("export-csv"); };
  const printSheet = () => { track("print"); earn("print-sheet"); printElement(sheet.current); };
  const backup = () => download("teen-town-my-data.json", "application/json", JSON.stringify({ hours: log, me: me.get(), jobs: jobHunt.get().jobs, permit: permit.get().done }, null, 2));
  const deleteAll = () => { hoursLog.reset(); me.reset(); jobHunt.reset(); permit.reset(); setConfirmDelete(false); setUndo(null); };

  const letterEntries = log.filter((e) => e.org === letterOrg);
  const letter = letterOrg
    ? `${letterOrg.toLowerCase().includes("nfcc") || letterOrg.toLowerCase().includes("north fulton community charities") ? `To: ${NFCC_EMAIL}\n\n` : ""}Hello, I volunteered with ${letterOrg} on ${letterEntries.map((e) => fmtDate(fromIso(e.date))).join(", ")} for ${totalHours(letterEntries)} hours. Could you please send a letter confirming my hours? My name is ___.`
    : "";
  const copyLetter = async () => {
    try { await navigator.clipboard.writeText(letter); setCopied("done"); } catch { setCopied("fallback"); }
  };

  return (
    <div className="page" ref={root}>
      <div className="page-head">
        <h1 aria-label="My hours"><Split text="My hours" /></h1>
        <p className="lede">Log your volunteer and work hours. Your tree grows with your volunteer hours.</p>
        <p className={css.device}>Everything stays on this device. If you clear your browser data it is gone, so download a copy.</p>
      </div>

      <div className={css.top}>
        <section className={`card ${css.totals}`} aria-labelledby="totals" data-rise>
          <h2 id="totals">Totals</h2>
          <TreeArt g={growth(vol)} />
          <p className={css.big}>{vol} volunteer {vol === 1 ? "hour" : "hours"}</p>
          <p>{work} work {work === 1 ? "hour" : "hours"}</p>
          <p className="small">{next === null ? "You reached 100 volunteer hours. Amazing." : `${Math.round((next - vol) * 100) / 100} more hours to ${next}.`}</p>
          <ul className={css.milestones} role="list" aria-label="Milestones">
            {MILESTONES.map((m) => (
              <li key={m} className={`badge ${vol >= m ? "badge--open" : "badge--closed"}`}>{m} hours{vol >= m ? " ✓" : ""}</li>
            ))}
          </ul>
          {orgs.length > 0 && (
            <>
              <h3 className={css.sub}>By organization</h3>
              <ul className={css.orgs}>{orgs.map((o) => <li key={o.org}><span>{o.org}</span><strong>{o.hours} h</strong></li>)}</ul>
            </>
          )}
        </section>

        <form className={`card ${css.form}`} onSubmit={submit} noValidate aria-labelledby="log-title" data-rise>
          <h2 id="log-title">{editing ? "Edit entry" : "Log hours"}</h2>
          <div className={css.grid2}>
            <div>
              <label className="label" htmlFor="log-date">Date</label>
              <input id="log-date" className="input" type="date" max={iso(new Date())} value={draft.date} onChange={(e) => set("date", e.target.value)} aria-invalid={!!errors.date} aria-describedby={errors.date ? "log-date-err" : undefined} />
              {errors.date && <p id="log-date-err" className="field-error">{errors.date}</p>}
            </div>
            <div>
              <label className="label" htmlFor="log-hours">Hours</label>
              <input id="log-hours" className="input" type="number" inputMode="decimal" min={0.25} max={12} step={0.25} value={draft.hours} onChange={(e) => set("hours", e.target.value)} aria-invalid={!!errors.hours} aria-describedby={errors.hours ? "log-hours-err" : undefined} />
              {errors.hours && <p id="log-hours-err" className="field-error">{errors.hours}</p>}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="log-org">Organization</label>
            <input id="log-org" className="input" list="org-suggestions" autoComplete="off" value={draft.org} onChange={(e) => set("org", e.target.value)} aria-invalid={!!errors.org} aria-describedby={errors.org ? "log-org-err" : undefined} />
            <datalist id="org-suggestions">{ORG_SUGGESTIONS.map((o) => <option key={o} value={o} />)}</datalist>
            {errors.org && <p id="log-org-err" className="field-error">{errors.org}</p>}
          </div>
          <div>
            <label className="label" htmlFor="log-kind">Type</label>
            <select id="log-kind" className="select" value={draft.kind} onChange={(e) => set("kind", e.target.value)}>
              <option value="volunteer">Volunteer</option>
              <option value="work">Work</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="log-note">Note (optional)</label>
            <input id="log-note" className="input" value={draft.note} onChange={(e) => set("note", e.target.value)} aria-invalid={!!errors.note} aria-describedby={`log-note-hint${errors.note ? " log-note-err" : ""}`} />
            <p id="log-note-hint" className="small muted">What you did. Please don't write anyone's private details.</p>
            {errors.note && <p id="log-note-err" className="field-error">{errors.note}</p>}
          </div>
          <div className={css.row}>
            <button type="submit" className="btn">{editing ? "Save changes" : "Add hours"}</button>
            {editing && <button type="button" className="btn btn--ghost" onClick={() => { setEditing(null); setDraft(blank()); setErrors({}); }}>Cancel</button>}
          </div>
          <AboutYou compact />
        </form>
      </div>

      {undo && (
        <div className={css.undo} role="status">
          <span>Deleted {undo.entry.hours} h at {undo.entry.org}.</span>
          <button type="button" className="btn btn--sun btn--small" onClick={undoRemove}>Undo</button>
          <button type="button" className="icon-btn" aria-label="Dismiss" onClick={() => setUndo(null)}><IconClose /></button>
        </div>
      )}

      <section className={css.section} aria-labelledby="entries">
        <h2 id="entries">My entries</h2>
        <div ref={sheet} className={css.sheet}>
          <div className="print-only">
            <h2>Service hours sheet</h2>
            <p>Student: ______________________ · Printed {fmtDate(new Date())}</p>
          </div>
          {sorted.length === 0 ? (
            <p className="muted">No hours yet. Use the form above to log your first ones.</p>
          ) : (
            <div className={css.tableWrap}>
              <table className={css.table}>
                <caption className="visually-hidden">My logged hours</caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th><th scope="col">Organization</th><th scope="col">Hours</th><th scope="col">Type</th><th scope="col">Note</th>
                    <th scope="col" className="print-cell">Supervisor name / signature / phone</th>
                    <th scope="col" data-no-print><span className="visually-hidden">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((e) => (
                    <tr key={e.id}>
                      <td>{fmtDate(fromIso(e.date))}</td>
                      <td>{e.org}</td>
                      <td>{e.hours}</td>
                      <td>{e.kind === "volunteer" ? "Volunteer" : e.kind === "work" ? "Work" : "Other"}</td>
                      <td>{e.note}</td>
                      <td className="print-cell" />
                      <td data-no-print className={css.actionsCell}>
                        <button type="button" className="btn btn--ghost btn--small" onClick={() => edit(e)} aria-label={`Edit ${e.hours} hours at ${e.org} on ${fmtDate(fromIso(e.date))}`}>Edit</button>
                        <button type="button" className="btn btn--ghost btn--small" onClick={() => remove(e)} aria-label={`Delete ${e.hours} hours at ${e.org} on ${fmtDate(fromIso(e.date))}`}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="print-only">Total: {totalHours(log)} hours ({vol} volunteer, {work} work).</p>
          <p className="print-only">Log kept by the student. Verification must come from the organization. Do not add private details about anyone.</p>
        </div>
        <div className={css.row} data-rise>
          <button type="button" className="btn" onClick={printSheet} disabled={!log.length}><IconPrint /> Print service hours sheet</button>
          <button type="button" className="btn btn--ghost" onClick={exportCsv} disabled={!log.length}>Export CSV</button>
        </div>
      </section>

      <section className={`card ${css.block}`} aria-labelledby="letter" data-rise>
        <h2 id="letter">Ask for an hours letter</h2>
        <p>Pick an organization and copy a short message asking them to confirm your hours.</p>
        <label className="label" htmlFor="letter-org">Organization</label>
        <select id="letter-org" className="select" value={letterOrg} onChange={(e) => { setLetterOrg(e.target.value); setCopied(""); }}>
          <option value="">Choose…</option>
          {orgs.map((o) => <option key={o.org} value={o.org}>{o.org}</option>)}
        </select>
        {letter && (
          <>
            <pre className={css.letter}>{letter}</pre>
            <div className={css.row}>
              <button type="button" className="btn btn--ghost btn--small" onClick={copyLetter}><IconCopy /> Copy the message</button>
              <p role="status" className="small">{copied === "done" ? "Copied." : ""}</p>
            </div>
            {copied === "fallback" && (
              <textarea className="textarea" readOnly value={letter} aria-label="The message to copy" onFocus={(e) => e.currentTarget.select()} />
            )}
          </>
        )}
      </section>

      <section className={`card ${css.block}`} aria-labelledby="my-data" data-rise>
        <h2 id="my-data">My data</h2>
        <p>Your hours, age, job hunt and permit checklist are stored only in this browser. Teen Town never sees them.</p>
        <div className={css.row}>
          <button type="button" className="btn btn--ghost btn--small" onClick={backup}>Download my data</button>
          {!confirmDelete ? (
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setConfirmDelete(true)}>Delete my data</button>
          ) : (
            <span className={css.confirm} role="alertdialog" aria-labelledby="del-q">
              <span id="del-q"><strong>Delete your hours, age, job hunt and permit checklist?</strong> This can't be undone.</span>
              <button type="button" className="btn btn--small" onClick={deleteAll}>Yes, delete</button>
              <button type="button" className="btn btn--ghost btn--small" autoFocus onClick={() => setConfirmDelete(false)}>Keep it</button>
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
