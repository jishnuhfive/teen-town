// src/lib/three/buildings.ts
import * as THREE from "three";
import { Kit, PALETTE as P, mergeStatic, type V3 } from "./palette";
import type { BuildingId } from "../types";

// The seven places in Table Town, built from primitives. Every building faces +z (its front), is roughly 6 wide,
// and stands on y = 0 with its centre at the origin. The town rotates and places them.
export type Building = {
  id: BuildingId;
  root: THREE.Group; // placed in the world by the town; carries userData.buildingId for picking
  body: THREE.Group; // the part that lifts and squashes on hover
  glass: THREE.MeshToonMaterial; // its windows and lanterns
  door: THREE.Vector3; // a spot in front of the entrance, in root space
  label: THREE.Vector3; // where the floating name label is anchored, in root space
  smoke?: THREE.Vector3; // chimney top, in root space
  anim: ((t: number) => void)[]; // ambient motion, called every frame with the time in seconds
  setGlow: (v: number) => void; // 0–1: how brightly the windows shine
  setDim: (v: number) => void; // 0–1: how washed-out the whole building looks
  dispose: () => void;
};

function start(id: BuildingId) {
  const root = new THREE.Group();
  root.userData.buildingId = id;
  const body = new THREE.Group();
  root.add(body);
  return { root, body, kit: new Kit(body) };
}
type Start = ReturnType<typeof start>;

function finish(id: BuildingId, s: Start, door: V3, label: V3, anim: ((t: number) => void)[] = [], smoke?: V3): Building {
  const { root, body, kit } = s;
  const freeMerged = mergeStatic(body, [body]);
  return {
    id, root, body, glass: kit.glass,
    door: new THREE.Vector3(...door),
    label: new THREE.Vector3(...label),
    smoke: smoke ? new THREE.Vector3(...smoke) : undefined,
    anim,
    setGlow: (v) => { kit.glass.emissiveIntensity = v * 1.6; },
    setDim: (v) => kit.setDim(v),
    dispose: () => { freeMerged(); kit.dispose(); },
  };
}

// Stripes across a tilted canopy.
function awning(kit: Kit, w: number, d: number, colors: [string, string], pos: V3, tilt = 0.4, stripes = 6, parent?: THREE.Object3D) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    kit.box(sw, 0.1, d, colors[i % 2]!, [pos[0] - w / 2 + sw * (i + 0.5), pos[1], pos[2]], { rot: [tilt, 0, 0], parent });
  }
}

const HALF_PI = Math.PI / 2;

// 1 · The Lunch Hall: the school cafeteria. Warm yellow walls, red roof, a serving hatch with a striped awning and a chimney.
function lunch(): Building {
  const s = start("lunch");
  const k = s.kit;
  k.box(6.8, 0.3, 5.2, P.stone, [0, 0, 0]);
  k.box(6, 3, 4.2, P.wallYellow, [0, 0.3, 0]);
  k.roof(6.8, 1.7, 5, P.roofRed, [0, 3.3, 0]);
  k.box(0.7, 1.7, 0.7, P.brick, [2.1, 3.4, -1.2]); // chimney
  k.box(1.2, 1.9, 0.12, P.woodDark, [-1.7, 0.3, 2.16]); // door
  k.sph(0.07, P.sun, [-1.35, 1.25, 2.26]);
  k.box(0.9, 0.9, 0.12, k.glass, [-0.1, 1.2, 2.16]); // window
  k.box(2.0, 1.0, 0.12, k.glass, [1.6, 1.1, 2.16]); // serving hatch
  k.box(2.4, 0.14, 0.5, P.wood, [1.6, 0.95, 2.4]); // counter ledge
  awning(k, 2.6, 1.1, [P.white, P.roofRed], [1.6, 2.45, 2.65], 0.5);
  k.cyl(0.5, 0.5, 0.1, P.white, [-1.7, 2.75, 2.16], { rot: [HALF_PI, 0, 0] }, 28); // plate sign
  k.cyl(0.3, 0.3, 0.12, P.peach, [-1.7, 2.75, 2.2], { rot: [HALF_PI, 0, 0] }, 28);
  for (const x of [-2.6, 2.7]) {
    k.box(1.7, 0.12, 0.8, P.wood, [x, 0.75, 3.9]); // outdoor tables
    k.box(0.12, 0.75, 0.12, P.woodDark, [x - 0.7, 0, 3.7]);
    k.box(0.12, 0.75, 0.12, P.woodDark, [x + 0.7, 0, 3.7]);
    k.box(0.12, 0.75, 0.12, P.woodDark, [x - 0.7, 0, 4.1]);
    k.box(0.12, 0.75, 0.12, P.woodDark, [x + 0.7, 0, 4.1]);
  }
  return finish("lunch", s, [0, 0, 5.0], [0, 6.6, 0], [], [2.1, 5.2, -1.2]);
}

