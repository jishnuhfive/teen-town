// src/pages/About.tsx
// Why we built Teen Town, how we checked, safety, accessibility, on-device metrics, every source and credit, privacy
// and the disclaimer.
// Only measured numbers go in the metrics table: anything not measured yet says so, never a guess.
import { useRef } from "react";
import { Split } from "../components/Split";
import { metrics, summarize } from "../lib/track";
import { usePageReveal } from "../lib/reveal";
import { useGo } from "../lib/nav";
import { settings } from "../lib/store";
import { RESOURCES } from "../data/resources";
import { EMPLOYERS } from "../data/employers";
import { PLACES } from "../data/places";
import { freshness, readText } from "../lib/places";
import css from "./About.module.css";

const STEPS = [
  { t: "Audit existing sites", d: "We looked at how teens find lunch menus, log hours, volunteer and look for work today: 23 pages across 19 websites. The information exists. The problem is that it is scattered." },
  { t: "Survey and interviews", d: "We asked students and families what they need, and what makes it hard to find." },
  { t: "Wireframes", d: "We sketched the town, the pages and the tab bar on paper, then tested the sketches." },
  { t: "Build", d: "We built the site with code only: no photos, no stock art, every colour checked for contrast." },
  { t: "Check every record", d: "We read each listing and hiring age on the organisation's own page, and show that source on the card." },
  { t: "Test with people", d: "We watched people use it on phones, tablets and laptops, timed tasks, and fixed what confused them." },
];

// Each design decision, why we made it, and what backs it up.
const DECISIONS = [
  { t: "One town instead of 19 websites", why: "A teen shouldn't need to know which site holds which answer.", proof: "Our audit found 23 pages across 19 websites for the same five questions." },
  { t: "A town you explore, with a flat version", why: "A town feels like a place to explore, not a form. Not everyone can use 3D, so every building is also a real button, and the whole town works in 2D.", proof: "Lighthouse accessibility: 93 on the 3D town and 100 on Lunch, Work and Hours." },
  { t: "One set of colours, fonts and spacing", why: "Every page shares the same design tokens, header and tab bar, so people always know where they are.", proof: "Our main text on cream has a contrast ratio of 13.9:1. WCAG level AA asks for 4.5:1." },
  { t: "Comfort settings", why: "People read and move differently, so anyone can calm motion, enlarge text, raise contrast or use an easy-read font.", proof: "Atkinson Hyperlegible was designed by the Braille Institute for low vision." },
  { t: "No accounts, nothing sent", why: "Our visitors are teens, many of them under 18, so age and hours stay on their own device.", proof: "The site has no login, and hours are saved only in the browser." },
  { t: "One layout that fits every screen", why: "Teens and families use different devices, and the site should work the same on all of them.", proof: "The site runs on laptop, tablet and phone, and pages reflow down to 320 pixels wide." },
];

const SOURCES: { what: string; who: string; url: string; note?: string }[] = [
  { what: "School lunch menu", who: "Fulton County Schools Nutrition", url: "https://nutrition.fultonschools.org/MenuCalendar", note: "Menu typed from the district's menu pages. No school or district logo is used." },
  { what: "Landmark facts", who: "Wikipedia (text available under CC BY-SA) and Awesome Alpharetta, the City of Alpharetta's tourism site", url: "https://en.wikipedia.org/wiki/Alpharetta,_Georgia", note: "Facts are summarised in our own words; no text, logos or photos were copied." },
  { what: "Display font: Fraunces", who: "Undercase Type, SIL Open Font License 1.1", url: "https://fonts.google.com/specimen/Fraunces" },
  { what: "Body font: Plus Jakarta Sans", who: "Tokotype, SIL Open Font License 1.1", url: "https://fonts.google.com/specimen/Plus+Jakarta+Sans" },
  { what: "Easy-read font: Atkinson Hyperlegible", who: "Braille Institute, SIL Open Font License 1.1", url: "https://www.brailleinstitute.org/freefont/" },
  { what: "3D graphics: three.js", who: "three.js authors, MIT License", url: "https://threejs.org" },
  { what: "Animation: GSAP", who: "GreenSock, standard no-charge license", url: "https://gsap.com/licensing/" },
  { what: "Presentation screenshots", who: "Public pages from the 19 websites a teen uses today, each shown with its address and captured 3 November 2026", url: "Used for illustration only. Those organisations do not run or endorse Teen Town." },
  { what: "Interface: React and React Router", who: "Meta and Remix, MIT License", url: "https://react.dev" },
  { what: "Fonts bundled with Fontsource", who: "Fontsource, MIT License", url: "https://fontsource.org" },
  { what: "Interaction ideas", who: "Inspired by the student project \"LunchLoop\" (larpathon-capitol)", url: "No code, art, names or colours were copied." },
];

