// src/deck/scenes.ts
// The talk, in order. Each scene has a speaker, a time budget for the 7-minute limit, speaker notes, and beats: steps
// that play by themselves, and that the clicker can hurry along. The demos only touch the real site, through Pilot.
import gsap from "gsap";
import { createVortex, type Vortex } from "./vortex";
import { extraDevice, isLoaded, liveWindow, loadSite, setPose, type Pilot } from "./live";
import { EMPLOYER_COUNT, INK_ON_CREAM, MEASURED, PAGE_COUNT, RECORD_COUNT, SITES, SITE_COUNT, TASKS, TEAM, type Task } from "./content";

export type Ctx = { layer: HTMLElement; pilot: Pilot };
export type Beat = { run: (c: Ctx) => void | Promise<void>; hold?: number; gate?: boolean };
export type Scene = {
  id: string;
  title: string;
  speaker: "A" | "B" | "A + B";
  seconds: number;
  notes: string;
  bg: "paper" | "sky" | "storm";
  wipe?: boolean;
  demo?: boolean; // plays by itself after one press; the next press moves to the next slide
  enter: (c: Ctx) => void | Promise<void>;
  beats?: Beat[];
  leave?: (c: Ctx) => void | Promise<void>;
};

export const PEACH = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 9c-6.5 0-11 4.6-11 10.3C5 25 9.8 29 16 29s11-4 11-9.7C27 13.6 22.5 9 16 9Z" fill="#FF9A6B" stroke="#2B2118" stroke-width="1.8"/><path d="M16 10.5c-1.6 3.2-1.6 9.5 0 16" fill="none" stroke="#E5603A" stroke-width="1.4" stroke-linecap="round"/><path d="M16 9.5c.2-2 .9-3.6 2-4.7" fill="none" stroke="#8A5A33" stroke-width="1.8" stroke-linecap="round"/><path d="M17.6 6.2c2.6-2.4 6.3-2.4 8-1.1-1.4 2.5-5.1 3.6-8 1.1Z" fill="#5FB46F" stroke="#2B2118" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12.4" cy="18.6" r="1.1" fill="#2B2118"/><circle cx="19.6" cy="18.6" r="1.1" fill="#2B2118"/><path d="M14.5 21.6c.9.8 2.1.8 3 0" fill="none" stroke="#2B2118" stroke-width="1.3" stroke-linecap="round"/></svg>`;

const h = (parent: HTMLElement, cls: string, html = "", tag = "div") => {
  const e = document.createElement(tag);
  e.className = cls;
  e.innerHTML = html;
  parent.appendChild(e);
  return e;
};
const letters = (text: string) => text.split(" ").map((w) => `<span class="w">${[...w].map((c) => `<span class="ltr"><span>${c}</span></span>`).join("")}</span>`).join(`<span class="sp"> </span>`);
const riseLetters = (el: Element, delay = 0) => gsap.from(el.querySelectorAll(".ltr > span"), { yPercent: 110, rotate: 8, duration: .8, stagger: .035, delay, ease: "back.out(1.5)" });
const pop = (el: Element | Element[], delay = 0) => gsap.from(el, { scale: .6, autoAlpha: 0, y: 24, duration: .6, delay, stagger: .08, ease: "back.out(1.8)" });

// The left rail beside a live demo: one big word, and the steps ticking off as the cursor reaches them.
let railEl: HTMLElement | null = null;
function rail(c: Ctx, word: string, steps: string[], fact?: string) {
  railEl = h(c.layer, "rail", `
    <h2 class="word${word.length > 8 ? " long" : ""}">${letters(word)}</h2>
    <ol class="steps">${steps.map((s) => `<li><span class="dot"></span>${s}</li>`).join("")}</ol>
    ${fact ? `<p class="fact">${fact}</p>` : ""}`);
  riseLetters(railEl.querySelector(".word")!);
  pop([...railEl.querySelectorAll(".steps, .fact")], .35);
}
const tick = (n: number) => { railEl?.querySelectorAll(".steps li").forEach((li, i) => { li.classList.toggle("on", i === n); li.classList.toggle("done", i < n); }); };

