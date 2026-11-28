// src/deck/live.ts
// The real website, running inside the deck. One iframe stays alive through the whole talk, so age, hours and stamps
// carry from demo to demo exactly as they would for a visitor. Pilot drives it with a visible cursor by clicking the
// site's real controls, and stops the moment a presenter touches the page.
import gsap from "gsap";

const SITE = "./index.html";
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

export type Pose = "hidden" | "full" | "rail" | "laptop";

const box = document.createElement("div");
box.className = "live";
box.dataset.pose = "hidden";
const frame = document.createElement("iframe");
frame.title = "Teen Town, the live website";
frame.setAttribute("allow", "clipboard-write");
box.appendChild(frame);
let pose: Pose = "hidden";
let onHuman = () => {};
let onKey: (e: KeyboardEvent) => void = () => {};

export const liveEl = box;
export const setHumanListener = (f: () => void) => { onHuman = f; };
export const setKeyListener = (f: (e: KeyboardEvent) => void) => { onKey = f; };

const geometry = (p: Pose) => {
  const W = window.innerWidth;
  const H = window.innerHeight;
  if (p === "rail") { const s = .7; return { x: W - W * s - W * .022, y: (H - H * s) / 2, scale: s, radius: 26 / s }; }
  if (p === "laptop") { const s = .46; return { x: W * .025, y: (H - H * s) / 2, scale: s, radius: 22 / s }; }
  return { x: 0, y: 0, scale: 1, radius: 0 };
};

export function setPose(p: Pose, seconds = 1) {
  pose = p;
  box.dataset.pose = p;
  const g = geometry(p);
  gsap.killTweensOf(box);
  if (p === "hidden") { gsap.set(box, { autoAlpha: 0 }); return; }
  gsap.to(box, { autoAlpha: 1, x: g.x, y: g.y, scale: g.scale, borderRadius: g.radius, duration: seconds, ease: "power3.inOut" });
}
window.addEventListener("resize", () => setPose(pose, 0));

const doc = () => frame.contentDocument;
const win = () => frame.contentWindow as (Window & typeof globalThis) | null;
export const liveWindow = win;

// Load the site, wait for it to be really drawn: the page's heading or town canvas on screen, or give up after 6 s.
export async function loadSite(route = "/") {
  const url = `${SITE}#${route}`;
  if (frame.src && win()?.location.href.includes("index.html")) {
    win()!.location.reload();
    await new Promise((r) => { frame.addEventListener("load", r, { once: true }); });
  } else {
    frame.src = url;
    await new Promise((r) => { frame.addEventListener("load", r, { once: true }); });
  }
  wire();
  const t0 = performance.now();
  while (performance.now() - t0 < 6000) {
    if (doc()?.querySelector("main canvas, main h1")) break;
    await sleep(60);
  }
}
export const isLoaded = () => !!frame.src && !!doc()?.querySelector("main");

