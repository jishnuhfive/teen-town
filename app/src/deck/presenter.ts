// src/deck/presenter.ts
// The notes window (press N in the deck): who speaks, what to say, and the 7-minute clock, which runs from the first
// forward press. It stays in step with the deck over a BroadcastChannel, and can also move it.
import { SCENES } from "./scenes";

const LIMIT = 420;

export function startPresenter() {
  document.body.dataset.bg = "paper";
  document.body.classList.add("presenter");
  document.title = "Notes · Teen Town deck";
  document.body.innerHTML = `
    <header><b id="clock">7:00</b><span id="pace"></span><button id="bk" type="button">Back</button><button id="nx" type="button">Next</button></header>
    <p id="who"></p>
    <h1 id="name"></h1>
    <p id="notes"></p>
    <p id="next"></p>`;
  const $ = (id: string) => document.getElementById(id) as HTMLElement;
  const bc = new BroadcastChannel("teen-town-deck");
  let startAt = 0;
  let index = 0;
  $("nx").onclick = () => bc.postMessage({ type: "next" });
  $("bk").onclick = () => bc.postMessage({ type: "back" });
  document.addEventListener("keydown", (e) => {
    if ([" ", "ArrowRight", "PageDown"].includes(e.key)) { e.preventDefault(); bc.postMessage({ type: "next" }); }
    if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); bc.postMessage({ type: "back" }); }
  });
  const budgetTo = (i: number) => SCENES.slice(0, i).reduce((a, s) => a + s.seconds, 0);
  const fmt = (s: number) => `${s < 0 ? "-" : ""}${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s)) % 60).padStart(2, "0")}`;
  const paint = () => {
    const s = SCENES[index];
    if (!s) return;
    $("who").textContent = `Speaker ${s.speaker} · ${s.seconds} s · scene ${index + 1} of ${SCENES.length}`;
    $("name").textContent = s.title;
    $("notes").textContent = s.notes;
    $("next").textContent = SCENES[index + 1] ? `Next: ${SCENES[index + 1]!.title}` : "Last scene";
  };
  bc.onmessage = (m) => {
    const d = m.data as { type: string; index: number; started: boolean };
    if (d.type !== "state") return;
    if (d.started && !startAt) startAt = Date.now();
    index = d.index;
    paint();
  };
  bc.postMessage({ type: "hello" });
  window.setInterval(() => {
    if (!startAt) return;
    const used = (Date.now() - startAt) / 1000;
    const left = LIMIT - used;
    $("clock").textContent = fmt(left);
    $("clock").dataset.warn = left <= 0 ? "over" : left <= 60 ? "soon" : "";
    const drift = used - budgetTo(index);
    $("pace").textContent = Math.abs(drift) < 10 ? "On pace" : drift > 0 ? `${Math.round(drift)} s behind` : `${Math.round(-drift)} s ahead`;
  }, 250);
  paint();
}