async function ensureSite(route: string) {
  if (!isLoaded()) await loadSite(route);
}
const tab = (p: Pilot, to: string) => p.click(`[data-tabbar] a[href="#${to}"]`);
const closeSettings = (p: Pilot) => p.click('button[aria-label="Close settings"]');
const settingSwitch = (p: Pilot, name: string) => p.click(p.byText("label", name));

// ─── Opening ───
const title: Scene = {
  id: "title", title: "Teen Town", speaker: "A + B", seconds: 16, bg: "paper",
  notes: `A: Good morning, judges, and thanks for having us today. I'm Jishnu Hiremath.\n\nB: And I'm Lakshiet Dasari.\n\nA: And this is Teen Town. It puts everything a teen in Alpharetta needs in one place. (PRESS)`,
  enter(c) {
    h(c.layer, "sunburst");
    const s = h(c.layer, "title-wrap", `
      <div class="peach">${PEACH}</div>
      <h1>${letters("Teen Town")}</h1>
      <p class="tag">Give. Work. Go.</p>
      <p class="kicker">By: Jishnu Hiremath and Lakshiet Dasari</p>`);
    gsap.from(s.querySelector(".peach"), { y: -260, duration: 1.1, ease: "bounce.out" });
    gsap.to(s.querySelector(".peach"), { rotate: 5, y: -8, duration: 1.6, delay: 1.2, yoyo: true, repeat: -1, ease: "sine.inOut" });
    riseLetters(s.querySelector("h1")!, .35);
    gsap.from(s.querySelectorAll(".tag, .kicker"), { autoAlpha: 0, y: 16, duration: .7, delay: 1.1, stagger: .25 });
  },
};

const QUESTIONS = ["What's for lunch?", "Where do I log my hours?", "Who takes volunteers my age?", "Who would hire me?", "How do I even start?"];
const question: Scene = {
  id: "question", title: "You're 15", speaker: "A", seconds: 27, bg: "sky", wipe: true,
  notes: `A: Picture this. You're fifteen, you want more independence, and you've got questions.\n\nA: What's for lunch? Where do I log my hours? Who takes volunteers my age? Who would hire me? How do I even start?\n\nA: Jobs and volunteering are the big ones, but you also have to eat every day.\n\nA: These all sound easy, and they all have answers online. So let's go look. (PRESS)`,
  enter(c) {
    const s = h(c.layer, "ask");
    h(s, "ask-big", letters("You're 15."), "h2");
    riseLetters(s.querySelector(".ask-big")!);
    h(s, "ask-list");
  },
  beats: QUESTIONS.map((q, i) => ({
    hold: 1700,
    run: (c: Ctx) => {
      const b = h(c.layer.querySelector(".ask-list") as HTMLElement, `chip c${i}`, q);
      gsap.from(b, { scale: .5, autoAlpha: 0, y: 30, rotate: i % 2 ? 5 : -5, duration: .6, ease: "back.out(2)" });
    },
  })),
};

// ─── The mess, and the fusion ───
let vortex: Vortex | null = null;
const domain = (u: string) => u.split("/")[0]!.replace(/^www\./, "");
const SITE_BEATS = TASKS.map((task) => task.id);
const countOf = (t: Task) => SITES.filter((s) => s.task === t).length;

function chaosBeat(t: Task, i: number): Beat {
  return {
    hold: i === SITE_BEATS.length - 1 ? undefined : 6500,
    gate: i === SITE_BEATS.length - 1,
    run: (c) => {
      const label = c.layer.querySelector(".task") as HTMLElement;
      label.innerHTML = `<strong>${TASKS[i]!.label}</strong><span>${countOf(t)} pages</span>`;
      gsap.fromTo(label, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, ease: "power3.out" });
      const tabs = c.layer.querySelector(".tabs") as HTMLElement;
      const counter = c.layer.querySelector(".count b") as HTMLElement;
      const idx = SITES.map((s, k) => ({ s, k })).filter((x) => x.s.task === t);
      idx.forEach(({ s, k }, n) => gsap.delayedCall(n * .34, () => {
        vortex?.arrive(k);
        const e = h(tabs, "t", domain(s.url));
        gsap.from(e, { width: 0, autoAlpha: 0, duration: .3 });
        counter.textContent = String(vortex?.shownCount() ?? 0);
        gsap.fromTo(counter, { scale: 1.4 }, { scale: 1, duration: .35, ease: "back.out(3)" });
      }));
    },
  };
}