// 2 · The Pantry: a sage-green storehouse with a carrot sign, stacked crates of fruit and sacks of grain.
function pantry(): Building {
  const s = start("pantry");
  const k = s.kit;
  k.box(6.2, 0.25, 4.6, P.stone, [0, 0, 0]);
  k.box(5.4, 2.5, 3.8, P.sage, [0, 0.25, 0]);
  k.roof(6.2, 1.5, 4.5, P.forest, [0, 2.75, 0]);
  k.box(1.9, 1.9, 0.12, P.woodDark, [0, 0.25, 1.96]); // double door
  k.box(0.06, 1.9, 0.14, P.wood, [0, 0.25, 1.99]);
  k.box(0.8, 0.8, 0.1, k.glass, [-1.9, 1.1, 1.93]);
  k.box(0.8, 0.8, 0.1, k.glass, [1.9, 1.1, 1.93]);
  k.box(1.9, 0.5, 0.1, P.cream, [0, 2.2, 1.96]); // sign board
  k.cone(0.15, 0.45, P.peach, [-0.55, 2.22, 2.04], { rot: [0, 0, Math.PI] }, 10); // carrot
  k.cone(0.05, 0.22, P.leaf, [-0.5, 2.62, 2.04], { rot: [0, 0, 0.3] }, 6);
  k.cone(0.05, 0.22, P.leaf, [-0.6, 2.62, 2.04], { rot: [0, 0, -0.3] }, 6);
  k.box(0.7, 0.08, 0.04, P.forest, [0.3, 2.45, 2.03]);
  k.box(0.5, 0.08, 0.04, P.forest, [0.2, 2.3, 2.03]);
  const crates: V3[] = [[2.2, 0, 3.0], [3.1, 0, 3.0], [2.65, 0.7, 3.0], [2.4, 0, 3.9], [3.3, 0, 3.9]];
  const fruit = [P.orange, P.red, P.leaf, P.sun, P.red];
  crates.forEach((c, i) => {
    k.box(0.85, 0.7, 0.85, P.wood, c);
    k.sph(0.22, fruit[i % fruit.length]!, [c[0] - 0.15, c[1] + 0.86, c[2]]);
    k.sph(0.22, fruit[(i + 2) % fruit.length]!, [c[0] + 0.18, c[1] + 0.86, c[2] + 0.1]);
  });
  for (const [x, z] of [[-2.7, 2.9], [-3.3, 3.5], [-2.2, 3.6]] as const) {
    k.sph(0.4, P.burlap, [x, 0.46, z], { scale: [1, 1.15, 1] }); // sacks
    k.cone(0.12, 0.2, P.burlap, [x, 0.95, z], {}, 6);
  }
  return finish("pantry", s, [0, 0, 5.0], [0, 5.4, 0]);
}

// 3 · The Library: sky-blue walls, white columns, a clock tower. Summer meals, free classes and Wi-Fi.
function library(): Building {
  const s = start("library");
  const k = s.kit;
  k.box(5.8, 0.25, 5.6, P.stone, [0, 0, 0]);
  k.box(4.8, 3.3, 4.2, P.skyWall, [0, 0.25, -0.2]);
  k.pyramid(5.4, 1.5, 4.8, P.roofBlue, [0, 3.55, -0.2]);
  k.box(1.5, 1.7, 1.5, P.skyWall2, [0, 4.4, -0.2]); // clock tower
  k.pyramid(1.9, 1.0, 1.9, P.roofBlue, [0, 6.1, -0.2]);
  k.cyl(0.5, 0.5, 0.1, P.white, [0, 5.2, 0.58], { rot: [HALF_PI, 0, 0] }, 28); // clock face
  k.box(0.05, 0.32, 0.04, P.outline, [0, 5.25, 0.66], { outline: false });
  k.box(0.26, 0.05, 0.04, P.outline, [0.13, 5.25, 0.66], { outline: false });
  for (const x of [-1.8, -0.6, 0.6, 1.8]) k.cyl(0.17, 0.17, 3.3, P.white, [x, 0.25, 2.35], {}, 14); // columns
  k.box(4.8, 0.3, 1.0, P.white, [0, 3.55, 2.0]);
  k.roof(4.9, 0.8, 1.3, P.cream, [0, 3.85, 2.0]); // pediment
  k.box(4.4, 0.2, 1.2, P.stone, [0, 0, 3.2]); // steps
  k.box(3.8, 0.2, 0.8, P.stone, [0, 0.2, 3.0]);
  k.box(0.8, 1.6, 0.1, k.glass, [-1.2, 1.0, 1.97]);
  k.box(0.8, 1.6, 0.1, k.glass, [1.2, 1.0, 1.97]);
  k.box(1.0, 1.7, 0.1, P.woodDark, [0, 0.25, 1.97]);
  const books: [number, number, number, number, string][] = [[3.4, 0, 3.0, 0.9, P.red], [3.4, 0.22, 3.0, 0.8, P.blue], [3.4, 0.44, 3.0, 0.7, P.sun]];
  for (const [x, y, z, w, c] of books) k.box(w, 0.22, 0.6, c, [x, y, z], { rot: [0, y * 2, 0] });
  return finish("library", s, [0, 0, 5.0], [0, 7.6, 0]);
}

