// src/components/HoursTree.tsx
// The Hours page tree: it grows with the teen's volunteer hours, from a seedling to a tree in full bloom.
// Growth follows the milestones (10, 25, 50 and 100 hours), so the first hours already show a change. When the hours
// change, the tree grows smoothly to its new size, and crossing a milestone sends up a small burst of petals.
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useReduced } from "../lib/motion";
import css from "./HoursTree.module.css";

const OUTLINE = "#2B2118";
const BARK = "#8A5A33";
const STEM = "#5FB46F";
const LEAF = ["#3E8E5A", "#5FB46F"];
const SHINE = "#8CCB6B";
const PETAL = "#FFC6D3";
const PEACH = "#FF8A5B";
const SUN = "#FFC247";
const GROUND = 210;
const MID = 120;

// Hours to growth (0–1), one step per milestone.
const STOPS: [number, number][] = [[0, 0], [10, 0.3], [25, 0.55], [50, 0.78], [100, 1]];
function treeGrowth(hours: number) {
  if (hours >= 100) return 1;
  for (let i = 1; i < STOPS.length; i++) {
    const [h1, p1] = STOPS[i]!;
    const [h0, p0] = STOPS[i - 1]!;
    if (hours <= h1) return p0 + ((Math.max(0, hours) - h0) / (h1 - h0)) * (p1 - p0);
  }
  return 1;
}

function treeStage(hours: number) {
  if (hours >= 100) return "In full bloom";
  if (hours >= 50) return "Blossoming tree";
  if (hours >= 25) return "Leafy tree";
  if (hours >= 10) return "Young tree";
  if (hours > 0) return "Sapling";
  return "Seedling";
}

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// A pop with a little overshoot, for leaves and flowers appearing.
const pop = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); const c = 1.7; return t === 0 ? 0 : 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

// Branches: where they leave the trunk (fraction of its height), their angle from upright, length, and when they grow.
const BRANCHES: [number, number, number, number][] = [
  [0.52, -50, 0.44, 0.12], [0.6, 52, 0.42, 0.16], [0.76, -30, 0.36, 0.22], [0.8, 34, 0.34, 0.26], [0.94, -6, 0.26, 0.3],
];
// Leaf clusters around the crown: offset, radius, and when each one appears.
const BLOBS: [number, number, number, number][] = [
  [0, -10, 38, 0.14], [0, 24, 26, 0.2], [-38, 6, 28, 0.18], [38, 4, 28, 0.2], [-22, -38, 26, 0.26], [24, -36, 26, 0.3],
  [0, -56, 24, 0.36], [-56, -16, 20, 0.4], [58, -18, 20, 0.44], [-46, 30, 18, 0.5], [46, 30, 18, 0.52],
];
// Blossoms: which cluster, the angle around it and how far out. They open one by one from 50 to 100 hours.
const FLOWERS: [number, number, number][] = [
  [0, -40, 0.6], [2, 200, 0.55], [3, -20, 0.6], [4, 250, 0.5], [5, 300, 0.55], [6, 270, 0.45], [7, 180, 0.5], [8, 0, 0.5],
  [1, 90, 0.5], [9, 150, 0.5], [10, 30, 0.5], [0, 140, 0.55], [2, 300, 0.4], [3, 120, 0.45], [4, 160, 0.4], [5, 20, 0.4],
];
const PEACHES: [number, number, number][] = [[2, 70, 0.55], [3, 110, 0.6], [0, 80, 0.5]];

function shape(p: number) {
  const H = 14 + 114 * (1 - (1 - p) ** 1.6); // trunk height
  const W = 3 + 21 * p ** 0.9; // trunk width at the ground
  const top = GROUND - H;
  const k = 0.45 + 0.55 * smooth(0.15, 1, p); // crown size
  const cy = top + 8;
  const blobs = BLOBS.map(([dx, dy, r, at]) => ({ x: MID + dx * k, y: cy + dy * k, r: r * k * pop(at, at + 0.14, p) }));
  return { H, W, top, k, blobs };
}