const storm: Scene = {
  id: "storm", title: "The mess → one town", speaker: "A", seconds: 50, bg: "storm", wipe: true,
  notes: `A: Let's start with lunch. That's three pages: the menu, the prices, and meal help.\n\nA: Logging your hours takes four more, because every organization does it differently.\n\nA: Volunteering is eight different websites, and on every one you're digging around for the same thing: am I old enough?\n\nA: Work is five more sites, one for each employer.\n\nA: And the work permit you need first? That's split between the state and your school.\n\nA: (Pause. Look at the judges.) That's twenty-three pages on nineteen websites, just for one fifteen-year-old.\n\nA: And honestly, none of these sites are bad. They just don't connect, and nobody ever put them together. So we did. (PRESS, then say nothing while the pages fuse. When the town appears, let it land for a second.)`,
  async enter(c) {
    h(c.layer, "tabs");
    h(c.layer, "task");
    h(c.layer, "count", `<b>0</b><span>open tabs</span>`);
    const host = h(c.layer, "gl");
    h(c.layer, "flash");
    vortex?.dispose();
    vortex = await createVortex(host);
  },
  beats: [
    ...SITE_BEATS.map(chaosBeat),
    {
      run: async (c) => {
        const v = vortex;
        if (!v) return;
        const count = c.layer.querySelector(".count") as HTMLElement;
        const num = count.querySelector("b") as HTMLElement;
        count.querySelector("span")!.textContent = "open tabs";
        gsap.to(c.layer.querySelector(".task"), { autoAlpha: 0, duration: .4 });
        gsap.to(c.layer.querySelectorAll(".tabs .t"), { y: -60, autoAlpha: 0, duration: .5, stagger: .02, ease: "power2.in" });
        gsap.to(c.layer.querySelector(".tabs"), { yPercent: -100, autoAlpha: 0, duration: .5, delay: .6, ease: "power2.in" });
        gsap.to(count, { backgroundColor: "rgba(15, 18, 20, 0)", duration: .5 });
        const roll = { n: PAGE_COUNT };
        gsap.to(roll, { n: 1, duration: 2.8, ease: "power2.in", onUpdate: () => { num.textContent = String(Math.round(roll.n)); } });
        gsap.to(count, { left: "50%", top: "50%", xPercent: -50, yPercent: -50, scale: 1.5, duration: 2.2, ease: "power3.inOut" });
        let loading: Promise<void> = Promise.resolve();
        gsap.delayedCall(1.2, () => { setPose("full", 0); loading = loadSite("/"); });
        const flash = c.layer.querySelector(".flash") as HTMLElement;
        await v.fuse(() => {
          document.body.dataset.bg = "sky";
          c.layer.querySelector(".gl")?.classList.add("clear");
          gsap.to(count, { scale: 4, autoAlpha: 0, duration: .4, ease: "power2.in" });
          gsap.fromTo(flash, { autoAlpha: 0, scale: .2 }, { autoAlpha: 1, scale: 1.4, duration: .22, ease: "power2.out" });
          gsap.to(flash, { autoAlpha: 0, duration: .9, delay: .24 });
        });
        await loading;
        await new Promise((r) => window.setTimeout(r, 350));
        await v.dissolve(.8);
        vortex = null;
      },
    },
  ],
  leave() { vortex?.dispose(); vortex = null; },
};