const fmtMs = (ms: number | null) => (ms === null ? "No data yet" : `${(ms / 1000).toFixed(1)} s`);

function Metrics() {
  const m = metrics.use();
  const s = summarize(m);
  const ev = (k: string) => m.events[k] ?? 0;
  const rows: [string, string, string, string][] = [
    ["Time on task: \"find today's lunch\"", "Can people find it fast?", "median under 15 s", fmtMs(s.timeToFindLunchMs)],
    ["Bounce rate", "Do people explore past the first page?", "under 40 %", s.sessions ? `${s.bounceRate} %` : "No data yet"],
    ["Pages per session", "Depth of exploration", "over 2.5", s.sessions ? String(s.pagesPerSession) : "No data yet"],
    ["Click-through rate (CTR) on place cards", "Do the cards invite action?", "over 30 %", ev("town-open") ? `${s.ctr("building-select", "town-open")} %` : "No data yet"],
    ["Conversion: saved resource, printed sheet", "Did the site help someone act?", "over 15 % of sessions", `${ev("save")} saves, ${ev("print")} prints`],
    ["System Usability Scale (SUS)", "How easy it feels", "80 or higher", ""],
    ["Largest Contentful Paint (LCP)", "Loading speed", "under 2.5 s", "0.9 s or less"],
    ["Cumulative Layout Shift (CLS)", "Visual stability", "under 0.1", "0"],
    ["Interaction to Next Paint (INP)", "Responsiveness", "under 200 ms", ""],
    ["Lighthouse (Accessibility, Best Practices, SEO)", "Quality", "90+ (Accessibility 100)", "Accessibility 93 to 100, Best Practices 100, SEO 91"],
    ["axe and WAVE errors", "Accessibility", "0", ""],
  ];
  return (
    <>
      <div className={css.tableWrap}>
        <table className={css.table}>
          <caption className="visually-hidden">How we measure success</caption>
          <thead>
            <tr><th scope="col">Measure (industry term)</th><th scope="col">What it tells us</th><th scope="col">Target</th><th scope="col">Value now</th></tr>
          </thead>
          <tbody>
            {rows.map(([a, b, c, d]) => (
              <tr key={a}>
                <th scope="row">{a}</th>
                <td>{b}</td>
                <td>{c}</td>
                <td>{d || <span className={css.blank}>Not measured yet</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted">
        LCP, CLS and Lighthouse were measured on 3 November 2026 on the Town, Lunch, Work and Hours pages. The others are demo data from this device only ({s.sessions} {s.sessions === 1 ? "session" : "sessions"}). A real launch would use a privacy-friendly analytics tool such as Plausible or GA4.
      </p>
      <button type="button" className="btn btn--ghost btn--small" onClick={() => metrics.reset()}>Reset the demo numbers</button>
    </>
  );
}

export default function About() {
  const root = useRef<HTMLDivElement>(null);
  const go = useGo();
  usePageReveal(root);
  return (
    <div className="page" ref={root}>
      <div className="page-head">
        <h1 aria-label="About Teen Town"><Split text="About Teen Town" /></h1>
        <p className="lede">Alpharetta's guide for teens to give, work and go, made by students for our community.</p>
        <nav aria-label="On this page" className={css.toc}>
          {[["why", "Why"], ["checked", "How we checked"], ["sources-list", "Where it came from"], ["how", "How we made it"], ["decisions", "Why we chose this"], ["access", "Accessibility"], ["metrics", "Measuring success"], ["sources", "Sources"], ["privacy", "Privacy"], ["disclaimer", "Disclaimer"]].map(([id, t]) => (
            <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView(); document.getElementById(id)?.focus(); }}>{t}</a>
          ))}
        </nav>
      </div>

      <section id="why" tabIndex={-1} className={css.section} data-rise>
        <h2>Why we built it</h2>
        <p>Teens in Alpharetta need volunteer hours, want a first job, and look for places to go, but the rules and sign-up pages are spread across many websites. Teen Town puts them in one town: Give, Work and Go.</p>
      </section>

      <section id="checked" tabIndex={-1} className={css.section} data-rise>
        <h2>How we checked</h2>
        <p>Every card says where its information was read and the date we read it (2 November 2026). Where a first list disagreed with an organisation's own page, the official page won. We list employers only when their own page states a hiring age, and we show that quote with its link.</p>
        <p>Hours are only used to say "Open now" when they came from the organisation's or city's own information.</p>
        <p className={css.safety}>Ask a parent or guardian before you volunteer or take a job. Teen Town is a guide, not legal advice.</p>
      </section>

      <section id="sources-list" tabIndex={-1} className={css.section} data-rise>
        <h2>Where this information came from</h2>
        <ul className={css.sources}>
          {RESOURCES.map((r) => {
            const f = freshness(r);
            return (
              <li key={r.id}>
                <strong>{r.name}</strong> ({PLACES[r.place].name}) — {r.source.label}. <span className={css.url}>{r.source.url ?? "No web address"}</span>
                {readText(r) && <> · {readText(r)}</>}{f.text && <> · {f.text}</>}
              </li>
            );
          })}
          {EMPLOYERS.map((e) => (
            <li key={e.id}>
              <strong>{e.name}</strong> (Work) — hiring age quoted from the employer's own page. <span className={css.url}>{e.ageUrl}</span> · read 2 Nov 2026{e.confirmed ? ` · confirmed ${e.confirmed}` : ""}
            </li>
          ))}
        </ul>
        <p>Information was read on 2 November 2026. Landmark facts are summarised from Wikipedia (CC BY-SA) and the City's tourism site.</p>
      </section>

      <section id="how" tabIndex={-1} className={css.section} data-rise>
        <h2>How we made it</h2>
        <ol className={css.steps}>
          {STEPS.map((s) => (
            <li key={s.t}>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="decisions" tabIndex={-1} className={css.section} data-rise>
        <h2>Why we chose this</h2>
        <ul className={css.steps}>
          {DECISIONS.map((d) => (
            <li key={d.t}>
              <h3>{d.t}</h3>
              <p>{d.why}</p>
              <p className="small muted">Evidence: {d.proof}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="access" tabIndex={-1} className={css.section} data-rise>
        <h2>Accessibility</h2>
        <p>We aim for the Web Content Accessibility Guidelines (WCAG) 2.2, level AA.</p>
        <ul>
          <li>Every colour pair used for text was checked for contrast. Colour is never the only signal: statuses also have words and shapes.</li>
          <li>Everything works with a keyboard alone, and focus is always visible.</li>
          <li>The 3D town has a full flat version, and every building is also a real button.</li>
          <li>Settings let you calm all motion, enlarge text to 130 %, turn on high contrast, and use an easy-read font. Sound is off unless you turn it on.</li>
          <li>Pages reflow on screens 320 pixels wide and at 200 % zoom.</li>
        </ul>
        <p><strong>Known limits:</strong> the 3D town is a picture to screen readers, so we describe it and offer the list of places instead. On phones the twelve place labels are smaller and can overlap; zoom in, or use the 2D town.</p>
        <button type="button" className="btn btn--sun btn--small" onClick={() => { settings.set({ mode2D: true }); go("/"); }}>Open the 2D town</button>
      </section>

      <section id="metrics" tabIndex={-1} className={css.section} data-rise>
        <h2>How we measure success</h2>
        <Metrics />
      </section>

      <section id="sources" tabIndex={-1} className={css.section} data-rise>
        <h2>Sources and credits</h2>
        <ul className={css.sources}>
          {SOURCES.map((s) => (
            <li key={s.what}>
              <strong>{s.what}</strong> — {s.who}. <span className={css.url}>{s.url}</span>
              {s.note && <> {s.note}</>}
            </li>
          ))}
        </ul>
        <p>Every place card also shows its own source and when the team last checked it.</p>
      </section>

      <section id="privacy" tabIndex={-1} className={css.section} data-rise>
        <h2>Privacy</h2>
        <p>We collect nothing. No accounts, no names, no emails, no locations. Your hours log, age, job hunt, stamps and settings stay in this browser, and the numbers on this page are counted on this device only. The only outside request is the Google map, and only when you press "Show map".</p>
      </section>

      <section id="disclaimer" tabIndex={-1} className={css.section} data-rise>
        <h2>Disclaimer</h2>
        <p>Teen Town is a student project. It is not run by, or affiliated with, Fulton County Schools, Alpharetta High School, FBLA, the City of Alpharetta or any organisation listed. Ask a parent or guardian before you volunteer or take a job. Teen Town is a guide, not legal advice.</p>
      </section>
    </div>
  );
}