// 4 · The Market: three striped stalls, lanterns and a string of bunting.
function market(): Building {
  const s = start("market");
  const k = s.kit;
  k.box(7.4, 0.14, 5.2, P.path, [0, 0, 0.3]);
  const stalls: [string, string][] = [[P.peach, P.white], [P.leaf, P.white], [P.sun, P.white]];
  const produce = [[P.red, P.orange, P.leaf], [P.leaf, P.leafDark, P.sun], [P.sun, P.orange, P.red]];
  stalls.forEach((colors, i) => {
    const x = -2.4 + i * 2.4;
    k.box(1.9, 0.12, 1.1, P.wood, [x, 0.85, 0.2]);
    for (const [dx, dz] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.7], [0.85, 0.7]] as const) k.box(0.1, 0.85, 0.1, P.woodDark, [x + dx, 0.14, 0.2 + dz]);
    for (const dx of [-0.9, 0.9]) {
      k.box(0.1, 2.5, 0.1, P.woodDark, [x + dx, 0.14, -0.35]);
      k.box(0.1, 2.5, 0.1, P.woodDark, [x + dx, 0.14, 0.85]);
    }
    awning(k, 2.2, 1.7, colors, [x, 2.7, 0.25], 0.16, 6);
    for (let j = 0; j < 5; j++) k.sph(0.17, produce[i]![j % 3]!, [x - 0.7 + j * 0.35, 1.13, 0.2 + (j % 2) * 0.2]);
    k.sph(0.13, k.glass, [x, 2.4, 0.95]); // lantern
  });
  const flags = k.group([0, 0, 1.9]);
  for (const x of [-3.5, 3.5]) k.box(0.1, 3.6, 0.1, P.woodDark, [x, 0.14, 1.9]);
  const n = 13;
  const cols = [P.peach, P.sun, P.leaf, P.pink, P.skyWall];
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1);
    k.cone(0.14, 0.3, cols[j % cols.length]!, [-3.5 + 7 * t, 3.45 - Math.sin(t * Math.PI) * 0.55 - 0.3, 0], { parent: flags, rot: [0, 0, Math.PI] }, 4);
  }
  return finish("market", s, [0, 0, 3.6], [0, 5.0, 0], [(t) => { flags.rotation.z = Math.sin(t * 1.6) * 0.012; }]);
}

// 5 · The Help Center: coral walls, glass doors, a big blue "i" sign and a waving flag. Applications, 211, WIC, SNAP.
function help(): Building {
  const s = start("help");
  const k = s.kit;
  k.box(5.6, 0.25, 4.6, P.stone, [0, 0, 0]);
  k.box(5, 3.4, 4, P.coral, [0, 0.25, 0]);
  k.box(5.5, 0.3, 4.5, P.roofRed2, [0, 3.65, 0]);
  k.box(1.8, 2.1, 0.1, k.glass, [0, 0.25, 2.05]);
  k.box(0.06, 2.1, 0.12, P.white, [0, 0.25, 2.08]);
  k.box(0.9, 1.1, 0.1, k.glass, [-1.7, 1.2, 2.05]);
  k.box(0.9, 1.1, 0.1, k.glass, [1.7, 1.2, 2.05]);
  k.cyl(0.07, 0.07, 3.0, P.woodDark, [-3.3, 0, 2.8], {}, 8); // info sign
  k.cyl(0.75, 0.75, 0.12, P.blue, [-3.3, 2.85, 2.8], { rot: [HALF_PI, 0, 0] }, 32);
  k.sph(0.12, P.white, [-3.3, 3.2, 2.9], { outline: false });
  k.box(0.15, 0.5, 0.06, P.white, [-3.3, 2.5, 2.9], { outline: false });
  k.cyl(0.05, 0.05, 2.4, P.white, [1.9, 3.95, -1.2], {}, 8); // flag
  const flag = k.group([1.9, 6.0, -1.2]);
  k.box(1.0, 0.6, 0.05, P.peach, [0.5, -0.6, 0], { parent: flag });
  for (const x of [-1.9, 1.9]) {
    k.box(1.3, 0.45, 0.55, P.wood, [x, 0, 2.7]); // planters
    k.sph(0.36, P.leaf, [x - 0.3, 0.7, 2.7]);
    k.sph(0.3, P.leafDark, [x + 0.3, 0.65, 2.7]);
  }
  return finish("help", s, [0, 0, 4.2], [0, 7.0, 0], [(t) => { flag.rotation.y = Math.sin(t * 3) * 0.35; }]);
}