// ─── The demos: the real site, driven by its real controls ───
const give: Scene = {
  id: "give", title: "Give", speaker: "B", seconds: 46, bg: "sky", demo: true,
  notes: `B: (PRESS) This is our actual website, running live. That's Alpharetta, with twelve real places to explore.\n\nB: Say you're fifteen and you want to volunteer. Places that don't fit fade out, but they stay on the map, so you can see what's ahead.\n\nB: Let's open one up. It shows who can come, what to bring, what to expect, and how to sign up.\n\nB: Now look right here. You can see where this came from and when we checked it. All thirty-five records show that, and if sources disagreed, we trusted the organization's own page. If a teen shows up somewhere because of us, we have to get it right.`,
  async enter(c) {
    await ensureSite("/");
    const w = liveWindow();
    if (w && w.location.hash !== "#/") w.location.hash = "#/";
    setPose("rail", 1.1);
    rail(c, "Give.", ["Say your age", "Pick Volunteer", "Open a place", "See the source"], `${RECORD_COUNT} records, all cited`);
  },
  beats: [
    { hold: 1000, run: async ({ pilot: p }) => {
      tick(0);
      await p.wait(5000);
      await p.click(p.byText("header button", "Filters"));
      await p.choose("#town-filters select", "15");
    } },
    { hold: 7500, run: async ({ pilot: p }) => { tick(1); await p.click(p.byText("#town-filters button", "Volunteer")); } },
    { hold: 1000, run: async ({ pilot: p }) => {
      tick(2);
      await p.click('nav[aria-label="Places in Teen Town"] button[aria-label^="Outdoors"]');
      await p.wait(1100);
      await p.scrollTo(p.byText("[data-panel] h3", "Furkids"));
    } },
    { hold: 1000, run: async ({ pilot: p }) => { await p.hover(p.byText("[data-panel] a", "Sign up")); } },
    { hold: 14000, run: async ({ pilot: p }) => {
      tick(3);
      const links = p.byText("[data-panel] a", "Sign up");
      await p.hover(() => {
        // the "Read from…" line on the same card as the sign-up button
        for (let e = links()?.parentElement; e; e = e.parentElement) {
          const line = [...e.querySelectorAll("p")].find((x) => x.textContent?.startsWith("Read from"));
          if (line) return line;
        }
        return null;
      });
    } },
    { run: async ({ pilot: p }) => { await p.click('[data-panel] button[aria-label^="Close"]'); tick(4); } },
  ],
};

const work: Scene = {
  id: "work", title: "Work", speaker: "A", seconds: 48, bg: "sky", demo: true,
  notes: `A: (PRESS) Here's what every fifteen-year-old wants to know: can I work today? The site checks Georgia's Department of Labor rules against today's date and tells you how many hours you can work and when.\n\nA: Next is the permit. Instead of bouncing between a state page and a school page, you get one checklist you can tick off.\n\nA: Then, the actual jobs. We only list an employer if its own page gives a hiring age, and we quote it. Publix says at least fourteen, so you're good. Add it to your job hunt. Chuck E. Cheese says fifteen, so add that too. Now they're both in one list, and you can update each one as you apply.`,
  enter(c) {
    setPose("rail", .6);
    rail(c, "Work.", ["Can I work today?", "Get the permit", "Find and track jobs"], `${EMPLOYER_COUNT} employers, each quoted`);
  },
  beats: [
    { hold: 12500, run: async ({ pilot: p }) => { tick(0); await tab(p, "/work"); await p.wait(700); await p.scrollTo("#can-work"); } },
    { hold: 4000, run: async ({ pilot: p }) => {
      tick(1);
      await p.scrollTo("#permit");
      await p.click('section[aria-labelledby="permit"] li:nth-child(1) input');
      await p.click('section[aria-labelledby="permit"] li:nth-child(2) input');
    } },
    { hold: 500, run: async ({ pilot: p }) => {
      tick(2);
      await p.scrollTo("#jobs");
      await p.wait(6000);
      const addJob = (name: string) => () => p.byText("li", name)()?.querySelector<HTMLButtonElement>('[class*="empActions"] button');
      await p.hover(addJob("Publix at Alpharetta"));
      await p.wait(3500);
      await p.click(addJob("Publix at Alpharetta"));
      await p.wait(1200);
      await p.click(addJob("Chuck E. Cheese"));
      await p.wait(400);
      await p.scrollTo("#my-hunt", .2);
      await p.wait(600);
      await p.choose('section[aria-labelledby="my-hunt"] li:nth-child(1) select', "Applied");
    } },
    { run: () => { tick(3); } },
  ],
};

