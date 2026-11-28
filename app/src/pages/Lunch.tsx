// src/pages/Lunch.tsx
// The real weekly school lunch menu: a week strip, a hero card for the chosen day, one plate card per group,
// a vegetarian toggle, search, + Plan buttons, milk, and the source. Any school day gets a menu: the posted one first,
// otherwise the same day of the district's repeating monthly cycle (tagged as such). It never guesses beyond that.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Split } from "../components/Split";
import { IconCheck, IconChevron, IconPlus, IconSearch, PeachLogo } from "../components/Icons";
import { MILK, SCHOOL, lookupMenu, parseItem } from "../data/menu";
import { nextMenuDay, schoolClosed, type MenuResult } from "../lib/menuCycle";
import { addDays, fmtLongDay, fmtShort, fmtWeek, fromIso, iso, mondayOf, weekDates, DAYS } from "../lib/dates";
import { progress } from "../lib/store";
import { earn } from "../lib/stamps";
import { task, track } from "../lib/track";
import { usePageReveal } from "../lib/reveal";
import { useSearchParams } from "react-router-dom";
import Plan from "./Plan";
import { ALL } from "../lib/places";
import css from "./Lunch.module.css";

// Decoration only: a colored stripe per group.
const STRIPE: Record<string, string> = {
  Entree: "#FF8A5B", "Chef Selection Crispy Chicken Basket": "#FFC247", "Chef Selection Hot Sandwich": "#E5603A",
  Vegetarian: "#5FB46F", Fruit: "#F6A5B0", "Fruit Juice": "#FF9F43", Vegetable: "#3E8E5A", Bonus: "#BFE6F7",
  Grain: "#E9D8B4", New: "#2D7FF9",
};
const EMPTY: Record<"weekend" | "no-menu" | "no-school", string> = {
  "no-school": "No school this day.",
  weekend: "No lunch on weekends.",
  "no-menu": "No menu for this day in the usual cycle. Try the next day.",
};
const CYCLE_NOTE = "The district posts one month at a time, and our team noticed the same menu repeats each month. Menus can change, so check nutrition.fultonschools.org/MenuCalendar.";