// 6 · The Community Fridge: a little shelter with a glowing fridge, a bench and a pulsing heart.
function fridge(): Building {
  const s = start("fridge");
  const k = s.kit;
  k.box(4.2, 0.18, 3.2, P.path, [0, 0, 0]);
  for (const [x, z] of [[-1.8, -1.3], [1.8, -1.3], [-1.8, 1.3], [1.8, 1.3]] as const) k.box(0.16, 2.4, 0.16, P.woodDark, [x, 0.18, z]);
  k.roof(4.6, 1.0, 3.6, P.peach, [0, 2.58, 0]);
  k.box(1.2, 2.0, 0.9, P.mint, [0, 0.18, -0.5]);
  k.box(0.85, 1.4, 0.06, k.glass, [0, 0.5, 0.0]);
  k.box(0.07, 0.7, 0.1, P.steel, [0.48, 0.85, 0.02]);
  const heart = k.group([0, 4.1, 0]);
  k.sph(0.2, P.heart, [-0.13, 0.12, 0], { parent: heart });
  k.sph(0.2, P.heart, [0.13, 0.12, 0], { parent: heart });
  k.cone(0.31, 0.42, P.heart, [0, -0.4, 0], { parent: heart, rot: [0, 0, Math.PI] }, 4);
  k.box(1.4, 0.12, 0.45, P.wood, [3.2, 0.45, 0.3]); // bench
  k.box(1.4, 0.5, 0.08, P.wood, [3.2, 0.57, 0.08]);
  k.box(0.1, 0.45, 0.4, P.woodDark, [2.6, 0, 0.3]);
  k.box(0.1, 0.45, 0.4, P.woodDark, [3.8, 0, 0.3]);
  k.box(0.9, 0.4, 0.9, P.wood, [-3.2, 0, 0.5]); // flower box
  k.sph(0.16, P.pink, [-3.4, 0.55, 0.5]);
  k.sph(0.16, P.sun, [-3.1, 0.55, 0.7]);
  k.sph(0.16, P.white, [-3.0, 0.55, 0.3]);
  return finish("fridge", s, [0, 0, 3.2], [0, 5.0, 0], [(t) => { heart.position.y = 4.1 + Math.sin(t * 2.5) * 0.08; heart.scale.setScalar(1 + Math.sin(t * 5) * 0.04); }]);
}

// 7 · The Community Garden: raised beds of lettuce, tomatoes and sunflowers, a shed, a scarecrow and a fence.
function garden(): Building {
  const s = start("garden");
  const k = s.kit;
  [-2.5, 0, 2.5].forEach((x, bed) => {
    k.box(1.7, 0.5, 3.4, P.wood, [x, 0, -0.3]);
    k.box(1.5, 0.1, 3.2, P.soilDark, [x, 0.5, -0.3]);
    for (let j = 0; j < 5; j++) {
      const z = -1.5 + j * 0.6;
      const dx = j % 2 === 0 ? -0.25 : 0.25;
      if (bed === 0) k.sph(0.3, j % 2 ? P.leaf : P.leafDark, [x + dx, 0.82, z], { scale: [1, 0.7, 1] });
      if (bed === 1) { k.cyl(0.03, 0.03, 0.9, P.woodDark, [x + dx, 0.6, z], { outline: false }, 5); k.sph(0.17, P.red, [x + dx, 1.3, z]); k.sph(0.13, P.leaf, [x + dx, 0.95, z]); }
      if (bed === 2) { k.cyl(0.04, 0.04, 1.3, P.leafDark, [x + dx, 0.6, z], { outline: false }, 5); k.cyl(0.26, 0.26, 0.08, P.sun, [x + dx, 1.9, z], { rot: [HALF_PI, 0, 0] }, 14); k.sph(0.1, P.woodDark, [x + dx, 1.94, z + 0.05], { outline: false }); }
    }
  });
  k.box(2.0, 2.0, 1.8, P.wood, [0, 0, -3.2]); // shed
  k.roof(2.4, 0.8, 2.2, P.woodDark, [0, 2.0, -3.2]);
  k.box(0.6, 0.6, 0.1, k.glass, [0.5, 1.0, -2.26]);
  k.box(0.7, 1.5, 0.1, P.woodDark, [-0.4, 0, -2.26]);
  k.cyl(0.05, 0.05, 1.8, P.wood, [3.9, 0, 1.2], {}, 8); // scarecrow
  k.box(1.2, 0.08, 0.08, P.wood, [3.9, 1.2, 1.2]);
  k.sph(0.2, P.burlap, [3.9, 1.95, 1.2]);
  k.cone(0.28, 0.3, P.woodDark, [3.9, 2.1, 1.2], {}, 12);
  k.cyl(0.38, 0.38, 0.04, P.woodDark, [3.9, 2.08, 1.2], {}, 16);
  for (let i = 0; i < 9; i++) k.box(0.1, 0.7, 0.1, P.cream, [-3.6 + i * 0.9, 0, 2.5]); // fence
  k.box(7.4, 0.06, 0.06, P.cream, [0, 0.5, 2.5]);
  k.box(7.4, 0.06, 0.06, P.cream, [0, 0.28, 2.5]);
  return finish("garden", s, [0, 0, 3.8], [0, 4.0, 0]);
}

// ───────────── Alpharetta landmarks ─────────────
// Five places that make the town unmistakably Alpharetta. They are sightseeing stops, not services, so they have no
// opening hours; their windows and stage lights glow after dark. Each is about 8–10 units across; the town scales them to 0.88.