const log: Scene = {
  id: "log", title: "Log", speaker: "B", seconds: 30, bg: "sky", demo: true,
  notes: `B: (PRESS) Now, volunteer hours. Usually every organization keeps its own record. Here you just type it in once, like three hours at North Fulton Community Charities.\n\nB: And check out the tree. It grows as your hours go up, and so does the one in the town.\n\nB: If you need proof, you can print a sheet for your supervisor to sign. You don't need an account, and your hours stay on your device.`,
  enter(c) {
    setPose("rail", .6);
    rail(c, "Log.", ["Type it once", "Watch it grow", "Print to sign"], "No account. Stays on this device.");
  },
  beats: [
    { hold: 500, run: async ({ pilot: p }) => {
      tick(0);
      await tab(p, "/hours");
      await p.wait(700);
      await p.type("#log-org", "North Fulton Community Charities (NFCC)");
      await p.type("#log-hours", "3");
    } },
    { hold: 4000, run: async ({ pilot: p }) => {
      tick(1);
      await p.click(p.byText('button[type="submit"]', "Add hours"));
      await p.scrollTo("#totals", .15);
    } },
    { hold: 3500, run: async ({ pilot: p }) => { tick(2); await p.scrollTo("#entries"); await p.hover(p.byText("button", "Print")); } },
    { run: () => { tick(3); } },
  ],
};

const lunch: Scene = {
  id: "lunch", title: "Lunch", speaker: "A", seconds: 42, bg: "sky", demo: true,
  notes: `A: (PRESS) Work and volunteering aren't the only problems, though. There's also food. The menu, prices and meal help are all on separate pages, and if you're new, you're starting from zero.\n\nA: Here's the menu at Alpharetta High. The district posts one month at a time, so we mark what repeats.\n\nA: See something you like? Add it to your plan. Then Plan my week lays it all out, and you can print it. So you know what you're getting before you're in line, even on your first day.\n\nA: That's work, volunteering and food in one town. So how did we build it?`,
  enter(c) {
    setPose("rail", .6);
    rail(c, "Lunch.", ["Today's menu", "Tap a day", "Add to my plan", "See my week"], "Fulton County Schools menu");
  },
  beats: [
    { hold: 12500, run: async ({ pilot: p }) => { tick(0); await tab(p, "/lunch"); } },
    { hold: 6500, run: async ({ pilot: p }) => {
      tick(1);
      await p.click(() => {
        const days = [...(liveWindow()?.document.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])];
        const i = days.findIndex((d) => d.getAttribute("aria-selected") === "true");
        return days[i < days.length - 1 ? i + 1 : i - 1];
      });
    } },
    { hold: 200, run: async ({ pilot: p }) => {
      tick(2);
      await p.click('button[aria-pressed="false"][aria-label^="Add "]');
      await p.click('button[aria-pressed="false"][aria-label^="Add "]');
    } },
    { hold: 4000, run: async ({ pilot: p }) => {
      tick(3);
      await p.scrollTo(p.byText("h1", "School lunch"), .1);
      await p.click(p.byText("button", "Plan my week"));
      await p.wait(500);
      // The plan opens on the week the menu shows; if nothing is planned there, step forward a week.
      if (!liveWindow()?.document.querySelector('button[aria-label^="Remove "]')) await p.click('button[aria-label="Next week"]');
      await p.hover(p.byText("button", "Print my week"));
    } },
    { run: () => { tick(4); } },
  ],
};

