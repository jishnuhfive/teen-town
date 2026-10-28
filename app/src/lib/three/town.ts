// src/lib/three/town.ts
import * as THREE from "three";
import { Kit, PALETTE as P } from "./palette";
import { BUILDERS, type Building } from "./buildings";
import { buildStampTree, bush, bench, cloud, flowers, lamp, pineTree, rock, roundTree, type Prop, type StampTree } from "./props";
import { buildPip, type Pip } from "./pip";
import { createWalkers, type Walkers } from "./walkers";
import { BUILDING_IDS, type BuildingId } from "../types";

const rad = (d: number) => (d * Math.PI) / 180;

// Where each building stands (x, z in world units) and which way its front faces (degrees about y; 0 = toward the viewer).
// The island is 35 × 35, the plaza and ring road are at the centre, nothing stands within 7 units of the middle.
export const LAYOUT: Record<BuildingId, { x: number; z: number; ry: number }> = {
  lunch: { x: -11.6, z: -4.4, ry: 32 },
  pantry: { x: 11.2, z: -3.6, ry: -32 },
  library: { x: 0, z: -11.8, ry: 0 },
  market: { x: 11.6, z: 5.6, ry: -12 },
  help: { x: -11.4, z: 5.6, ry: 14 },
  fridge: { x: -5.8, z: 11.4, ry: 8 },
  garden: { x: 2.8, z: 12.4, ry: -6 },
};
export const ISLAND_HALF = 17.5;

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
  slab(ISLAND_HALF, 5, 0.5, P.grass, 0);
  slab(ISLAND_HALF - 0.8, 4.4, 1.6, P.soil, -0.5);
  slab(ISLAND_HALF - 2.6, 3.8, 1.8, P.stoneDark, -2.1);
  slab(ISLAND_HALF - 5.5, 3, 1.4, P.soilDark, -3.9);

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

  // — The Stamp Tree and Pip, in the middle of the plaza —
  const tree = buildStampTree();
  root.add(tree.root);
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
  scatter(() => (rnd() > 0.45 ? roundTree(0.9 + rnd() * 0.5) : pineTree(0.9 + rnd() * 0.5)), 24, 6, 8.5);
  scatter(() => bush(0.8 + rnd() * 0.5), 16, 5, 7.5);
  scatter(() => flowers(), 14, 4.6, 7.2);
  scatter(() => rock(0.6 + rnd() * 0.5), 6, 5, 9);

  const lamps: Prop[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const l = lamp();
    place(l, Math.cos(a) * 6.7, Math.sin(a) * 6.7, 0);
    lamps.push(l);
  }
  for (const a of [0.9, 2.4, 4.0]) {
    const b = bench();
    place(b, Math.cos(a) * 6.9, Math.sin(a) * 6.9, -a + Math.PI / 2);
  }

  // — Grass tufts: 260 instances in one draw call —
  const tuftGeo = new THREE.ConeGeometry(0.1, 0.38, 4);
  tuftGeo.translate(0, 0.19, 0);
  const tuftMat = new THREE.MeshToonMaterial({ color: P.grassDark });
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, 260);
  const dummy = new THREE.Object3D();
  for (let n = 0, tries = 0; n < 260 && tries < 3000; tries++) {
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
    [-30, 7, -14, 1.6], [28, 9, -20, 2], [-36, 5, 6, 1.4], [34, 6, 10, 1.7], [-12, 10, -34, 2.2], [14, 8, -38, 1.8], [0, 7, 36, 1.5],
  ];
  for (const [x, y, z, s] of cloudSpec) {
    const c = cloud(s);
    c.root.position.set(x, y, z);
    root.add(c.root);
    clouds.push(c.root);
    disposers.push(c.dispose);
  }
  for (const [x, z, s] of [[-6, -4, 3.4], [7, 3, 3.8], [0, 8, 3]] as const) {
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
      if (c.position.x > 46) c.position.x = -46;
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
    scenery.forEach((o, i) => { o.visible = !lite || i % 2 === 0; });
  }

  return { root, island, buildings, tree, pip, pickables, update, setNight, setLite, dispose: () => disposers.forEach((d) => d()) };
}