// 8 · Alpharetta City Hall on the Town Green: red brick, a white portico, a green copper cupola, a flag and a fountain.
function cityhall(): Building {
  const s = start("cityhall");
  const k = s.kit;
  k.box(7.8, 0.3, 7.6, P.stone, [0, 0, 1.2]);
  k.box(6.6, 3.1, 4.4, P.brick, [0, 0.3, -0.5]); // main block, front wall at z = 1.7
  k.box(7.0, 0.28, 4.8, P.white, [0, 3.4, -0.5]); // cornice
  k.roof(7.0, 1.3, 4.8, P.stoneDark, [0, 3.68, -0.5]);
  k.box(1.5, 0.9, 1.5, P.white, [0, 4.7, -0.5]); // cupola
  k.box(0.7, 0.6, 0.1, k.glass, [0, 4.85, 0.28]);
  k.sph(0.85, P.verdigris, [0, 5.75, -0.5], { scale: [1, 0.9, 1] });
  k.cyl(0.04, 0.04, 1.5, P.white, [0, 6.4, -0.5], {}, 8);
  const flag = k.group([0, 7.9, -0.5]);
  k.box(0.9, 0.25, 0.04, P.red, [0.45, -0.25, 0], { parent: flag });
  k.box(0.9, 0.25, 0.04, P.white, [0.45, -0.5, 0], { parent: flag });
  k.box(0.9, 0.25, 0.04, P.red, [0.45, -0.75, 0], { parent: flag });
  k.box(0.38, 0.5, 0.05, P.roofBlue, [0.19, -0.5, 0.01], { parent: flag, outline: false });
  for (const x of [-2.0, -0.7, 0.7, 2.0]) k.cyl(0.2, 0.2, 2.9, P.white, [x, 0.3, 2.6], {}, 14); // portico columns
  k.box(5.4, 0.3, 1.9, P.white, [0, 3.2, 2.35]);
  k.roof(2.0, 0.9, 5.6, P.white, [0, 3.5, 2.35], { rot: [0, HALF_PI, 0] }); // a front-facing pediment
  k.box(4.6, 0.16, 1.0, P.stone, [0, 0, 3.75]); // steps
  k.box(1.1, 1.9, 0.1, P.woodDark, [0, 0.3, 1.76]);
  k.box(1.1, 0.4, 0.1, k.glass, [0, 2.25, 1.76]);
  for (const x of [-2.6, 2.6]) for (const y of [0.8, 1.95]) k.box(0.8, 0.85, 0.1, k.glass, [x, y, 1.76]);
  // Town Green fountain
  k.cyl(1.2, 1.2, 0.4, P.stone, [0, 0, 5.1], {}, 28);
  k.cyl(1.0, 1.0, 0.06, P.glass, [0, 0.4, 5.1], { outline: false }, 28);
  k.cyl(0.14, 0.14, 0.9, P.stone, [0, 0.4, 5.1], {}, 10);
  const water = k.group([0, 1.5, 5.1]);
  k.sph(0.3, P.glass, [0, 0, 0], { parent: water });
  for (const x of [-3.5, 3.5]) {
    k.cyl(0.05, 0.05, 2.0, P.woodDark, [x, 0, 4.4], {}, 8); // lamp posts
    k.sph(0.18, k.glass, [x, 2.15, 4.4]);
  }
  for (const x of [-3.0, 3.0]) {
    k.box(1.3, 0.3, 0.7, P.wood, [x, 0, 6.0]); // flower beds
    k.sph(0.2, P.pink, [x - 0.35, 0.5, 6.0]);
    k.sph(0.2, P.sun, [x, 0.5, 6.05]);
    k.sph(0.2, P.white, [x + 0.35, 0.5, 5.95]);
  }
  return finish("cityhall", s, [0, 0, 7.3], [0, 8.6, 0], [
    (t) => { flag.rotation.y = Math.sin(t * 3) * 0.3; },
    (t) => { water.position.y = 1.5 + Math.sin(t * 3) * 0.06; },
  ]);
}

// A half-pipe canopy (a semicircular ring) with its axis along z, standing on the x–z plane, centred on its own origin.
function halfRing(outer: number, inner: number, depth: number) {
  const sh = new THREE.Shape();
  sh.moveTo(outer, 0);
  sh.absarc(0, 0, outer, 0, Math.PI, false);
  sh.lineTo(-inner, 0);
  sh.absarc(0, 0, inner, Math.PI, 0, true);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 24 });
  g.center();
  return g;
}
function halfDisc(radius: number, depth: number) {
  const sh = new THREE.Shape();
  sh.moveTo(-radius, 0);
  sh.absarc(0, 0, radius, Math.PI, 0, true);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 24 });
  g.center();
  return g;
}