let cursor: HTMLElement | null = null;
const at = { x: 0, y: 0 }; // where the cursor's tip is now
function wire() {
  const d = doc();
  if (!d) return;
  const style = d.createElement("style");
  // The site scrolls smoothly by itself, which would fight the cursor's own gliding.
  style.textContent = `
    html { scroll-behavior: auto !important; }
    #deck-cursor { position: fixed; left: 0; top: 0; width: 34px; height: 34px; z-index: 99999; pointer-events: none; opacity: 0; will-change: transform;
      filter: drop-shadow(0 3px 4px rgba(30, 43, 36, .45)); }
    .deck-ripple { position: fixed; width: 54px; height: 54px; margin: -27px 0 0 -27px; border-radius: 50%; border: 4px solid #ff8a5b;
      z-index: 99998; pointer-events: none; }`;
  d.head.appendChild(style);
  cursor = d.createElement("div");
  cursor.id = "deck-cursor";
  cursor.innerHTML = `<svg viewBox="0 0 32 32" width="34" height="34"><path d="M6 3l20 13-9 2.2L12.5 27z" fill="#ffc247" stroke="#2b2118" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  d.body.appendChild(cursor);
  at.x = innerWidth * .5;
  at.y = innerHeight * .62;
  gsap.set(cursor, { x: at.x, y: at.y });
  d.addEventListener("pointerdown", (e) => { if (e.isTrusted) onHuman(); }, true);
  d.addEventListener("wheel", (e) => { if (e.isTrusted) onHuman(); }, { capture: true, passive: true });
  // Focus lives in the iframe after every page change, so the clicker has to keep working from in there.
  d.addEventListener("keydown", (e) => {
    const tag = (e.target as HTMLElement).tagName;
    // A clicker's page keys always work. Other keys stay with the page while someone is using one of its controls.
    if (e.key === "PageDown" || e.key === "PageUp") { e.preventDefault(); onKey(e); return; }
    if (["INPUT", "SELECT", "TEXTAREA"].includes(tag)) return;
    if (e.key === " " && ["BUTTON", "A"].includes(tag)) return;
    if ([" ", "ArrowRight", "ArrowLeft", "Home", "f", "n"].includes(e.key)) { e.preventDefault(); onKey(e); }
  }, true);
}

// Pilot: every step finds a real element and does what a visitor would do to it.
export class Pilot {
  fast = false;
  stopped = false;
  private async pause(ms: number) { if (!this.fast && !this.stopped) await sleep(ms); }
  private async find(q: string | (() => Element | null | undefined), wait = 4000): Promise<HTMLElement | null> {
    const t0 = performance.now();
    while (performance.now() - t0 < wait && !this.stopped) {
      const el = typeof q === "string" ? doc()?.querySelector(q) : q();
      if (el) return el as HTMLElement;
      await sleep(50);
    }
    return null;
  }
  // The nearest part of the page that really scrolls: a panel, or the page itself.
  private scroller(el: HTMLElement) {
    const w = win()!;
    for (let p = el.parentElement; p && p !== doc()!.body; p = p.parentElement) {
      const o = w.getComputedStyle(p).overflowY;
      if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight + 1) return p;
    }
    return doc()!.scrollingElement as HTMLElement;
  }
  // Glide the page so the element sits at this height (0 to 1 down the visible area). The cursor stays put meanwhile.
  private async glideTo(el: HTMLElement, at: number) {
    const sc = this.scroller(el);
    const isPage = sc === doc()!.scrollingElement;
    const top = isPage ? 0 : sc.getBoundingClientRect().top;
    const height = isPage ? win()!.innerHeight : sc.clientHeight;
    const to = Math.max(0, sc.scrollTop + el.getBoundingClientRect().top - top - height * at);
    const k = { y: sc.scrollTop };
    const dist = Math.abs(to - k.y);
    if (dist < 2 || this.stopped) return;
    await gsap.to(k, { y: to, duration: this.fast ? 0 : Math.min(1.5, .55 + dist / 1100), ease: "sine.inOut", onUpdate: () => { sc.scrollTop = k.y; } });
  }
  private async moveTo(el: HTMLElement) {
    if (this.stopped) return;
    const r0 = el.getBoundingClientRect();
    const vh = win()?.innerHeight ?? 800;
    if (r0.top < 80 || r0.bottom > vh - 110) await this.glideTo(el, .42);
    if (this.stopped || !cursor) return;
    const r = el.getBoundingClientRect();
    // A gentle arc, the way a hand moves a mouse: never a straight, robotic line.
    const from = { ...at };
    const to = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const bend = { x: (from.x + to.x) / 2 - dy * .14, y: (from.y + to.y) / 2 + dx * .14 };
    gsap.to(cursor, { opacity: 1, duration: .2 });
    const k = { t: 0 };
    const c = cursor;
    await gsap.to(k, {
      t: 1, duration: this.fast ? 0 : Math.min(1.3, .5 + dist / 1000), ease: "power2.inOut",
      onUpdate: () => {
        const u = 1 - k.t;
        at.x = u * u * from.x + 2 * u * k.t * bend.x + k.t * k.t * to.x;
        at.y = u * u * from.y + 2 * u * k.t * bend.y + k.t * k.t * to.y;
        gsap.set(c, { x: at.x - 6, y: at.y - 3 });
      },
    });
  }
  private ripple(el: HTMLElement) {
    const d = doc();
    if (!d || this.fast) return;
    const r = el.getBoundingClientRect();
    const s = d.createElement("div");
    s.className = "deck-ripple";
    s.style.left = `${r.left + r.width / 2}px`;
    s.style.top = `${r.top + r.height / 2}px`;
    d.body.appendChild(s);
    gsap.fromTo(s, { scale: .3, opacity: 1 }, { scale: 1.3, opacity: 0, duration: .55, ease: "power2.out", onComplete: () => s.remove() });
  }
  // The cursor dips as it clicks, so a click can be seen.
  private async press(el: HTMLElement) {
    this.ripple(el);
    if (!cursor || this.fast) return;
    await gsap.to(cursor, { scale: .8, duration: .09, yoyo: true, repeat: 1, ease: "sine.inOut", transformOrigin: "6px 3px" });
  }
  byText(selector: string, text: string | RegExp) {
    return () => [...(doc()?.querySelectorAll<HTMLElement>(selector) ?? [])].find((e) => (typeof text === "string" ? e.textContent?.includes(text) : text.test(e.textContent ?? "")));
  }
  async wait(ms: number) { await this.pause(ms); }
  async click(q: string | (() => Element | null | undefined)) {
    const el = await this.find(q);
    if (!el || this.stopped) return false;
    await this.moveTo(el);
    if (this.stopped) return false;
    await this.press(el);
    el.click();
    await this.pause(420);
    return true;
  }
  async hover(q: string | (() => Element | null | undefined)) {
    const el = await this.find(q);
    if (el && !this.stopped) await this.moveTo(el);
  }
  async scrollTo(q: string | (() => Element | null | undefined), at = .1) {
    const el = await this.find(q);
    if (!el || this.stopped) return;
    await this.glideTo(el, at);
    await this.pause(250);
  }
  async choose(q: string, value: string) {
    const el = await this.find(q) as HTMLSelectElement | null;
    if (!el || this.stopped) return;
    await this.moveTo(el);
    await this.press(el);
    Object.getOwnPropertyDescriptor(win()!.HTMLSelectElement.prototype, "value")!.set!.call(el, value);
    el.dispatchEvent(new (win()!.Event)("change", { bubbles: true }));
    await this.pause(450);
  }
  async type(q: string, text: string) {
    const el = await this.find(q) as HTMLInputElement | null;
    if (!el || this.stopped) return;
    await this.moveTo(el);
    await this.press(el);
    const set = Object.getOwnPropertyDescriptor(win()!.HTMLInputElement.prototype, "value")!.set!;
    const fire = (v: string) => { set.call(el, v); el.dispatchEvent(new (win()!.Event)("input", { bubbles: true })); };
    if (this.fast) { fire(text); return; }
    for (let i = 1; i <= text.length; i++) {
      if (this.stopped) return;
      if (this.fast) { fire(text); return; }
      fire(text.slice(0, i));
      await sleep(38);
    }
    await this.pause(200);
  }
  // Between steps nothing should hold focus, so the clicker's arrow keys reach the deck.
  letGo() {
    if (this.stopped) return;
    (doc()?.activeElement as HTMLElement | null)?.blur?.();
    frame.blur();
    window.focus();
  }
  // Put the comfort settings back, whatever state an interrupted demo left them in.
  resetSettings() {
    const d = doc();
    if (!d) return;
    const button = (t: string) => [...d.querySelectorAll<HTMLElement>("header button")].find((b) => b.textContent?.includes(t));
    if (!d.querySelector('button[aria-label="Close settings"]')) button("Settings")?.click();
    window.setTimeout(() => {
      d.querySelectorAll<HTMLInputElement>('[role="dialog"] input[role="switch"]:checked').forEach((i) => i.click());
      d.querySelector<HTMLElement>('button[aria-label="A, normal text"]')?.click();
      d.querySelector<HTMLElement>('button[aria-label="Close settings"]')?.click();
    }, 80);
  }
  hideCursor() { if (cursor) gsap.to(cursor, { opacity: 0, duration: .2 }); }
  stop() { this.stopped = true; this.hideCursor(); }
}

// A second or third real copy of the site, for the three-devices scene.
export function extraDevice(parent: HTMLElement, route: string, w: number, h: number, scale: number, className: string) {
  const shell = document.createElement("div");
  shell.className = `device ${className}`;
  shell.style.width = `${w * scale}px`;
  shell.style.height = `${h * scale}px`;
  const f = document.createElement("iframe");
  f.title = `Teen Town at ${w} pixels wide`;
  f.src = `${SITE}#${route}`;
  f.style.width = `${w}px`;
  f.style.height = `${h}px`;
  f.style.transform = `scale(${scale})`;
  // These copies grab focus as they load, so the clicker has to work from inside them too.
  f.addEventListener("load", () => {
    f.contentDocument?.addEventListener("keydown", (e) => {
      if ([" ", "ArrowRight", "ArrowLeft", "PageDown", "PageUp"].includes(e.key)) { e.preventDefault(); onKey(e); }
    }, true);
    f.blur();
    window.focus();
  });
  shell.appendChild(f);
  parent.appendChild(shell);
  return shell;
}