export default function Lunch() {
  const [today] = useState(() => iso(new Date()));
  const [params, setParams] = useSearchParams();
  const view = params.get("view") === "plan" ? "plan" : "menu";
  const todayDate = fromIso(today);
  const weekend = todayDate.getDay() === 0 || todayDate.getDay() === 6;
  // On a weekend (or a day without a menu) start on the next school day that has one.
  const [start] = useState(() => (lookupMenu(todayDate).menu ? todayDate : nextMenuDay(lookupMenu, todayDate) ?? todayDate));
  const [monday, setMonday] = useState(() => mondayOf(start));
  const [selected, setSelected] = useState(() => iso(start));
  const [vegOnly, setVegOnly] = useState(false);
  const [query, setQuery] = useState("");
  const plan = progress.use().plan;
  const root = useRef<HTMLDivElement>(null);
  usePageReveal(root);

  const days = weekDates(monday);
  const selDate = fromIso(selected);
  const result: MenuResult = useMemo(() => lookupMenu(fromIso(selected)), [selected]);
  const day = result.menu;

  useEffect(() => { track("lunch-view"); earn("lunch-viewed"); }, []);
  // Time on task: the first time today's entrees are on screen, "find today's lunch" is done.
  useEffect(() => {
    if (selected === today && day?.groups.Entree?.length) task.stop("find-lunch");
  }, [selected, today, day]);

  const groups = useMemo(() => {
    if (!day) return [];
    const q = query.trim().toLowerCase();
    return Object.entries(day.groups)
      .map(([g, items]) => ({ g, items: items.map((i) => parseItem(i, g)).filter((i) => (!vegOnly || i.veg) && (!q || i.name.toLowerCase().includes(q))) }))
      .filter((x) => x.items.length);
  }, [day, vegOnly, query]);

  const moveWeek = (n: number) => {
    const m = addDays(monday, 7 * n);
    setMonday(m);
    setSelected(iso(m));
  };
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const onStripKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "Home" ? -i : e.key === "End" ? 4 - i : 0;
    if (!k) return;
    e.preventDefault();
    const j = Math.max(0, Math.min(4, i + k));
    setSelected(days[j]!);
    chips.current[j]?.focus();
  };

  const toggle = (name: string) => {
    const has = (plan[selected] ?? []).includes(name);
    progress.set((s) => ({ plan: { ...s.plan, [selected]: has ? (s.plan[selected] ?? []).filter((x) => x !== name) : [...(s.plan[selected] ?? []), name] } }));
    if (!has) { track("plan-add"); earn("lunch-plan"); }
  };

  const nextDate = day ? null : nextMenuDay(lookupMenu, addDays(selDate, 1));
  const next = nextDate ? iso(nextDate) : null;
  const heroTitle = selected === today ? `Today at ${SCHOOL.name}` : `${fmtLongDay(selDate)} at ${SCHOOL.name}`;

  const help = ["georgia-211", "fcs-free-reduced"].map((id) => ALL.find((r) => r.id === id)).filter((r) => !!r);
  return (
    <div className="page" ref={root}>
      <div className="page-head">
        <h1 aria-label="School lunch"><Split text="School lunch" /></h1>
        <p className="lede">The {SCHOOL.district} menu for {SCHOOL.name}, day by day. Add what you like to your plan.</p>
      </div>

      <div className={css.segmented} role="group" aria-label="Lunch view">
        <button type="button" aria-pressed={view === "menu"} onClick={() => setParams({}, { replace: true })}>Today's menu</button>
        <button type="button" aria-pressed={view === "plan"} onClick={() => setParams({ view: "plan" }, { replace: true })}>Plan my week</button>
      </div>

      {view === "plan" ? <Plan embedded week={monday} /> : (<>

      <section className={css.week} aria-labelledby="week-title" data-rise>
        <div className={css.weekHead}>
          <button type="button" className="icon-btn" onClick={() => moveWeek(-1)} aria-label="Previous week"><IconChevron dir="left" /></button>
          <h2 id="week-title" className={css.weekTitle}>{fmtWeek(monday)}</h2>
          <button type="button" className="icon-btn" onClick={() => moveWeek(1)} aria-label="Next week"><IconChevron /></button>
        </div>
        <div className={css.strip} role="tablist" aria-label="Days of the week">
          {days.map((d, i) => {
            const date = fromIso(d);
            const isSel = d === selected;
            return (
              <button
                key={d}
                ref={(el) => { chips.current[i] = el; }}
                type="button"
                role="tab"
                aria-selected={isSel}
                aria-controls="day-panel"
                tabIndex={isSel ? 0 : -1}
                className={css.dayChip}
                data-today={d === today || undefined}
                onClick={() => setSelected(d)}
                onKeyDown={(e) => onStripKey(e, i)}
              >
                <span className={css.dayName}>{DAYS[date.getDay()]}</span>
                <span className={css.dayNum}>{date.getDate()}</span>
                {d === today && <span className="visually-hidden">(today)</span>}
              </button>
            );
          })}
        </div>
        {weekend && monday.getTime() === mondayOf(start).getTime() && (
          <p className="small muted">There is no school lunch at the weekend. Here is the week ahead.</p>
        )}
      </section>

      <section id="day-panel" role="tabpanel" aria-labelledby="day-title" className={css.day}>
        <div className={`card ${css.hero}`} data-rise>
          <p className={css.heroKicker}>{fmtShort(selDate)}</p>
          <h2 id="day-title" className={css.heroTitle}>{heroTitle}</h2>
          {"source" in result && (
            <p><span className={`badge ${result.source === "posted" ? "badge--open" : "badge--info"}`}>{result.source === "posted" ? "Posted menu" : "Usual menu · repeats each month"}</span></p>
          )}
          {day && day.groups.Entree && (
            <p className={css.heroLine}>On the menu: {day.groups.Entree.slice(0, 3).map((i) => parseItem(i, "Entree").name).join(", ")}{day.groups.Entree.length > 3 ? " and more" : ""}.</p>
          )}
        </div>

        {!day ? (
          <div className={`card ${css.empty}`} data-rise>
            <PeachLogo width={72} height={72} />
            <div>
              <h3>{"reason" in result ? (result.reason === "no-school" && schoolClosed(result.date) ? `No school this day: ${schoolClosed(result.date)}.` : EMPTY[result.reason]) : EMPTY["no-menu"]}</h3>
              <p>Pip only shows the district's menus and their monthly cycle. We never guess.</p>
              {next && (
                <button type="button" className="btn btn--sun btn--small" onClick={() => { const n = fromIso(next); setMonday(mondayOf(n)); setSelected(next); }}>
                  See {fmtShort(fromIso(next))}
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className={css.tools}>
              <label className={css.vegToggle}>
                <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
                <span>Vegetarian only</span>
              </label>
              <label className={css.search}>
                <span className="visually-hidden">Search this day's menu</span>
                <IconSearch aria-hidden="true" />
                <input className="input" type="search" placeholder="Search this day (for example, pizza)" value={query} onChange={(e) => setQuery(e.target.value)} />
              </label>
            </div>
            {groups.length === 0 && <p className={css.none} role="status">Nothing matches. Try another word, or turn off "Vegetarian only".</p>}
            <div className={css.grid}>
              {groups.map(({ g, items }) => (
                <section key={g} className={`card ${css.plate}`} aria-labelledby={`g-${g.replace(/\W+/g, "-")}`} data-rise>
                  <span className={css.stripe} style={{ background: STRIPE[g] ?? "#FF8A5B" }} aria-hidden="true" />
                  <h3 id={`g-${g.replace(/\W+/g, "-")}`} className={css.group}>{g}</h3>
                  <ul className={css.items}>
                    {items.map((it) => {
                      const added = (plan[selected] ?? []).includes(it.name);
                      return (
                        <li key={it.name} className={css.item}>
                          <span className={css.itemName}>
                            {it.name}
                            {it.veg && <span className={css.veg} aria-label="Vegetarian" role="img">Veg</span>}
                          </span>
                          <button
                            type="button"
                            className={css.plus}
                            aria-pressed={added}
                            aria-label={`${added ? "Remove" : "Add"} ${it.name} ${added ? "from" : "to"} my plan for ${fmtShort(selDate)}`}
                            onClick={() => toggle(it.name)}
                          >
                            {added ? <IconCheck /> : <IconPlus />}
                            <span aria-hidden="true">{added ? "Planned" : "Plan"}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </>
        )}

        <p className="small muted">{CYCLE_NOTE}</p>

        <div className={`card ${css.milk}`} data-rise>
          <p><strong>Milk is served every day:</strong> {MILK.join(", ")}.</p>
          <p className="small muted">Condiments and sauces are served too. Menus can change.</p>
          <p className="small">Source: {SCHOOL.source}. Menu typed from the district's menu pages; check the district menu if something looks different.</p>
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setParams({ view: "plan" }, { replace: true })}>See my plan</button>
        </div>
      </section>
      </>)}

      <section className={`card ${css.needHelp}`} aria-labelledby="need-help">
        <h2 id="need-help">Need help yourself?</h2>
        <ul className={css.helpList}>
          {help.map((r) => (
            <li key={r.id}>
              <strong>{r.name.replace("Need help yourself? ", "")}</strong>: {r.summary}{" "}
              {r.phone && <>Phone: <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>{r.phone}</a>. </>}
              {r.website && <span className={css.url}>{r.website}</span>}
            </li>
          ))}
          <li><strong>North Fulton Community Charities food pantry</strong>: call <a href="tel:7706400399">(770) 640-0399</a> to ask.</li>
        </ul>
        <p className="small muted">From the records in Teen Town, read 2 Nov 2026.</p>
      </section>
    </div>
  );
}