// 9 · Ameris Bank Amphitheatre: a big white shell over the stage, grassy tiers, stage lights and a music sign.
function amphitheatre(): Building {
  const s = start("amphitheatre");
  const k = s.kit;
  const R = 3.5;
  k.box(9.4, 0.15, 9.2, P.stone, [0, 0, 0.9]);
  k.box(6.8, 0.7, 3.2, P.slate, [0, 0.15, -2.8]); // stage floor
  k.mesh(halfRing(R, 3.15, 3.2), P.white, [0, 0.85 + R / 2, -2.8]); // the canopy
  k.mesh(halfDisc(3.15, 0.25), P.slate, [0, 0.85 + 3.15 / 2, -2.8 - 1.5]); // the back wall
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) k.sph(0.15, k.glass, [x, 0.85 + Math.sqrt(3.0 * 3.0 - x * x), -1.4]); // stage lights
  for (const x of [-2.9, 2.9]) k.box(0.9, 1.5, 0.8, P.outline, [x, 0.85, -2.2]); // speakers
  const rows: [number, number][] = [[0.3, 0.2], [1.5, 0.4], [2.7, 0.6], [3.9, 0.8]];
  rows.forEach(([z, h], i) => k.box(8.6, h, 1.2, i % 2 ? P.grassDark : P.grass, [0, 0.15, z])); // lawn tiers
  const crowd = [P.peach, P.sun, P.blue, P.pink, P.leaf, P.white, P.red];
  for (let i = 0; i < 12; i++) {
    const row = i % 4;
    k.sph(0.17, crowd[i % crowd.length]!, [-3.3 + (i * 0.6) % 6.6 + (row % 2) * 0.3, 0.15 + rows[row]![1] + 0.2, rows[row]![0]]);
  }
  for (const x of [-4.0, 4.0]) k.cyl(0.07, 0.07, 3.0, P.woodDark, [x, 0.15, 5.0], {}, 8); // sign
  k.box(4.4, 1.0, 0.12, P.sun, [0, 2.45, 5.0]);
  k.box(0.1, 0.55, 0.06, P.outline, [-0.9, 2.62, 5.08], { outline: false });
  k.sph(0.14, P.outline, [-1.0, 2.55, 5.08], { outline: false });
  k.box(1.6, 0.1, 0.06, P.outline, [0.5, 2.75, 5.08], { outline: false });
  k.box(1.2, 0.1, 0.06, P.outline, [0.3, 2.55, 5.08], { outline: false });
  for (const x of [-4.0, 4.0]) k.sph(0.2, k.glass, [x, 3.3, 5.0]);
  return finish("amphitheatre", s, [0, 0, 6.2], [0, 6.0, 0]);
}

// 10 · Avalon: pastel storefronts, awnings, a fountain plaza and strings of lights.
function avalon(): Building {
  const s = start("avalon");
  const k = s.kit;
  k.box(9.6, 0.15, 7.6, P.path, [0, 0, 0.7]);
  const shops: { x: number; w: number; h: number; wall: string; roof: "gable" | "flat" | "pyramid"; awn: [string, string] }[] = [
    { x: -3.2, w: 2.8, h: 3.2, wall: P.coral, roof: "gable", awn: [P.forest, P.white] },
    { x: 0, w: 3.0, h: 4.2, wall: P.skyWall, roof: "flat", awn: [P.roofRed, P.white] },
    { x: 3.2, w: 2.8, h: 3.0, wall: P.wallYellow, roof: "pyramid", awn: [P.blue, P.white] },
  ];
  for (const sh of shops) {
    k.box(sh.w, sh.h, 3.0, sh.wall, [sh.x, 0.15, -1.6]);
    if (sh.roof === "gable") k.roof(sh.w + 0.2, 1.0, 3.2, P.roofRed, [sh.x, 0.15 + sh.h, -1.6]);
    if (sh.roof === "flat") { k.box(sh.w + 0.2, 0.3, 3.2, P.white, [sh.x, 0.15 + sh.h, -1.6]); }
    if (sh.roof === "pyramid") k.pyramid(sh.w + 0.2, 1.3, 3.2, P.roofBlue, [sh.x, 0.15 + sh.h, -1.6]);
    k.box(0.8, 1.5, 0.1, P.woodDark, [sh.x + 0.7, 0.15, -0.06]);
    k.box(1.0, 1.1, 0.1, k.glass, [sh.x - 0.6, 0.55, -0.06]);
    awning(k, sh.w - 0.3, 0.9, sh.awn, [sh.x, 2.0, 0.35], 0.4, 6);
  }
  k.box(0.9, 0.9, 0.1, k.glass, [0, 2.7, -0.06]); // upper windows on the tall shop
  k.cyl(0.4, 0.4, 0.1, P.white, [0, 3.55, -0.05], { rot: [HALF_PI, 0, 0] }, 24); // clock
  k.box(0.04, 0.26, 0.04, P.outline, [0, 3.58, 0.03], { outline: false });
  k.box(0.2, 0.04, 0.04, P.outline, [0.1, 3.58, 0.03], { outline: false });
  k.cyl(1.25, 1.25, 0.35, P.stone, [0, 0.15, 3.2], {}, 28); // fountain
  k.cyl(1.05, 1.05, 0.06, P.glass, [0, 0.5, 3.2], { outline: false }, 28);
  k.cyl(0.14, 0.14, 0.8, P.stone, [0, 0.5, 3.2], {}, 10);
  const spray = k.group([0, 1.5, 3.2]);
  k.sph(0.28, P.glass, [0, 0, 0], { parent: spray });
  for (const x of [-4.4, 4.4]) k.cyl(0.07, 0.07, 3.6, P.woodDark, [x, 0.15, 2.2], {}, 8);
  for (let j = 0; j < 11; j++) {
    const t = j / 10;
    k.sph(0.11, k.glass, [-4.4 + 8.8 * t, 3.6 - Math.sin(t * Math.PI) * 0.6, 2.2], { outline: false }); // string lights
  }
  for (const x of [-3.6, 3.6]) {
    k.box(0.9, 0.35, 0.9, P.wood, [x, 0.15, 3.6]); // planters with little trees
    k.cyl(0.1, 0.14, 0.8, P.woodDark, [x, 0.5, 3.6], {}, 8);
    k.sph(0.5, P.leaf, [x, 1.5, 3.6]);
  }
  return finish("avalon", s, [0, 0, 5.6], [0, 6.2, 0], [(t) => { spray.position.y = 1.5 + Math.sin(t * 3.2) * 0.07; }]);
}

