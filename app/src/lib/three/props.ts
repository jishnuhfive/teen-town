// src/lib/three/props.ts
import * as THREE from "three";
import { Kit, PALETTE as P, mergeStatic, type V3 } from "./palette";

// Scenery. Each prop is a small group plus a dispose(); lamps also expose their glass so the town can light them at night.
export type Prop = { root: THREE.Group; glass: THREE.MeshToonMaterial; dispose: () => void };

function start() {
  const root = new THREE.Group();
  return { root, kit: new Kit(root, true) }; // shared materials: see Kit
}
function done(root: THREE.Group, kit: Kit): Prop {
  return { root, glass: kit.glass, dispose: () => kit.dispose() };
}

export function roundTree(scale = 1): Prop {
  const { root, kit } = start();
  kit.cyl(0.18, 0.26, 1.1, P.woodDark, [0, 0, 0], {}, 10);
  kit.sph(0.95, P.leaf, [0, 1.75, 0]);
  kit.sph(0.62, P.leafDark, [0.55, 1.35, 0.25]);
  kit.sph(0.55, P.leaf, [-0.5, 2.2, -0.1]);
  root.scale.setScalar(scale);
  return done(root, kit);
}

export function pineTree(scale = 1): Prop {
  const { root, kit } = start();
  kit.cyl(0.16, 0.22, 0.8, P.woodDark, [0, 0, 0], {}, 10);
  kit.cone(1.05, 1.3, P.leafDark, [0, 0.7, 0], {}, 8);
  kit.cone(0.8, 1.2, P.leaf, [0, 1.5, 0], {}, 8);
  kit.cone(0.55, 1.0, P.leafDark, [0, 2.2, 0], {}, 8);
  root.scale.setScalar(scale);
  return done(root, kit);
}

export function bush(scale = 1): Prop {
  const { root, kit } = start();
  kit.sph(0.5, P.leaf, [0, 0.4, 0]);
  kit.sph(0.38, P.leafDark, [0.42, 0.3, 0.1]);
  kit.sph(0.34, P.leaf, [-0.4, 0.3, -0.05]);
  root.scale.setScalar(scale);
  return done(root, kit);
}

export function lamp(): Prop {
  const { root, kit } = start();
  kit.cyl(0.05, 0.08, 2.0, P.woodDark, [0, 0, 0], {}, 8);
  kit.sph(0.2, kit.glass, [0, 2.15, 0], { outline: true });
  kit.cone(0.3, 0.22, P.woodDark, [0, 2.3, 0], {}, 8);
  return done(root, kit);
}

export function bench(): Prop {
  const { root, kit } = start();
  kit.box(1.5, 0.12, 0.5, P.wood, [0, 0.45, 0]);
  kit.box(1.5, 0.45, 0.08, P.wood, [0, 0.57, -0.22]);
  kit.box(0.1, 0.45, 0.45, P.woodDark, [-0.62, 0, 0]);
  kit.box(0.1, 0.45, 0.45, P.woodDark, [0.62, 0, 0]);
  return done(root, kit);
}

export function rock(scale = 1): Prop {
  const { root, kit } = start();
  kit.mesh(new THREE.IcosahedronGeometry(0.6, 0), P.rock, [0, 0.35, 0], { scale: [1.2, 0.8, 1] });
  root.scale.setScalar(scale);
  return done(root, kit);
}

export function flowers(): Prop {
  const { root, kit } = start();
  const colors = [P.pink, P.sun, P.white, P.peach, P.red];
  const spots: V3[] = [[0, 0, 0], [0.32, 0, 0.18], [-0.28, 0, 0.2]];
  spots.forEach((s, i) => {
    kit.cyl(0.02, 0.02, 0.28, P.leafDark, s, { outline: false }, 5);
    kit.sph(0.1, colors[i % colors.length]!, [s[0], 0.32, s[2]], { outline: false });
  });
  return done(root, kit);
}

// A soft cloud: a few squashed white spheres. No outline, no shadow.
export function cloud(scale = 1): Prop {
  const { root, kit } = start();
  const o = { outline: false, cast: false, receive: false } as const;
  const blobs: [number, number, number, number][] = [[0, 0, 0, 1.2], [1.2, -0.1, 0.2, 0.95], [-1.2, -0.15, 0, 0.9], [0.4, 0.5, 0, 0.9], [-0.5, 0.35, 0.3, 0.7]];
  for (const [x, y, z, r] of blobs) kit.sph(r, "#ffffff", [x, y, z], { ...o, scale: [1, 0.72, 1] });
  root.scale.setScalar(scale);
  const freeMerged = mergeStatic(root, [root]); // five blobs become one draw call
  const prop = done(root, kit);
  return { ...prop, dispose: () => { freeMerged(); prop.dispose(); } };
}

// The Stamp Tree: the town's centrepiece. Peaches appear on it as the visitor collects stamps.
export type StampTree = { root: THREE.Group; canopy: THREE.Group; peaches: THREE.Group[]; setPeaches: (n: number) => void; dispose: () => void };

export function buildStampTree(): StampTree {
  const root = new THREE.Group();
  root.userData.tree = true;
  const kit = new Kit(root);
  kit.cyl(1.5, 1.65, 0.35, P.stone, [0, 0, 0], {}, 32); // the planter ring
  kit.cyl(1.3, 1.3, 0.12, P.soil, [0, 0.35, 0], { outline: false }, 32);
  kit.cyl(0.3, 0.5, 2.5, P.woodDark, [0, 0.4, 0], {}, 12);
  const canopy = kit.group([0, 0, 0]);
  const blobs: [number, number, number, number, string][] = [
    [0, 3.9, 0, 1.9, P.leaf], [-1.3, 3.5, 0.4, 1.4, P.leafDark], [1.3, 3.6, -0.3, 1.4, P.leaf],
    [0.2, 4.9, 0.2, 1.3, P.leafDark], [0.1, 3.5, 1.2, 1.3, P.leaf],
  ];
  for (const [x, y, z, r, c] of blobs) kit.sph(r, c, [x, y, z], { parent: canopy });

  const peaches: THREE.Group[] = [];
  const N = 18;
  for (let i = 0; i < N; i++) {
    const phi = i * 2.399963; // golden angle: spreads the peaches evenly around the canopy
    const yy = -0.15 + (0.95 * (i + 0.5)) / N;
    const rr = Math.sqrt(1 - yy * yy);
    const g = kit.group([Math.cos(phi) * rr * 2.35, 3.9 + yy * 2.35, Math.sin(phi) * rr * 2.35], canopy);
    kit.sph(0.24, P.peachFruit, [0, 0, 0], { parent: g });
    kit.cone(0.09, 0.2, P.leafDark, [0, 0.24, 0], { parent: g, outline: false }, 6);
    g.scale.setScalar(0.0001);
    g.visible = false;
    peaches.push(g);
  }
  const setPeaches = (n: number) =>
    peaches.forEach((p, i) => {
      p.visible = i < n;
      p.scale.setScalar(i < n ? 1 : 0.0001);
    });
  root.position.y = 0;
  return { root, canopy, peaches, setPeaches, dispose: () => kit.dispose() };
}