function Tree({ p }: { p: number }) {
  const { H, W, top, blobs } = shape(p);
  const bark = smooth(0.06, 0.22, p);
  const tw = Math.max(1.5, W * 0.35);
  const trunk = `M${MID - W / 2} ${GROUND} C${MID - W / 2} ${GROUND - H * 0.4}, ${MID - tw} ${top + H * 0.3}, ${MID - tw / 2} ${top} L${MID + tw / 2} ${top} C${MID + tw} ${top + H * 0.3}, ${MID + W / 2} ${GROUND - H * 0.4}, ${MID + W / 2} ${GROUND} Z`;
  const sprout = 1 - smooth(0.2, 0.42, p);
  const leaf = 13 + 8 * smooth(0, 0.15, p);
  const seen = blobs.filter((b) => b.r > 0.5);
  const at = (i: number, deg: number, f: number) => {
    const b = blobs[i]!;
    const a = (deg * Math.PI) / 180;
    return { x: b.x + Math.cos(a) * b.r * f, y: b.y + Math.sin(a) * b.r * f };
  };
  return (
    <g className={css.sway}>
      {BRANCHES.map(([f, deg, len, start], i) => {
        const g = smooth(start, start + 0.2, p);
        if (g <= 0) return null;
        const x0 = MID;
        const y0 = GROUND - H * f;
        const a = (deg * Math.PI) / 180;
        const L = len * H * g;
        const x1 = x0 + Math.sin(a) * L;
        const y1 = y0 - Math.cos(a) * L;
        const d = `M${x0} ${y0} Q${x0 + Math.sin(a) * L * 0.4} ${y0 - Math.cos(a) * L * 0.75} ${x1} ${y1}`;
        return (
          <g key={i}>
            <path d={d} stroke={OUTLINE} strokeWidth={W * 0.32 * g + 5} strokeLinecap="round" fill="none" />
            <path d={d} stroke={BARK} strokeWidth={W * 0.32 * g + 1} strokeLinecap="round" fill="none" />
          </g>
        );
      })}
      <path d={trunk} fill={STEM} stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={trunk} fill={BARK} opacity={bark} />
      {sprout > 0 && (
        <g opacity={sprout} transform={`translate(${MID} ${top + 2}) scale(${0.6 + 0.4 * sprout})`}>
          <path d={`M0 0 C${-leaf * 0.5} ${-leaf * 0.9}, ${-leaf * 1.4} ${-leaf * 0.7}, ${-leaf * 1.5} ${-leaf * 0.2} C${-leaf} ${leaf * 0.2}, ${-leaf * 0.3} ${leaf * 0.2}, 0 0 Z`} fill={STEM} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" className={css.leafL} />
          <path d={`M0 0 C${leaf * 0.5} ${-leaf * 0.9}, ${leaf * 1.4} ${-leaf * 0.7}, ${leaf * 1.5} ${-leaf * 0.2} C${leaf} ${leaf * 0.2}, ${leaf * 0.3} ${leaf * 0.2}, 0 0 Z`} fill={SHINE} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" className={css.leafR} />
        </g>
      )}
      {/* The crown: an outline pass, then the leaves on top, so the clusters merge into one cartoon shape. */}
      {seen.map((b, i) => <circle key={`o${i}`} cx={b.x} cy={b.y} r={b.r + 2.5} fill={OUTLINE} />)}
      {seen.map((b, i) => <circle key={`f${i}`} cx={b.x} cy={b.y} r={b.r} fill={LEAF[i % 2]} />)}
      {seen.map((b, i) => i % 2 === 0 && <circle key={`h${i}`} cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.35} r={b.r * 0.4} fill={SHINE} opacity="0.4" />)}
      {FLOWERS.map(([i, deg, f], n) => {
        const s = pop(0.74 + n * 0.014, 0.79 + n * 0.014, p);
        if (s <= 0 || blobs[i]!.r <= 1) return null;
        const c = at(i, deg, f);
        return (
          <g key={`fl${n}`} transform={`translate(${c.x} ${c.y}) scale(${s}) rotate(${n * 23})`}>
            {[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={Math.cos((r * Math.PI) / 180) * 3.6} cy={Math.sin((r * Math.PI) / 180) * 3.6} r="3.3" fill={PETAL} stroke={OUTLINE} strokeWidth="1.1" />)}
            <circle r="2.4" fill={SUN} stroke={OUTLINE} strokeWidth="1.1" />
          </g>
        );
      })}
      {PEACHES.map(([i, deg, f], n) => {
        const s = pop(0.95 + n * 0.015, 0.99 + n * 0.005, p);
        if (s <= 0) return null;
        const c = at(i, deg, f);
        return (
          <g key={`pe${n}`} transform={`translate(${c.x} ${c.y}) scale(${s})`}>
            <circle r="7" fill={PEACH} stroke={OUTLINE} strokeWidth="1.8" />
            <path d="M0 -7 C3 -12, 8 -11, 9 -8 C6 -6, 2 -6, 0 -7 Z" fill={STEM} stroke={OUTLINE} strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="-2.5" cy="-2" r="2" fill="#fff" opacity="0.5" />
          </g>
        );
      })}
    </g>
  );
}

