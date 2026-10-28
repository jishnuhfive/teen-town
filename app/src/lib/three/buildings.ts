// src/lib/three/buildings.ts
import * as THREE from "three";
import { Kit, PALETTE as P, type V3 } from "./palette";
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
  return {
    id, root, body, glass: kit.glass,
    door: new THREE.Vector3(...door),
    label: new THREE.Vector3(...label),
    smoke: smoke ? new THREE.Vector3(...smoke) : undefined,
    anim,
    setGlow: (v) => { kit.glass.emissiveIntensity = v * 1.6; },
    setDim: (v) => kit.setDim(v),
    dispose: () => kit.dispose(),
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

export const BUILDERS: Record<BuildingId, () => Building> = { lunch, pantry, library, market, help, fridge, garden };
