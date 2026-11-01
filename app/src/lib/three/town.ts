// src/lib/three/town.ts
import * as THREE from "three";
import { Kit, PALETTE as P, mergeStatic } from "./palette";
import { BUILDERS, type Building } from "./buildings";
import { buildStampTree, bush, bench, cloud, flowers, lamp, pineTree, rock, roundTree, type Prop, type StampTree } from "./props";
import { buildPip, type Pip } from "./pip";
import { createWalkers, type Walkers } from "./walkers";
import { BUILDING_IDS, type BuildingId } from "../types";

const rad = (d: number) => (d * Math.PI) / 180;

// Where each building stands (x, z in world units), which way its front faces (degrees about y; 0 = toward the viewer)
// and an optional scale. The island is 50 × 50: the original seven places form the inner ring around the plaza; the five
// Alpharetta landmarks stand on the outer ring. Nothing stands within 7 units of the middle.
export const LAYOUT: Record<BuildingId, { x: number; z: number; ry: number; s?: number }> = {
  lunch: { x: -11.6, z: -4.4, ry: 32 },
  pantry: { x: 11.2, z: -3.6, ry: -32 },
  library: { x: 0, z: -11.8, ry: 0 },
  market: { x: 11.6, z: 5.6, ry: -12 },
  help: { x: -11.4, z: 5.6, ry: 14 },
  fridge: { x: -5.8, z: 11.4, ry: 8 },
  garden: { x: 2.8, z: 12.4, ry: -6 },
  cityhall: { x: -14, z: -18.5, ry: 14, s: 0.88 },
  amphitheatre: { x: 15, z: -18, ry: -16, s: 0.88 },
  willspark: { x: -21, z: 4.5, ry: 52, s: 0.88 },
  avalon: { x: -14.5, z: 19.5, ry: 22, s: 0.88 },
  greenway: { x: 14.5, z: 19, ry: -22, s: 0.88 },
};
export const ISLAND_HALF = 25;

export type Town = {
  root: THREE.Group;
  island: THREE.Group; // the ground, props and paths (everything but the buildings, the tree and Pip)
  buildings: Record<BuildingId, Building>;
  tree: StampTree;
  pip: Pip;
  pickables: THREE.Object3D[]; // what a click can hit
  update: (t: number, dt: number, reduced: boolean) => void;
  setNight: (v: number) => void; // 0 day … 1 night: lamps, fireflies
  setLite: (lite: boolean) => void; // hides the outlines and half the scenery: about half the draw calls
  dispose: () => void;
};

function shapeRect(half: number, r: number) {
  const s = new THREE.Shape();
  s.moveTo(-half + r, -half);
  s.lineTo(half - r, -half);
  s.quadraticCurveTo(half, -half, half, -half + r);
  s.lineTo(half, half - r);
  s.quadraticCurveTo(half, half, half - r, half);
  s.lineTo(-half + r, half);
  s.quadraticCurveTo(-half, half, -half, half - r);
  s.lineTo(-half, -half + r);
  s.quadraticCurveTo(-half, -half, -half + r, -half);
  return s;
}