// ─── How we made it ───
const planning: Scene = {
  id: "plan", title: "How we built it", speaker: "B", seconds: 53, bg: "sky", wipe: true,
  notes: `B: (PRESS) We started by going through those twenty-three pages, then we surveyed students and families. The information wasn't missing, it was just scattered. So we put it all in one place.\n\nB: We sketched it on paper before writing any code, and we went with a town because it feels like somewhere you'd explore, not a form you fill out.\n\nB: We built it with React, which lets us reuse the same pieces on every page, and three.js, which draws the 3D town in your browser. We also keep all our colors, fonts and spacing in one file, called design tokens, so everything matches.\n\nB: Then we checked every record at its source, watched real people use the site on phones, tablets and laptops, and fixed whatever confused them.`,
  enter(c) {
    setPose("hidden");
    const stops: [string, string, string][] = [
      ["Research", `${PAGE_COUNT} pages, ${SITE_COUNT} sites`, "Audit, survey, interviews"],
      ["Design", `${INK_ON_CREAM}:1 contrast`, "Paper wireframes first"],
      ["Build", "React + three.js", "One set of design tokens"],
      ["Check", `${RECORD_COUNT} records`, "Each read at its own source"],
      TEAM.userTest
        ? ["Test", `${TEAM.userTest.finished} of ${TEAM.userTest.testers} teens`, `${TEAM.userTest.task} in under ${TEAM.userTest.seconds} s`]
        : ["Test", "Real people", "Phones, tablets and laptops"],
    ];
    const s = h(c.layer, "road-wrap");
    const W = 1000;
    const path = `M 0 120 C 120 20, 200 200, 320 110 S 520 10, 640 110 S 860 210, 1000 90`;
    s.innerHTML = `
      <h2 class="road-title">${letters("How we built it")}</h2>
      <div class="road">
        <svg viewBox="0 0 ${W} 220" preserveAspectRatio="none" aria-hidden="true">
          <path class="asphalt" d="${path}"/><path class="lane" d="${path}"/>
        </svg>
        <div class="pip">${PEACH}</div>
      </div>
      <ol class="stops">${stops.map(([a, b, d]) => `<li><strong>${a}</strong><b>${b}</b><span>${d}</span></li>`).join("")}</ol>`;
    riseLetters(s.querySelector(".road-title")!);
    const asphalt = s.querySelector<SVGPathElement>(".asphalt")!;
    const len = asphalt.getTotalLength();
    gsap.fromTo([asphalt, s.querySelector(".lane")], { attr: { "stroke-dasharray": len, "stroke-dashoffset": len } }, { attr: { "stroke-dashoffset": 0 }, duration: 3, ease: "power1.inOut", onComplete() { s.querySelector(".lane")?.setAttribute("stroke-dasharray", "18 18"); } });
    const pip = s.querySelector<HTMLElement>(".pip")!;
    const road = s.querySelector<HTMLElement>(".road")!;
    const p = { t: 0 };
    gsap.to(p, { t: 1, duration: 3, ease: "power1.inOut", onUpdate() {
      const pt = asphalt.getPointAtLength(p.t * len);
      gsap.set(pip, { x: pt.x / W * road.clientWidth, y: pt.y / 220 * road.clientHeight, rotate: p.t * 720 });
    } });
    pop([...s.querySelectorAll(".stops li")], .5);
  },
};

const forEveryone: Scene = {
  id: "ux", title: "For everyone", speaker: "A", seconds: 32, bg: "sky", wipe: true, demo: true,
  notes: `A: (PRESS) It has to work for the whole community, so watch this.\n\nA: There's high contrast, an easy-read font made for low vision, and text up to one hundred thirty percent. It's all live, and saved on your device.\n\nA: Our main text has a contrast ratio of 13.9 to 1, when the standard asks for 4.5. And if you can't use 3D, or don't want to, you get this: the whole town in 2D, with the same information.`,
  enter(c) {
    setPose("rail", 1);
    rail(c, "For everyone.", ["High contrast", "Easy-read font", "Bigger text", "2D town"], "Aiming for WCAG 2.2 AA");
  },
  beats: [
    { hold: 4500, run: async ({ pilot: p }) => {
      tick(0);
      await p.wait(2500);
      await p.click(p.byText("header button", "Settings"));
      await settingSwitch(p, "High contrast");
      tick(1);
      await settingSwitch(p, "Easy-read font");
      tick(2);
      await p.click('button[aria-label="A++, largest text"]');
      await closeSettings(p);
    } },
    { hold: 3000, run: async ({ pilot: p }) => {
      tick(3);
      await p.click(p.byText("header button", "Settings"));
      await settingSwitch(p, "High contrast");
      await settingSwitch(p, "Easy-read font");
      await p.click('button[aria-label="A, normal text"]');
      await settingSwitch(p, "2D town");
      await closeSettings(p);
      await tab(p, "/");
    } },
    { run: () => { tick(4); } },
  ],
  leave(c) { c.pilot.resetSettings(); },
};

