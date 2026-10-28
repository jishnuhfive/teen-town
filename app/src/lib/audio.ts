// src/lib/audio.ts
// Tiny Web Audio blips, off by default. No audio files. One AudioContext, created on the first user gesture.
import { settings } from "./store";

let ctx: AudioContext | null = null;

export function unlockAudio() {
  if (ctx) return;
  try {
    ctx = new AudioContext();
  } catch {
    ctx = null;
  }
}

// A sine blip: 660 Hz for taps, 990 Hz for stamps. Plays only when the visitor has turned sound on.
export function blip(freq = 660) {
  if (!settings.get().sound) return;
  unlockAudio();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.06, t);
  gain.gain.linearRampToValueAtTime(0, t + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.13);
}

export function buzz(ms = 15) {
  if (settings.get().sound && "vibrate" in navigator) navigator.vibrate(ms);
}