// A seeded random generator, so the scenery lands in the same places on every load.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildTown(): Town {
  const root = new THREE.Group();
  const island = new THREE.Group();
  root.add(island);
  const disposers: (() => void)[] = [];
  const kit = new Kit(island);
  disposers.push(() => kit.dispose());
  const rnd = mulberry32(11);

  // — Ground: four stacked rounded slabs, so the island looks like a floating chunk of the town —
  const slab = (half: number, r: number, depth: number, color: string, top: number) => {
    const g = new THREE.ExtrudeGeometry(shapeRect(half, r), { depth, bevelEnabled: false, curveSegments: 12 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, top - depth, 0);
    kit.mesh(g, color, [0, 0, 0], { outline: false });
  };
  slab(ISLAND_HALF, 7, 0.5, P.grass, 0);
  slab(ISLAND_HALF - 0.8, 6.4, 1.8, P.soil, -0.5);
  slab(ISLAND_HALF - 3.2, 5.6, 2.2, P.stoneDark, -2.3);
  slab(ISLAND_HALF - 7.5, 4.5, 1.8, P.soilDark, -4.5);

  // — Plaza, ring road and the little paths to every building —
  const flat = (geo: THREE.BufferGeometry, color: string, y: number) => {
    geo.rotateX(-Math.PI / 2);
    const m = kit.mesh(geo, color, [0, y, 0], { outline: false, cast: false });
    return m;
  };
  flat(new THREE.RingGeometry(4.5, 6.0, 72), P.path, 0.05);
  flat(new THREE.CircleGeometry(4.5, 56), P.plaza, 0.07);
  for (const id of BUILDING_IDS) {
    const { x, z } = LAYOUT[id];
    const dist = Math.hypot(x, z);
    const from = 5.9;
    const to = dist - 3.6;
    if (to - from > 0.4) {
      const dx = x / dist;
      const dz = z / dist;
      const mid = (from + to) / 2;
      kit.box(1.1, 0.05, to - from, P.path, [dx * mid, 0.03, dz * mid], { outline: false, cast: false, rot: [0, Math.atan2(dx, dz), 0] });
    }
  }

  // — Buildings —
  const buildings = {} as Record<BuildingId, Building>;
  for (const id of BUILDING_IDS) {
    const b = BUILDERS[id]();
    b.root.position.set(LAYOUT[id].x, 0, LAYOUT[id].z);
    b.root.rotation.y = rad(LAYOUT[id].ry);
    if (LAYOUT[id].s) b.root.scale.setScalar(LAYOUT[id].s!);
    root.add(b.root);
    buildings[id] = b;
    disposers.push(b.dispose);
  }
  root.updateMatrixWorld(true);

  // Door mats where each path would end
  for (const id of BUILDING_IDS) {
    const w = buildings[id].root.localToWorld(buildings[id].door.clone());
    const g = new THREE.CircleGeometry(0.9, 24);
    g.rotateX(-Math.PI / 2);
    kit.mesh(g, P.path, [w.x, 0.05, w.z], { outline: false, cast: false });
  }

  // Merge the ground, paths and door mats into a few meshes (they never move)
  const groundParts = island.children.filter((c) => (c as THREE.Mesh).isMesh);
  disposers.push(mergeStatic(island, groundParts));

  // — The Stamp Tree and Pip, in the middle of the plaza —
  const tree = buildStampTree();
  root.add(tree.root);
  disposers.push(mergeStatic(tree.root, [tree.root]));
  disposers.push(tree.dispose);
  const pip = buildPip();
  pip.root.position.set(2.7, 0.07, 1.9);
  pip.root.rotation.y = rad(-35);
  pip.root.scale.setScalar(0.95);
  root.add(pip.root);
  disposers.push(pip.dispose);

  // — Scenery: trees, bushes, flowers, rocks, lamps, benches, scattered where nothing else stands —
  const free = (x: number, z: number, minB: number, minC: number) =>
    Math.abs(x) < ISLAND_HALF - 1.5 && Math.abs(z) < ISLAND_HALF - 1.5 && Math.hypot(x, z) > minC &&
    BUILDING_IDS.every((id) => Math.hypot(x - LAYOUT[id].x, z - LAYOUT[id].z) > minB);
  const scenery: THREE.Object3D[] = [];
  const place = (prop: Prop, x: number, z: number, ry = rnd() * Math.PI * 2) => {
    scenery.push(prop.root);
    prop.root.position.set(x, 0, z);
    prop.root.rotation.y = ry;
    island.add(prop.root);
    disposers.push(prop.dispose);
  };
  const scatter = (make: () => Prop, count: number, minB: number, minC: number) => {
    for (let n = 0, tries = 0; n < count && tries < 400; tries++) {
      const x = (rnd() * 2 - 1) * (ISLAND_HALF - 2);
      const z = (rnd() * 2 - 1) * (ISLAND_HALF - 2);
      if (!free(x, z, minB, minC)) continue;
      place(make(), x, z);
      n++;
    }
  };
  scatter(() => (rnd() > 0.45 ? roundTree(0.9 + rnd() * 0.5) : pineTree(0.9 + rnd() * 0.5)), 46, 6.5, 8.5);
  scatter(() => bush(0.8 + rnd() * 0.5), 30, 5.5, 7.5);
  scatter(() => flowers(), 26, 5, 7.2);
  scatter(() => rock(0.6 + rnd() * 0.5), 10, 5.5, 9);

  const lamps: Prop[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const l = lamp();
    place(l, Math.cos(a) * 6.7, Math.sin(a) * 6.7, 0);
    lamps.push(l);
  }
  for (let i = 0; i < 8; i++) { // a second ring of lamps lights the outer landmarks
    const a = (i / 8) * Math.PI * 2 + 0.55;
    const l = lamp();
    place(l, Math.cos(a) * 16.5, Math.sin(a) * 16.5, 0);
    lamps.push(l);
  }
  for (const a of [0.9, 2.4, 4.0]) {
    const b = bench();
    place(b, Math.cos(a) * 6.9, Math.sin(a) * 6.9, -a + Math.PI / 2);
  }

  // The scenery never moves, so merge it: half goes in group A and half in group B (lite mode hides B)
  const sceneryA = new THREE.Group();
  const sceneryB = new THREE.Group();
  island.add(sceneryA, sceneryB);
  disposers.push(mergeStatic(sceneryA, scenery.filter((_, i) => i % 2 === 0)));
  disposers.push(mergeStatic(sceneryB, scenery.filter((_, i) => i % 2 === 1)));

  // — Grass tufts: 520 instances in one draw call —
  const tuftGeo = new THREE.ConeGeometry(0.1, 0.38, 4);
  tuftGeo.translate(0, 0.19, 0);
  const tuftMat = new THREE.MeshToonMaterial({ color: P.grassDark });
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, 520);
  const dummy = new THREE.Object3D();
  for (let n = 0, tries = 0; n < 520 && tries < 6000; tries++) {
    const x = (rnd() * 2 - 1) * (ISLAND_HALF - 1);
    const z = (rnd() * 2 - 1) * (ISLAND_HALF - 1);
    if (!free(x, z, 4.2, 6.4)) continue;
    dummy.position.set(x, 0, z);
    dummy.rotation.set(0, rnd() * 3, (rnd() - 0.5) * 0.3);
    dummy.scale.setScalar(0.7 + rnd() * 0.9);
    dummy.updateMatrix();
    tufts.setMatrixAt(n++, dummy.matrix);
  }
  tufts.receiveShadow = true;
  island.add(tufts);
  disposers.push(() => { tuftGeo.dispose(); tuftMat.dispose(); tufts.dispose(); });

  // — Clouds: a ring of them framing the island, and big puffs underneath it —
  const clouds: THREE.Object3D[] = [];
  const cloudSpec: [number, number, number, number][] = [
    [-42, 7, -20, 1.8], [40, 9, -28, 2.2], [-50, 5, 8, 1.6], [48, 6, 14, 1.9], [-16, 10, -50, 2.4], [20, 8, -54, 2], [0, 7, 52, 1.7], [-34, 8, 34, 1.5], [36, 7, 38, 1.6],
  ];
  for (const [x, y, z, s] of cloudSpec) {
    const c = cloud(s);
    c.root.position.set(x, y, z);
    root.add(c.root);
    clouds.push(c.root);
    disposers.push(c.dispose);
  }
  for (const [x, z, s] of [[-10, -6, 4.6], [10, 4, 5.2], [0, 12, 4], [-14, 14, 3.4], [16, -10, 3.8]] as const) {
    const c = cloud(s);
    c.root.position.set(x, -6.4, z);
    root.add(c.root);
    disposers.push(c.dispose);
  }

  // — Chimney smoke above the Lunch Hall —
  const puffGeo = new THREE.SphereGeometry(0.28, 10, 8);
  const puffMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false });
  const smokeOrigin = buildings.lunch.root.localToWorld(buildings.lunch.smoke!.clone());
  const puffs = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(puffGeo, puffMat.clone());
    m.castShadow = false;
    root.add(m);
    return m;
  });
  disposers.push(() => { puffGeo.dispose(); puffMat.dispose(); puffs.forEach((p) => (p.material as THREE.Material).dispose()); });

  // — Fireflies over the garden, visible only at night —
  const flyGeo = new THREE.SphereGeometry(0.07, 8, 6);
  const flyMat = new THREE.MeshBasicMaterial({ color: "#FFE98A", transparent: true, opacity: 0 });
  const fireflies = new THREE.InstancedMesh(flyGeo, flyMat, 16);
  const seeds = Array.from({ length: 16 }, () => [rnd() * 6.28, rnd() * 6.28, 0.5 + rnd()] as const);
  fireflies.visible = false;
  root.add(fireflies);
  disposers.push(() => { flyGeo.dispose(); flyMat.dispose(); fireflies.dispose(); });

  const walkers: Walkers = createWalkers(10);
  root.add(walkers.root);
  disposers.push(walkers.dispose);

  const gardenAt = new THREE.Vector3(LAYOUT.garden.x, 0, LAYOUT.garden.z);
  const lampGlass = lamps.map((l) => l.glass);
  const pickables = [...BUILDING_IDS.map((id) => buildings[id].root), tree.root, pip.root];

  function update(t: number, dt: number, reduced: boolean) {
    pip.update(t, dt, reduced);
    if (reduced) return;
    for (const id of BUILDING_IDS) for (const f of buildings[id].anim) f(t);
    walkers.update(t, dt);
    tree.canopy.rotation.z = Math.sin(t * 0.8) * 0.012;
    clouds.forEach((c, i) => {
      c.position.x += dt * (0.25 + (i % 3) * 0.12);
      if (c.position.x > 64) c.position.x = -64;
    });
    puffs.forEach((p, i) => {
      const k = (t * 0.35 + i / puffs.length) % 1;
      p.position.set(smokeOrigin.x + k * 0.8, smokeOrigin.y + k * 3, smokeOrigin.z - k * 0.5);
      p.scale.setScalar(0.5 + k * 1.2);
      (p.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - k);
    });
    if (fireflies.visible) {
      seeds.forEach(([a, b, s], i) => {
        dummy.position.set(gardenAt.x + Math.sin(t * 0.4 * s + a) * 4, 0.8 + Math.sin(t * 0.9 * s + b) * 0.5 + 0.5, gardenAt.z + Math.cos(t * 0.35 * s + b) * 3);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        fireflies.setMatrixAt(i, dummy.matrix);
      });
      fireflies.instanceMatrix.needsUpdate = true;
    }
  }

  function setNight(v: number) {
    for (const g of lampGlass) g.emissiveIntensity = v * 2;
    flyMat.opacity = v;
    fireflies.visible = v > 0.05;
  }

  function setLite(lite: boolean) {
    root.traverse((o) => { if (o.userData.outline) o.visible = !lite; });
    sceneryB.visible = !lite;
  }

  return { root, island, buildings, tree, pip, pickables, update, setNight, setLite, dispose: () => disposers.forEach((d) => d()) };
}
