// src/deck/main.ts
// The deck's engine: which scene is on, its beats, the clicker, the cloud wipe between scenes, and the link to the
// presenter window. Right, Space or PageDown goes forward; Left or PageUp goes back; F is full screen; N opens notes.
import "../styles/tokens.css";
import "./deck.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/plus-jakarta-sans";
import gsap from "gsap";
import { liveEl, Pilot, setHumanListener, setKeyListener, setPose } from "./live";
import { PEACH, SCENES } from "./scenes";
import { startPresenter } from "./presenter";

export const CHANNEL = "teen-town-deck";

if (new URLSearchParams(location.search).has("presenter")) startPresenter();
else startDeck();

function startDeck() {
  // Every run starts as a first-time visitor: no age, no hours, no stamps, no leftover numbers.
  for (const k of Object.keys(localStorage)) if (k.startsWith("tt-")) localStorage.removeItem(k);
  for (const k of Object.keys(sessionStorage)) if (k.startsWith("tt-")) sessionStorage.removeItem(k);

  const bc = new BroadcastChannel(CHANNEL);
  document.body.dataset.bg = "paper";
  document.body.innerHTML = `
    <div class="clouds" aria-hidden="true">
      <i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i><i class="cloud c4"></i>
    </div>
    <main id="layer"></main>
    <div class="wipe" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="road-progress" aria-hidden="true"><span></span><div class="mini">${PEACH}</div></div>`;
  document.body.insertBefore(liveEl, document.getElementById("layer"));
  const layer = document.getElementById("layer") as HTMLElement;
  gsap.set(".wipe i", { xPercent: -130 });
  const bar = document.querySelector(".road-progress span") as HTMLElement;
  const mini = document.querySelector(".road-progress .mini") as HTMLElement;

  let index = -1;
  let run = 0; // bumps on every scene change, so anything still playing from the old scene stops itself
  let state: "changing" | "running" | "holding" | "end" = "end";
  let pilot = new Pilot();
  let release: (() => void) | null = null;
  let started = false;

  const sendState = () => {
    document.body.dataset.scene = SCENES[index]?.id ?? "";
    document.body.dataset.state = state;
    bc.postMessage({ type: "state", index, state, started });
    const p = SCENES.length > 1 ? index / (SCENES.length - 1) : 0;
    gsap.to(bar, { scaleX: p, duration: .8, ease: "power2.out" });
    gsap.to(mini, { left: `${p * 100}%`, rotate: p * 720, duration: .8, ease: "power2.out" });
  };

  const hold = (ms: number | null) => new Promise<void>((res) => {
    let t = 0;
    release = () => { window.clearTimeout(t); release = null; res(); };
    if (ms !== null) t = window.setTimeout(() => release?.(), ms);
  });

  async function wipe(mid: () => void | Promise<void>) {
    const parts = document.querySelectorAll<HTMLElement>(".wipe i");
    gsap.set(parts, { xPercent: -130 });
    await gsap.to(parts, { xPercent: 0, duration: .6, stagger: .05, ease: "power3.in" });
    await mid();
    await gsap.to(parts, { xPercent: 130, duration: .65, stagger: .05, ease: "power3.out" });
  }

  async function go(i: number) {
    if (i < 0 || i >= SCENES.length || state === "changing") return;
    const prev = SCENES[index];
    const scene = SCENES[i]!;
    const mine = ++run;
    state = "changing";
    pilot.stop();
    release?.();
    pilot = new Pilot();
    const swap = async () => {
      if (prev) {
        const old = [...layer.children];
        await prev.leave?.({ layer, pilot });
        gsap.killTweensOf(old);
        old.forEach((e) => e.remove());
      }
      document.body.dataset.bg = scene.bg;
      index = i;
      await scene.enter({ layer, pilot });
    };
    if (scene.wipe && prev) await wipe(swap);
    else {
      if (prev && !scene.wipe) await gsap.to(layer.children, { autoAlpha: 0, duration: .25 });
      await swap();
    }
    if (mine !== run) return;
    state = "running";
    sendState();
    await playBeats(mine);
  }

  async function playBeats(mine: number) {
    const scene = SCENES[index]!;
    const p = pilot;
    for (const beat of scene.beats ?? []) {
      if (mine !== run || p.stopped) return;
      state = "running";
      sendState();
      try {
        await beat.run({ layer, pilot: p });
      } catch (e) {
        console.error(`Deck: a step in "${scene.id}" failed`, e); // keep the talk moving: the next step still runs
      }
      if (mine !== run || p.stopped) return;
      p.letGo();
      state = "holding";
      document.body.dataset.gate = String(!!beat.gate);
      p.fast = false;
      sendState();
      await hold(beat.gate ? null : beat.hold ?? 0);
    }
    if (mine !== run) return;
    state = "end";
    sendState();
  }

  function next() {
    if (!started) started = true;
    if (state === "changing") return;
    // A demo runs by itself from one press. Pressing again moves on to the next slide.
    if (SCENES[index]?.demo) { void go(index + 1); return; }
    if (state === "running") { pilot.fast = true; return; }
    if (state === "holding") { release?.(); return; }
    void go(index + 1);
  }
  const back = () => { if (state !== "changing") void go(Math.max(0, index - 1)); };

  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if ([" ", "ArrowRight", "PageDown", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); back(); }
    else if (e.key === "Home") location.reload();
    else if (e.key === "f" || e.key === "F") { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen(); }
    else if (e.key === "n" || e.key === "N") window.open(`${location.pathname}?presenter=1`, "teen-town-notes", "width=760,height=620");
  };
  document.addEventListener("keydown", onKey);
  setKeyListener(onKey);
  // The moment a presenter touches the page, the autopilot lets go, and the next press moves to the next scene.
  setHumanListener(() => {
    if (state === "changing") return;
    pilot.stop();
    run++;
    release?.();
    state = "end";
    sendState();
  });

  bc.onmessage = (m) => {
    const d = m.data as { type: string };
    if (d.type === "next") next();
    if (d.type === "back") back();
    if (d.type === "hello") sendState();
  };

  setPose("hidden");
  void go(0);
}
