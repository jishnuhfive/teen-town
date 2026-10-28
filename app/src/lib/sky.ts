// src/lib/sky.ts
import * as THREE from "three";

// The sky and light for any hour of the day. The page background is a CSS gradient from `top` to `bottom`
// (the WebGL canvas is transparent); `stars` is the opacity of a star layer.
export type SkyState = {
  top: THREE.Color;
  bottom: THREE.Color;
  sun: THREE.Color;
  sunI: number; // directional light intensity
  amb: number; // hemisphere light intensity
  stars: number; // 0–1
  night: number; // 0 (day) – 1 (deep night): drives lamps, windows and fireflies
};

type Key = { h: number; top: string; bottom: string; sun: string; sunI: number; amb: number; stars: number };

const KEYS: Key[] = [
  { h: 0, top: "#0b1030", bottom: "#243063", sun: "#9aabff", sunI: 0.6, amb: 0.75, stars: 1 },
  { h: 5.5, top: "#2c3c7a", bottom: "#f2a07b", sun: "#ffb27a", sunI: 0.7, amb: 0.55, stars: 0.4 },
  { h: 8, top: "#6bb7ea", bottom: "#ffe8c4", sun: "#fff1d0", sunI: 2.0, amb: 0.9, stars: 0 },
  { h: 13, top: "#4aa8f0", bottom: "#d9f1ff", sun: "#ffffff", sunI: 2.5, amb: 1.0, stars: 0 },
  { h: 17.5, top: "#5aa0e0", bottom: "#ffd9a0", sun: "#ffd29a", sunI: 1.9, amb: 0.85, stars: 0 },
  { h: 19.2, top: "#3b3f8f", bottom: "#ff8f6b", sun: "#ff9a6b", sunI: 0.9, amb: 0.6, stars: 0.3 },
  { h: 21, top: "#12183f", bottom: "#33407f", sun: "#9aabff", sunI: 0.62, amb: 0.75, stars: 1 },
  { h: 24, top: "#0b1030", bottom: "#243063", sun: "#9aabff", sunI: 0.6, amb: 0.75, stars: 1 },
];

const smooth = (t: number) => t * t * (3 - 2 * t);

export function skyAt(hour: number): SkyState {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < KEYS.length - 2 && h >= KEYS[i + 1]!.h) i++;
  const a = KEYS[i]!;
  const b = KEYS[i + 1]!;
  const t = smooth(THREE.MathUtils.clamp((h - a.h) / (b.h - a.h), 0, 1));
  const mix = (x: string, y: string) => new THREE.Color(x).lerp(new THREE.Color(y), t);
  const sunI = THREE.MathUtils.lerp(a.sunI, b.sunI, t);
  return {
    top: mix(a.top, b.top),
    bottom: mix(a.bottom, b.bottom),
    sun: mix(a.sun, b.sun),
    sunI,
    amb: THREE.MathUtils.lerp(a.amb, b.amb, t),
    stars: THREE.MathUtils.lerp(a.stars, b.stars, t),
    night: 1 - THREE.MathUtils.clamp((sunI - 0.7) / 1.0, 0, 1),
  };
}

// Where the sun (by day) or moon (by night) sits, as a unit vector from the island. East is −x.
export function sunDirection(hour: number, out = new THREE.Vector3()) {
  const h = ((hour % 24) + 24) % 24;
  const day = h >= 6 && h < 18;
  const u = day ? (h - 6) / 12 : ((h + 6) % 24) / 12; // 0..1 along its arc
  const ang = u * Math.PI;
  return out.set(-Math.cos(ang), Math.sin(ang) * 0.9 + 0.14, 0.45).normalize();
}
