// src/components/Icons.tsx
// Every icon in Teen Town, drawn inline as SVG (no image files). Icons are decorative: the button or link
// that holds one always carries the words.
import type { ReactNode, SVGProps } from "react";
import type { BuildingId } from "../lib/types";

type P = SVGProps<SVGSVGElement>;
const base = (p: P, children: ReactNode, vb = "0 0 24 24") => (
  <svg viewBox={vb} width={24} height={24} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}>
    {children}
  </svg>
);

// Pip's peach: the logo.
export const PeachLogo = (p: P) => (
  <svg viewBox="0 0 32 32" width={32} height={32} aria-hidden="true" focusable="false" {...p}>
    <path d="M16 9c-6.5 0-11 4.6-11 10.3C5 25 9.8 29 16 29s11-4 11-9.7C27 13.6 22.5 9 16 9Z" fill="#FF9A6B" stroke="#2B2118" strokeWidth="1.8" />
    <path d="M16 10.5c-1.6 3.2-1.6 9.5 0 16" fill="none" stroke="#E5603A" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M16 9.5c.2-2 .9-3.6 2-4.7" fill="none" stroke="#8A5A33" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M17.6 6.2c2.6-2.4 6.3-2.4 8-1.1-1.4 2.5-5.1 3.6-8 1.1Z" fill="#5FB46F" stroke="#2B2118" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12.4" cy="18.6" r="1.1" fill="#2B2118" />
    <circle cx="19.6" cy="18.6" r="1.1" fill="#2B2118" />
    <path d="M14.5 21.6c.9.8 2.1.8 3 0" fill="none" stroke="#2B2118" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const IconTown = (p: P) => base(p, <><path d="M3 20h18" /><path d="M5 20v-8l4-3 4 3v8" /><path d="M13 20v-6h6v6" /><path d="M14.5 14l1.5-2.5 1.5 2.5" /><path d="M8 20v-3h2v3" /></>);
export const IconLunch = (p: P) => base(p, <><circle cx="12" cy="13" r="7" /><circle cx="12" cy="13" r="3.5" /><path d="M3 4v5a2 2 0 0 0 2 2" /><path d="M5 4v16" /><path d="M21 4c-1.5 1-2 3-2 5s1 2 2 2v9" /></>);
export const IconHelp = (p: P) => base(p, <><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle cx="12" cy="7.5" r="0.6" fill="currentColor" /></>);
export const IconPlan = (p: P) => base(p, <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16" /><path d="M9 3v4M15 3v4" /><path d="M8.5 14.5l2 2 4-4" /></>);
export const IconPassport = (p: P) => base(p, <><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z" /><circle cx="12" cy="11" r="3.5" /><path d="M9 17h6" /></>);
export const IconSettings = (p: P) => base(p, <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>);
export const IconFilter = (p: P) => base(p, <><path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" /></>);
export const IconClose = (p: P) => base(p, <><path d="M6 6l12 12M18 6L6 18" /></>);
export const IconHeart = ({ filled, ...p }: P & { filled?: boolean }) => base(p, <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill={filled ? "currentColor" : "none"} />);
export const IconPlay = (p: P) => base(p, <path d="M8 5.5v13l10-6.5z" fill="currentColor" />);
export const IconPause = (p: P) => base(p, <><rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" /><rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" /></>);
export const IconPrint = (p: P) => base(p, <><path d="M7 9V4h10v5" /><rect x="4" y="9" width="16" height="8" rx="2" /><path d="M7 14h10v6H7z" /></>);
export const IconCopy = (p: P) => base(p, <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>);
export const IconSearch = (p: P) => base(p, <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>);
export const IconMap = (p: P) => base(p, <><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11Z" /><circle cx="12" cy="10" r="2.2" /></>);
export const IconPlus = (p: P) => base(p, <path d="M12 5v14M5 12h14" />);
export const IconCheck = (p: P) => base(p, <path d="M5 12.5l4.5 4.5L19 7.5" />);
export const IconPhone = (p: P) => base(p, <path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z" />);
export const IconLink = (p: P) => base(p, <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>);
export const IconChevron = ({ dir = "right", ...p }: P & { dir?: "left" | "right" }) => base(p, <path d={dir === "right" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />);
export const IconClock = (p: P) => base(p, <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>);
export const IconFlag = (p: P) => base(p, <><path d="M6 21V4" /><path d="M6 4h11l-2.5 4L17 12H6" /></>);
export const IconWork = (p: P) => base(p, <><rect x="3.5" y="7.5" width="17" height="12" rx="2.5" /><path d="M9 7.5V5.5h6v2M3.5 12.5h17" /></>);
export const IconHours = (p: P) => base(p, <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /><path d="M5 4.5 3.5 6M19 4.5 20.5 6" /></>);
export const IconLeaf = (p: P) => base(p, <><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z" /><path d="M5 19l7-7" /></>);

const TAB_ICONS = { town: IconTown, lunch: IconLunch, work: IconWork, hours: IconHours, passport: IconPassport, help: IconHelp, plan: IconPlan };
export function TabIcon({ name }: { name: keyof typeof TAB_ICONS }) {
  const C = TAB_ICONS[name];
  return <C />;
}

// — Flat building glyphs (used by the 2D town and the Help page), in the town's own colours. —
const OL = "#2B2118";
export function BuildingGlyph({ id, size = 64 }: { id: BuildingId; size?: number }) {
  const s = { stroke: OL, strokeWidth: 2, strokeLinejoin: "round" as const };
  const body: Record<BuildingId, ReactNode> = {
    lunch: (<>
      <rect x="10" y="30" width="44" height="24" fill="#FFE0A6" {...s} />
      <path d="M6 31 32 14 58 31Z" fill="#E5603A" {...s} />
      <rect x="44" y="14" width="6" height="12" fill="#B7573A" {...s} />
      <rect x="15" y="38" width="9" height="16" fill="#8A5A33" {...s} />
      <rect x="31" y="37" width="17" height="9" fill="#BEE7FF" {...s} />
      <path d="M29 36h21l-2-5H31Z" fill="#fff" {...s} />
    </>),
    pantry: (<>
      <rect x="10" y="30" width="44" height="24" fill="#B7DDB0" {...s} />
      <path d="M6 31 32 16 58 31Z" fill="#1F5E4B" {...s} />
      <rect x="24" y="38" width="16" height="16" fill="#8A5A33" {...s} />
      <rect x="23" y="31" width="18" height="5" fill="#FFF3DC" {...s} />
      <rect x="46" y="44" width="10" height="10" fill="#B9824F" {...s} />
      <circle cx="51" cy="42" r="3" fill="#FF9F43" {...s} />
    </>),
    library: (<>
      <rect x="12" y="28" width="40" height="26" fill="#CFE9F5" {...s} />
      <path d="M8 29 32 18 56 29Z" fill="#3B6FA8" {...s} />
      <rect x="26" y="8" width="12" height="12" fill="#B7DBEE" {...s} />
      <circle cx="32" cy="14" r="3.2" fill="#fff" {...s} />
      {[17, 25, 39, 47].map((x) => <rect key={x} x={x - 1.5} y="30" width="3" height="24" fill="#fff" {...s} />)}
      <rect x="29" y="40" width="6" height="14" fill="#8A5A33" {...s} />
    </>),
    market: (<>
      {[8, 24, 40].map((x, i) => (
        <g key={x}>
          <rect x={x + 1} y="30" width="2" height="24" fill="#8A5A33" />
          <rect x={x + 13} y="30" width="2" height="24" fill="#8A5A33" />
          <path d={`M${x - 1} 30h18l-2-8H${x + 1}Z`} fill={["#FF8A5B", "#5FB46F", "#FFC247"][i]} {...s} />
          <rect x={x} y="42" width="16" height="4" fill="#B9824F" {...s} />
          <circle cx={x + 5} cy="40" r="2.4" fill="#E4503F" {...s} />
          <circle cx={x + 11} cy="40" r="2.4" fill="#5FB46F" {...s} />
        </g>
      ))}
      <path d="M6 14q26 10 52 0" fill="none" {...s} />
      {[12, 22, 32, 42, 52].map((x, i) => <path key={x} d={`M${x - 3} ${15 + (i % 2)}h6l-3 5Z`} fill={["#FF8A5B", "#FFC247", "#5FB46F", "#F6A5B0", "#CFE9F5"][i]} {...s} strokeWidth={1.2} />)}
    </>),
    help: (<>
      <rect x="14" y="26" width="40" height="28" fill="#F7B7A3" {...s} />
      <rect x="12" y="22" width="44" height="5" fill="#C9503C" {...s} />
      <rect x="27" y="37" width="14" height="17" fill="#BEE7FF" {...s} />
      <path d="M8 54V18" stroke={OL} strokeWidth="2" />
      <circle cx="8" cy="16" r="7" fill="#2D7FF9" {...s} />
      <circle cx="8" cy="13" r="1.3" fill="#fff" />
      <rect x="7" y="15.5" width="2" height="5" fill="#fff" />
      <path d="M48 22V8" stroke={OL} strokeWidth="2" />
      <path d="M48 8h9v6h-9Z" fill="#FF8A5B" {...s} />
    </>),
    fridge: (<>
      <path d="M8 26 32 16 56 26Z" fill="#FF8A5B" {...s} />
      <rect x="11" y="26" width="3" height="28" fill="#8A5A33" />
      <rect x="50" y="26" width="3" height="28" fill="#8A5A33" />
      <rect x="23" y="30" width="18" height="24" rx="2" fill="#CFEFE2" {...s} />
      <rect x="26" y="34" width="12" height="14" fill="#BEE7FF" {...s} />
      <path d="M32 12c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2Z" fill="#E4503F" {...s} strokeWidth={1.5} />
    </>),
    garden: (<>
      {[10, 26, 42].map((x) => <rect key={x} x={x} y="42" width="13" height="10" fill="#B9824F" {...s} />)}
      {[13, 19].map((x) => <circle key={x} cx={x} cy="40" r="3.4" fill="#5FB46F" {...s} />)}
      {[29, 35].map((x) => <circle key={x} cx={x} cy="38" r="2.6" fill="#E4503F" {...s} />)}
      {[45, 51].map((x) => <g key={x}><path d={`M${x} 42V28`} stroke="#3E8E5A" strokeWidth="2" /><circle cx={x} cy="27" r="4" fill="#FFC247" {...s} /></g>)}
      <path d="M6 54h52" stroke={OL} strokeWidth="2" />
      <rect x="22" y="14" width="18" height="14" fill="#B9824F" {...s} />
      <path d="M19 15 31 7 43 15Z" fill="#8A5A33" {...s} />
    </>),
    cityhall: (<>
      <rect x="10" y="26" width="44" height="28" fill="#B7573A" {...s} />
      <path d="M8 27h48l-4-6H12Z" fill="#9C948A" {...s} />
      <rect x="27" y="12" width="10" height="9" fill="#fff" {...s} />
      <path d="M26 13a6 6 0 0 1 12 0Z" fill="#5CB5A0" {...s} />
      {[18, 26, 38, 46].map((x) => <rect key={x} x={x - 1.5} y="30" width="3" height="24" fill="#fff" {...s} />)}
      <rect x="29" y="40" width="6" height="14" fill="#8A5A33" {...s} />
      <path d="M32 7V2" stroke={OL} strokeWidth="2" />
      <path d="M32 2h6v3h-6Z" fill="#E4503F" {...s} strokeWidth={1.2} />
    </>),
    amphitheatre: (<>
      <path d="M8 44a24 24 0 0 1 48 0h-5a19 19 0 0 0-38 0Z" fill="#fff" {...s} />
      <rect x="12" y="44" width="40" height="5" fill="#46515E" {...s} />
      {[20, 26, 32, 38, 44].map((x) => <circle key={x} cx={x} cy="30" r="1.8" fill="#FFD27A" {...s} strokeWidth={1} />)}
      <path d="M6 54h52" stroke={OL} strokeWidth="2" />
      {[16, 24, 32, 40, 48].map((x, i) => <circle key={x} cx={x} cy="52" r="2.2" fill={["#FF8A5B", "#FFC247", "#2D7FF9", "#F6A5B0", "#5FB46F"][i]} {...s} strokeWidth={1} />)}
    </>),
    avalon: (<>
      <rect x="6" y="28" width="16" height="26" fill="#F7B7A3" {...s} />
      <rect x="23" y="20" width="18" height="34" fill="#CFE9F5" {...s} />
      <rect x="42" y="30" width="16" height="24" fill="#FFE0A6" {...s} />
      <path d="M4 29 14 21 24 29Z" fill="#E5603A" {...s} />
      <path d="M41 31 50 23 59 31Z" fill="#3B6FA8" {...s} />
      <path d="M6 14q26 10 52 0" fill="none" stroke={OL} strokeWidth="1.5" />
      {[12, 22, 32, 42, 52].map((x) => <circle key={x} cx={x} cy={16 + (x === 32 ? 3 : x === 22 || x === 42 ? 2 : 0)} r="1.8" fill="#FFD27A" {...s} strokeWidth={1} />)}
      {[[9, 40], [26, 40], [45, 40]].map(([x, y]) => <rect key={x} x={x} y={y} width="8" height="8" fill="#BEE7FF" {...s} strokeWidth={1.5} />)}
    </>),
    greenway: (<>
      <path d="M2 40c12-4 20 4 30 0s20-4 30 0v6c-10-4-20 4-30 0S14 42 2 46Z" fill="#7FC8EE" {...s} />
      <path d="M18 40q14-12 28 0" fill="none" stroke={OL} strokeWidth="5" />
      <path d="M18 40q14-12 28 0" fill="none" stroke="#B9824F" strokeWidth="3" />
      <path d="M28 54 32 46 36 54Z" fill="#D9D2C5" {...s} />
      <circle cx="12" cy="24" r="8" fill="#5FB46F" {...s} />
      <circle cx="52" cy="24" r="8" fill="#3E8E5A" {...s} />
    </>),
    willspark: (<>
      <rect x="6" y="28" width="24" height="26" fill="#C9503C" {...s} />
      <path d="M3 29 18 16 33 29Z" fill="#8A5A33" {...s} />
      <rect x="12" y="38" width="12" height="16" fill="#FFF3DC" {...s} />
      <path d="M12 38l12 16M24 38 12 54" stroke="#C9503C" strokeWidth="1.5" />
      <ellipse cx="46" cy="40" rx="9" ry="5" fill="#8A5A33" {...s} />
      <path d="M53 37l4-7 3 2-3 6Z" fill="#8A5A33" {...s} />
      {[40, 44, 48, 52].map((x) => <path key={x} d={`M${x} 44v10`} stroke={OL} strokeWidth="2" />)}
      <path d="M36 54h24" stroke="#FFF3DC" strokeWidth="2" />
    </>),
  };
  return (
    <svg viewBox="0 0 64 60" width={size} height={size * 0.94} aria-hidden="true" focusable="false">
      <ellipse cx="32" cy="55" rx="29" ry="4" fill="#8CCB6B" stroke={OL} strokeWidth="2" />
      {body[id]}
    </svg>
  );
}

// — The twelve stamp glyphs: 2px forest strokes on a flat fill. —
export function StampGlyph({ glyph }: { glyph: string }) {
  const s = { stroke: "#1F5E4B", strokeWidth: 2, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g: Record<string, ReactNode> = {
    lunch: <><circle cx="24" cy="26" r="11" {...s} /><circle cx="24" cy="26" r="5" {...s} /><path d="M10 12v6a2 2 0 0 0 2 2v12M38 12c-2 2-2 6 0 8v12" {...s} /></>,
    pantry: <><path d="M12 20h24v16H12z" {...s} /><path d="M10 20l4-8h20l4 8" {...s} /><path d="M20 28h8" {...s} /></>,
    library: <><path d="M10 14c5-2 10-2 14 2 4-4 9-4 14-2v20c-5-2-10-2-14 2-4-4-9-4-14-2z" {...s} /><path d="M24 16v20" {...s} /></>,
    market: <><path d="M10 18h28l-3-6H13z" {...s} /><path d="M13 18v16M35 18v16M10 34h28" {...s} /><circle cx="20" cy="27" r="3" {...s} /><circle cx="28" cy="27" r="3" {...s} /></>,
    help: <><circle cx="24" cy="24" r="13" {...s} /><path d="M24 22v9" {...s} /><circle cx="24" cy="17" r="1.2" fill="#1F5E4B" /></>,
    fridge: <><rect x="16" y="10" width="16" height="28" rx="3" {...s} /><path d="M16 20h16M20 14v3M20 24v5" {...s} /></>,
    garden: <><path d="M24 36V20" {...s} /><path d="M24 24c-6 0-9-4-9-9 5 0 9 3 9 9ZM24 22c5 0 8-3 8-8-4 0-8 3-8 8Z" {...s} /><path d="M14 36h20" {...s} /></>,
    menu: <><rect x="14" y="10" width="20" height="28" rx="2" {...s} /><path d="M19 17h10M19 23h10M19 29h6" {...s} /></>,
    plan: <><rect x="11" y="13" width="26" height="23" rx="3" {...s} /><path d="M11 20h26M18 10v6M30 10v6M18 28l4 4 8-8" {...s} /></>,
    save: <path d="M24 36s-11-6.5-11-14.5a6 6 0 0 1 11-3.3 6 6 0 0 1 11 3.3C35 29.5 24 36 24 36Z" {...s} />,
    print: <><path d="M16 18v-7h16v7" {...s} /><rect x="11" y="18" width="26" height="12" rx="2" {...s} /><path d="M16 26h16v10H16z" {...s} /></>,
    time: <><circle cx="24" cy="24" r="13" {...s} /><path d="M24 16v8l6 4" {...s} /><path d="M9 14l4 3M39 14l-4 3" {...s} /></>,
    cityhall: <><path d="M14 36V24h20v12M11 36h26" {...s} /><path d="M18 24a6 6 0 0 1 12 0" {...s} /><path d="M24 18v-6M24 12h5v3h-5" {...s} /><path d="M19 36v-7M24 36v-7M29 36v-7" {...s} /></>,
    amphitheatre: <><path d="M9 34a15 15 0 0 1 30 0" {...s} /><path d="M13 34a11 11 0 0 1 22 0" {...s} /><path d="M7 34h34M17 40h14" {...s} /></>,
    avalon: <><path d="M8 14q16 10 32 0" {...s} />{[12, 18, 24, 30, 36].map((x) => <circle key={x} cx={x} cy={x === 24 ? 19 : x === 18 || x === 30 ? 18 : 16} r="2" {...s} />)}<path d="M14 38V28h20v10" {...s} /></>,
    greenway: <><path d="M8 32c5-2 9 2 16 0s11-2 16 0" {...s} /><path d="M13 30q11-10 22 0" {...s} /><path d="M18 26v4M24 24v6M30 26v4" {...s} /></>,
    willspark: <><path d="M16 14v10a8 8 0 0 0 16 0V14" {...s} /><path d="M13 14h6M29 14h6" {...s} /><circle cx="19" cy="22" r="0.8" fill="#1F5E4B" /><circle cx="29" cy="22" r="0.8" fill="#1F5E4B" /></>,
    log: <><rect x="13" y="10" width="22" height="28" rx="2" {...s} /><path d="M18 18h12M18 24h12M18 30h6" {...s} /><path d="M30 30l2 2 4-5" {...s} /></>,
    h10: <><circle cx="24" cy="24" r="13" {...s} /><text x="24" y="28.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1F5E4B" fontFamily="system-ui, sans-serif">10</text></>,
    h25: <><circle cx="24" cy="24" r="13" {...s} /><text x="24" y="28.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1F5E4B" fontFamily="system-ui, sans-serif">25</text></>,
    h50: <><circle cx="24" cy="24" r="13" {...s} /><text x="24" y="28.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1F5E4B" fontFamily="system-ui, sans-serif">50</text></>,
    h100: <><circle cx="24" cy="24" r="13" {...s} /><text x="24" y="28.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1F5E4B" fontFamily="system-ui, sans-serif">100</text></>,
    orgs: <><circle cx="16" cy="20" r="5" {...s} /><circle cx="32" cy="20" r="5" {...s} /><circle cx="24" cy="31" r="5" {...s} /><path d="M20 23l2 4M28 23l-2 4M21 20h6" {...s} /></>,
    age: <><circle cx="24" cy="18" r="6" {...s} /><path d="M13 37c1-7 5-10 11-10s10 3 11 10" {...s} /></>,
    permit: <><rect x="12" y="12" width="24" height="24" rx="3" {...s} /><path d="M17 19h14M17 25h10" {...s} /><circle cx="30" cy="31" r="3" {...s} /></>,
    permitok: <><rect x="12" y="12" width="24" height="24" rx="3" {...s} /><path d="M17 24l5 5 9-10" {...s} /></>,
    limits: <><circle cx="24" cy="25" r="12" {...s} /><path d="M24 25v-7M24 25l5 3M20 10h8" {...s} /></>,
    job: <><rect x="11" y="17" width="26" height="18" rx="3" {...s} /><path d="M19 17v-3h10v3M11 25h26" {...s} /></>,
    map: <><path d="M10 14l9-3 10 3 9-3v23l-9 3-10-3-9 3z" {...s} /><path d="M19 11v23M29 14v23" {...s} /></>,
    csv: <><path d="M15 10h13l6 6v22H15z" {...s} /><path d="M28 10v6h6M19 24h10M19 29h10M24 21v12" {...s} /></>,
    explorer: <><circle cx="24" cy="24" r="13" {...s} /><path d="M24 24l5-9-9 5Z" {...s} /><path d="M24 24l-5 9 9-5Z" {...s} /><path d="M24 9v3M24 36v3M9 24h3M36 24h3" {...s} /></>,
  };
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">
      {g[glyph]}
    </svg>
  );
}