export function HoursTree({ hours }: { hours: number }) {
  const reduced = useReduced();
  const target = treeGrowth(hours);
  const [p, setP] = useState(reduced ? target : 0);
  const shown = useRef({ p: reduced ? target : 0 });
  const milestones = [10, 25, 50, 100].filter((m) => hours >= m).length;
  const lastMilestones = useRef(milestones);
  const [burst, setBurst] = useState(0);

  // Grow smoothly to the new size (and grow in from a seedling the first time the page opens).
  useEffect(() => {
    if (reduced) { gsap.killTweensOf(shown.current); shown.current.p = target; return; }
    const tween = gsap.to(shown.current, { p: target, duration: 1.8, ease: "power2.out", delay: 0.15, onUpdate: () => setP(shown.current.p) });
    return () => { tween.kill(); };
  }, [target, reduced]);

  useEffect(() => {
    if (milestones > lastMilestones.current && !reduced) setBurst((b) => b + 1);
    lastMilestones.current = milestones;
  }, [milestones, reduced]);

  const stage = treeStage(hours);
  const drawn = reduced ? target : p; // with motion off, the tree simply shows its size
  const { top, k } = shape(drawn);
  const crownY = top + 8 - 20 * k;
  return (
    <figure className={css.wrap}>
      <svg viewBox="0 0 240 240" className={css.tree} role="img" aria-label={`Your tree: ${stage}, ${hours} volunteer ${hours === 1 ? "hour" : "hours"}.`}>
        <ellipse cx={MID} cy={GROUND + 6} rx="92" ry="14" fill="#8CCB6B" stroke={OUTLINE} strokeWidth="2.5" />
        <ellipse cx={MID} cy={GROUND + 2} rx={10 + 18 * drawn} ry={3 + 2 * drawn} fill="#6B4A2E" opacity="0.35" />
        {[[52, 212], [176, 214], [74, 220], [160, 207]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l-3 -7 M${x} ${y} l0 -9 M${x} ${y} l3 -7`} stroke={OUTLINE} strokeWidth="1.8" strokeLinecap="round" className={css.grass} style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
        <Tree p={drawn} />
        {drawn > 0.82 && [0, 1, 2, 3].map((i) => (
          <circle key={`fall${i}`} cx={MID - 50 + i * 32} cy={crownY + 30} r="2.8" fill={PETAL} stroke={OUTLINE} strokeWidth="0.9" className={css.fall} style={{ animationDelay: `${i * 1.9}s` }} />
        ))}
        {burst > 0 && (
          <g key={burst} className={css.burst}>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <circle key={i} cx={MID} cy={crownY} r={i % 3 ? 3 : 4} fill={i % 2 ? PETAL : SUN} stroke={OUTLINE} strokeWidth="1" style={{ "--dx": `${Math.cos(a) * 70}px`, "--dy": `${Math.sin(a) * 60 - 20}px` } as React.CSSProperties} />;
            })}
          </g>
        )}
      </svg>
      <figcaption className={css.caption}>{stage}</figcaption>
    </figure>
  );
}