// 11 · Big Creek Greenway: a creek, a wooden footbridge, the trail, a trailhead sign, a bike and a duck.
function greenway(): Building {
  const s = start("greenway");
  const k = s.kit;
  k.box(9.4, 0.1, 7.8, P.grassDark, [0, 0, 0]);
  k.box(9.4, 0.06, 2.4, P.creek, [0, 0.1, -0.4], { outline: false, cast: false });
  k.box(1.7, 0.05, 2.0, P.stone, [0, 0.1, 3.0], { outline: false }); // the concrete trail
  k.box(1.7, 0.05, 1.8, P.stone, [0, 0.1, -2.7], { outline: false });
  k.box(1.8, 0.18, 3.0, P.wood, [0, 0.5, -0.4]); // footbridge deck and ramps
  k.box(1.8, 0.16, 1.3, P.wood, [0, 0.3, 1.9], { rot: [0.28, 0, 0] });
  k.box(1.8, 0.16, 1.3, P.wood, [0, 0.3, -2.7], { rot: [-0.28, 0, 0] });
  for (const x of [-0.85, 0.85]) {
    for (const z of [-1.7, -0.9, -0.1, 0.9]) k.cyl(0.05, 0.05, 0.9, P.woodDark, [x, 0.55, z], {}, 6);
    k.box(0.08, 0.08, 3.0, P.wood, [x, 1.4, -0.4]);
  }
  const rocks: [number, number, number][] = [[-3.4, 0.1, 0.9], [-2.4, 0.1, -1.9], [3.1, 0.1, 0.9], [2.6, 0.1, -1.9], [-1.5, 0.1, 1.0]];
  rocks.forEach(([x, y, z], i) => k.mesh(new THREE.IcosahedronGeometry(0.3 + (i % 3) * 0.08, 0), P.rock, [x, y + 0.22, z], { scale: [1.2, 0.8, 1] }));
  for (const [x, z] of [[-3.5, -2.6], [3.5, -2.6]] as const) {
    k.cyl(0.18, 0.26, 1.2, P.woodDark, [x, 0.1, z], {}, 10);
    k.sph(1.0, P.leaf, [x, 2.1, z]);
    k.sph(0.65, P.leafDark, [x + 0.55, 1.7, z + 0.2]);
  }
  k.cyl(0.06, 0.06, 2.2, P.woodDark, [-3.0, 0.1, 3.0], {}, 8); // trailhead sign
  k.cyl(0.06, 0.06, 2.2, P.woodDark, [-1.8, 0.1, 3.0], {}, 8);
  k.box(1.8, 0.9, 0.12, P.forest, [-2.4, 1.4, 3.0]);
  k.box(1.3, 0.12, 0.04, P.cream, [-2.4, 2.0, 3.08], { outline: false });
  k.box(0.9, 0.12, 0.04, P.cream, [-2.4, 1.75, 3.08], { outline: false });
  const wheel = (x: number) => k.mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 20), P.outline, [x, 0.5, 4.0], { outline: false });
  wheel(2.2); wheel(3.2); // a bike leaning on the trail
  k.box(1.0, 0.06, 0.06, P.red, [2.7, 0.55, 4.0], { rot: [0, 0, 0.35] });
  k.box(0.06, 0.55, 0.06, P.red, [2.45, 0.5, 4.0]);
  k.box(0.35, 0.07, 0.2, P.outline, [2.4, 1.05, 4.0], { outline: false });
  k.box(0.06, 0.5, 0.06, P.steel, [3.2, 0.5, 4.0]);
  k.box(0.06, 0.06, 0.4, P.steel, [3.2, 1.0, 4.0]);
  const duck = k.group([-1.6, 0.18, -0.4]);
  k.sph(0.2, P.white, [0, 0.12, 0], { parent: duck, scale: [1.3, 0.9, 1] });
  k.sph(0.12, P.white, [0.22, 0.34, 0], { parent: duck });
  k.cone(0.05, 0.16, P.orange, [0.36, 0.33, 0], { parent: duck, rot: [0, 0, -HALF_PI] }, 6);
  return finish("greenway", s, [0, 0, 5.2], [0, 4.6, 0], [(t) => { duck.position.x = -1.6 + Math.sin(t * 0.5) * 2.4; duck.position.y = 0.18 + Math.sin(t * 2.5) * 0.02; duck.rotation.y = Math.cos(t * 0.5) > 0 ? 0 : Math.PI; }]);
}

