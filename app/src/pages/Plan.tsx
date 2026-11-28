// src/pages/Plan.tsx
// Plan my week: five plates (Mon–Fri) filled from the Lunch page, then print it or copy it as text.
// Any week can be planned: each day says whether its menu is the posted one or the usual monthly cycle.
import { useRef, useState } from "react";
import { Split } from "../components/Split";
import { IconChevron, IconClose, IconCopy, IconPrint } from "../components/Icons";
import { SCHOOL, lookupMenu } from "../data/menu";
import { addDays, fmtShort, fmtWeek, fromIso, iso, mondayOf, weekDates } from "../lib/dates";
import { progress } from "../lib/store";
import { earn } from "../lib/stamps";
import { track } from "../lib/track";
import { printElement } from "../lib/print";
import { usePageReveal } from "../lib/reveal";
import { useGo } from "../lib/nav";
import css from "./Plan.module.css";

function tagFor(d: string) {
  const r = lookupMenu(fromIso(d));
  if (!("source" in r)) return r.reason === "no-school" ? "No school" : "No menu for this day";
  return r.source === "posted" ? "Posted menu" : "Usual menu · repeats each month";
}

// `embedded`: shown inside the Lunch page ("Plan my week"), so it has no page frame or title of its own.
// `week`: the Monday the Lunch page is showing, so on a weekend or a break the plan opens on the next school week.
export default function Plan({ embedded = false, week }: { embedded?: boolean; week?: Date }) {
  const [monday, setMonday] = useState(() => mondayOf(week ?? new Date()));
  const { plan } = progress.use();
  const [copied, setCopied] = useState<"" | "done" | "fallback">("");
  const sheet = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const go = useGo();
  const [today] = useState(() => iso(new Date()));
  usePageReveal(root);

  const days = weekDates(monday);
  const remove = (d: string, item: string) => progress.set((s) => ({ plan: { ...s.plan, [d]: (s.plan[d] ?? []).filter((x) => x !== item) } }));
  const clearDay = (d: string) => progress.set((s) => {
    const next = { ...s.plan };
    delete next[d];
    return { plan: next };
  });
  const text = [
    `My lunch plan: ${fmtWeek(monday)} (${SCHOOL.name})`,
    ...days.map((d) => `${fmtShort(fromIso(d))} (${tagFor(d)}): ${(plan[d] ?? []).join(", ") || "nothing planned"}`),
    `Source: ${SCHOOL.source}. Menus can change.`,
  ].join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("done");
    } catch {
      setCopied("fallback"); // the clipboard is blocked: show the text to copy by hand
    }
  };
  const print = () => {
    track("print");
    earn("print-sheet");
    printElement(sheet.current);
  };
  const total = days.reduce((n, d) => n + (plan[d]?.length ?? 0), 0);

  return (
    <div className={embedded ? undefined : "page"} ref={root}>
      {embedded ? (
        <p className="lede">Pick lunches in "Today's menu" and they land on these plates. Your plan stays on this device.</p>
      ) : (
        <div className="page-head">
          <h1 aria-label="Plan my week"><Split text="Plan my week" /></h1>
          <p className="lede">Pick lunches on the Lunch page and they land on these plates. Your plan stays on this device.</p>
        </div>
      )}

      <div className={css.weekHead} data-rise>
        <button type="button" className="icon-btn" onClick={() => setMonday(addDays(monday, -7))} aria-label="Previous week"><IconChevron dir="left" /></button>
        <h2 className={css.weekTitle}>{fmtWeek(monday)}</h2>
        <button type="button" className="icon-btn" onClick={() => setMonday(addDays(monday, 7))} aria-label="Next week"><IconChevron /></button>
      </div>

      <div ref={sheet} className={css.sheet}>
        <div className="print-only">
          <h2>My lunch plan · {fmtWeek(monday)}</h2>
          <p>{SCHOOL.name} · Source: {SCHOOL.source}. The district posts one month at a time and the menu repeats each month; menus can change. Made with Teen Town (a student project).</p>
        </div>
        <ul className={css.grid} role="list">
          {days.map((d) => {
            const items = plan[d] ?? [];
            const date = fromIso(d);
            return (
              <li key={d} className={`card ${css.day}`} data-today={d === today || undefined} data-rise>
                <h3 className={css.dayTitle}>{fmtShort(date)}</h3>
                <p className={css.tag}>{tagFor(d)}</p>
                <div className={css.plate}>
                  <svg viewBox="0 0 120 120" aria-hidden="true" className={css.plateArt}>
                    <circle cx="60" cy="60" r="56" fill="#fff" stroke="#1E2B24" strokeWidth="2.5" />
                    <circle cx="60" cy="60" r="42" fill="#FFF8EC" stroke="#1E2B24" strokeOpacity=".25" strokeWidth="2" />
                    {items.slice(0, 5).map((_, i) => {
                      const a = (i / Math.max(items.length, 1)) * Math.PI * 2 - Math.PI / 2;
                      return <circle key={i} cx={60 + Math.cos(a) * 22} cy={60 + Math.sin(a) * 22} r="11" fill={["#FF8A5B", "#5FB46F", "#FFC247", "#F6A5B0", "#BFE6F7"][i]} stroke="#1E2B24" strokeWidth="2" />;
                    })}
                  </svg>
                </div>
                {items.length ? (
                  <ul className={css.chips} role="list" aria-label={`Planned for ${fmtShort(date)}`}>
                    {items.map((it) => (
                      <li key={it} className={css.chip}>
                        <span>{it}</span>
                        <button type="button" onClick={() => remove(d, it)} aria-label={`Remove ${it} from ${fmtShort(date)}`}><IconClose /></button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted small">Nothing yet. Pick from the Lunch page.</p>
                )}
                {items.length > 0 && (
                  <button type="button" className={css.clear} onClick={() => clearDay(d)}>Clear {fmtShort(date)}</button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className={css.actions} data-rise>
        <button type="button" className="btn" onClick={print}><IconPrint /> Print my week</button>
        <button type="button" className="btn btn--ghost" onClick={copy}><IconCopy /> Copy as text</button>
        {total === 0 && !embedded && <button type="button" className="btn btn--sun" onClick={() => go("/lunch")}>Go to the Lunch page</button>}
        <p role="status" className="small">{copied === "done" ? "Copied. You can paste it anywhere." : ""}</p>
      </div>
      {copied === "fallback" && (
        <div className={css.fallback}>
          <label className="label" htmlFor="plan-text">Your copying is blocked here. Select this text and copy it:</label>
          <textarea id="plan-text" className="textarea" readOnly value={text} rows={8} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
    </div>
  );
}