let extras: HTMLElement[] = [];
const devices: Scene = {
  id: "devices", title: "Every screen", speaker: "B", seconds: 18, bg: "sky",
  notes: `B: (PRESS) Here's the site running live on a laptop, a tablet and a phone. The header, tab bar and colors stay the same on all three, so it feels familiar on whatever you're using.`,
  enter(c) {
    setPose("laptop", 1);
    const s = h(c.layer, "devices");
    h(s, "dev-title", letters("One site. Every screen."), "h2");
    riseLetters(s.querySelector(".dev-title")!);
    const H = window.innerHeight;
    const scaleT = (H * .6) / 1100;
    const scaleP = (H * .6) / 844;
    const row = h(s, "dev-row");
    extras = [extraDevice(row, "/work", 820, 1100, scaleT, "tablet"), extraDevice(row, "/lunch", 390, 844, scaleP, "phone")];
    extras.forEach((e, i) => gsap.from(e, { y: H, rotate: i ? 8 : -6, duration: 1, delay: .5 + i * .2, ease: "power3.out" }));
    h(s, "dev-caps", `<span>Laptop</span><span>Tablet</span><span>Phone</span>`);
  },
  leave() { extras.forEach((e) => e.remove()); extras = []; },
};

const metricsScene: Scene = {
  id: "metrics", title: "How we'll know it works", speaker: "B", seconds: 39, bg: "sky", wipe: true,
  notes: `B: (PRESS) A website only works if it actually helps people, so we planned three ways to measure that.\n\nB: First is time on task. We time someone finding today's lunch, and if it takes more than fifteen seconds, we've got a problem.\n\nB: Second is bounce rate, how many people leave after one page. Under forty percent means people are exploring.\n\nB: Last is Largest Contentful Paint, which is how long the biggest thing on the page takes to show up. Google's goal is under two and a half seconds, and on a laptop every page loads in half a second.`,
  enter(c) {
    setPose("hidden");
    const tiles: [string, string, string, string, string][] = [
      ["Can people find things fast?", "Under 15 seconds", "Time on task", "We time someone finding today's lunch.", TEAM.userTest ? `Tested: ${TEAM.userTest.seconds} s` : ""],
      ["Do people look around?", "Under 40%", "Bounce rate", "The share of visitors who leave after one page.", ""],
      ["Does it load fast?", "Under 2.5 seconds", "Largest Contentful Paint", "How long until the biggest thing on the page appears.", `Measured: ${MEASURED.lcp}`],
    ];
    const s = h(c.layer, "metrics");
    s.innerHTML = `
      <h2>${letters("How we'll know it works")}</h2>
      <ul>${tiles.map(([q, goal, term, plain, got]) => `<li><strong>${q}</strong><b>${goal}</b><span class="term">${term}</span><span>${plain}</span>${got ? `<em>${got}</em>` : ""}</li>`).join("")}</ul>`;
    riseLetters(s.querySelector("h2")!);
    pop([...s.querySelectorAll("li")], .4);
  },
};

const close: Scene = {
  id: "close", title: "One town", speaker: "A + B", seconds: 14, bg: "sky", wipe: true,
  notes: `A: (PRESS) So, twenty-three pages and nineteen websites.\n\nB: Now it's just one town.\n\nA: We built it for every teen in Alpharetta who just had a simple question.\n\nB: Thanks for listening. We'd love your questions. (PRESS once more when the first question comes, so the site fills the screen.)`,
  enter(c) {
    setPose("rail", 0);
    const w = liveWindow();
    if (w) {
      w.location.hash = "#/";
      window.setTimeout(() => w.document.dispatchEvent(new (w as Window & typeof globalThis).KeyboardEvent("keydown", { key: "p" })), 1800);
    }
    rail(c, "One town.", [], "Thank you. Questions?");
  },
  beats: [
    { gate: true, run: () => {} },
    { run: (c) => { gsap.to(c.layer.querySelector(".rail"), { autoAlpha: 0, duration: .4 }); setPose("full", 1); } },
  ],
};

export const SCENES: Scene[] = [title, question, storm, give, work, log, lunch, planning, forEveryone, devices, metricsScene, close];