// 12 · Wills Park: the equestrian barn with a paddock, a horse, a jump, hay bales and the park sign.
function willspark(): Building {
  const s = start("willspark");
  const k = s.kit;
  k.box(10.4, 0.1, 9.6, P.grassDark, [0.4, 0, 1.2]);
  k.box(4.4, 2.6, 3.6, P.roofRed2, [-1.2, 0.1, -1.8]); // barn, front at z = 0
  k.roof(4.8, 1.5, 4.0, P.woodDark, [-1.2, 2.7, -1.8]);
  k.box(0.9, 0.9, 0.1, P.cream, [-1.2, 2.5, 0.05]); // loft hatch
  k.box(1.8, 1.8, 0.1, P.cream, [-1.2, 0.1, 0.05]); // big door with an X
  k.box(0.1, 2.0, 0.05, P.roofRed2, [-1.2, 0.1, 0.12], { rot: [0, 0, 0.8], outline: false });
  k.box(0.1, 2.0, 0.05, P.roofRed2, [-1.2, 0.1, 0.12], { rot: [0, 0, -0.8], outline: false });
  k.box(0.8, 0.6, 0.8, P.cream, [-1.2, 4.1, -1.8]); // cupola
  k.pyramid(1.0, 0.6, 1.0, P.woodDark, [-1.2, 4.7, -1.8]);
  const fenceZ = 4.6;
  const post = (x: number, z: number) => k.box(0.12, 0.8, 0.12, P.cream, [x, 0.1, z]);
  for (let x = -3.2; x <= 4.01; x += 1.2) post(x, fenceZ);
  for (let z = 0.6; z < fenceZ; z += 1.0) { post(-3.2, z); post(4.0, z); }
  for (const y of [0.45, 0.72]) {
    k.box(7.2, 0.07, 0.07, P.cream, [0.4, y, fenceZ]);
    k.box(0.07, 0.07, 4.0, P.cream, [-3.2, y, 2.6]);
    k.box(0.07, 0.07, 4.0, P.cream, [4.0, y, 2.6]);
  }
  const H = (x: number, y: number, z: number): [number, number, number] => [0.4 + x, y, 2.4 + z];
  k.sph(0.55, P.woodDark, H(0, 1.15, 0), { scale: [1.6, 0.85, 0.8] }); // the horse, side-on
  k.box(0.35, 0.8, 0.3, P.woodDark, H(0.78, 1.0, 0), { rot: [0, 0, -0.5] });
  k.box(0.7, 0.3, 0.28, P.woodDark, H(1.28, 1.6, 0), { rot: [0, 0, -0.35] });
  k.box(0.24, 0.26, 0.26, P.wood, H(1.62, 1.4, 0), { rot: [0, 0, -0.35] });
  k.box(0.1, 0.8, 0.16, P.chestnut, H(0.62, 1.15, 0), { rot: [0, 0, -0.5] }); // mane
  k.cone(0.07, 0.2, P.woodDark, H(1.08, 2.0, 0.1), {}, 4);
  k.cone(0.07, 0.2, P.woodDark, H(1.08, 2.0, -0.1), {}, 4);
  k.sph(0.04, P.outline, H(1.35, 1.78, 0.15), { outline: false });
  for (const [dx, dz] of [[-0.55, 0.2], [-0.55, -0.2], [0.55, 0.2], [0.55, -0.2]] as const) {
    k.cyl(0.09, 0.07, 0.85, P.woodDark, H(dx, 0.08, dz), {}, 8);
    k.cyl(0.1, 0.1, 0.1, P.outline, H(dx, 0.0, dz), { outline: false }, 8);
  }
  const tail = k.group(H(-0.9, 1.35, 0));
  k.cone(0.12, 0.7, P.chestnut, [0, -0.35, 0], { parent: tail, rot: [0, 0, Math.PI] }, 6);
  for (const z of [3.1, 4.1]) k.box(0.1, 1.1, 0.1, P.cream, [3.0, 0.1, z]); // a jump
  k.box(0.08, 0.1, 1.1, P.red, [3.0, 0.95, 3.6]);
  k.box(0.08, 0.1, 1.1, P.white, [3.0, 0.65, 3.6]);
  for (const [x, y, z] of [[-3.9, 0.1, 0.8], [-3.9, 0.1, 1.6], [-3.9, 0.6, 1.2]] as const) k.box(0.9, 0.5, 0.6, P.sun, [x, y, z]); // hay
  k.cyl(0.06, 0.06, 1.8, P.woodDark, [-4.6, 0.1, 5.6], {}, 8); // park sign
  k.cyl(0.06, 0.06, 1.8, P.woodDark, [-3.2, 0.1, 5.6], {}, 8);
  k.box(2.0, 0.8, 0.12, P.forest, [-3.9, 1.1, 5.6]);
  k.box(1.4, 0.12, 0.04, P.cream, [-3.9, 1.6, 5.68], { outline: false });
  k.box(1.0, 0.12, 0.04, P.cream, [-3.9, 1.35, 5.68], { outline: false });
  return finish("willspark", s, [0.4, 0, 6.6], [-0.5, 6.0, 0], [(t) => { tail.rotation.z = Math.sin(t * 2.2) * 0.2; }]);
}

export const BUILDERS: Record<BuildingId, () => Building> = {
  lunch, pantry, library, market, help, fridge, garden, cityhall, amphitheatre, avalon, greenway, willspark,
};
