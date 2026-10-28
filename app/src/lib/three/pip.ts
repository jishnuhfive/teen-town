// src/lib/three/pip.ts
import * as THREE from "three";
import { Kit, PALETTE as P } from "./palette";

// Pip: Table Town's mascot, a round Georgia peach with a leaf. Original character, built from primitives.
// Pip faces +z, stands on y = 0, and is about 1.8 tall.
export type Pip = {
  root: THREE.Group;
  wave: () => void; // a short wave and hop
  update: (t: number, dt: number, reduced: boolean) => void;
  dispose: () => void;
};

export function buildPip(): Pip {
  const root = new THREE.Group();
  root.userData.pip = true;
  const kit = new Kit(root);
  const body = kit.group([0, 0.86, 0]);
  kit.sph(0.8, P.peachFruit, [0, 0, 0], { parent: body, scale: [1, 0.95, 1] });
  kit.sph(0.13, P.pink, [-0.48, -0.08, 0.6], { parent: body, scale: [1, 0.7, 0.4], outline: false }); // cheeks
  kit.sph(0.13, P.pink, [0.48, -0.08, 0.6], { parent: body, scale: [1, 0.7, 0.4], outline: false });
  const eyes = [-0.26, 0.26].map((x) => kit.sph(0.09, P.outline, [x, 0.14, 0.74], { parent: body, outline: false }));
  kit.mesh(new THREE.TorusGeometry(0.11, 0.028, 6, 14, Math.PI), P.outline, [0, -0.02, 0.77], { parent: body, rot: [0, 0, Math.PI], outline: false });
  const leaf = kit.group([0, 0.76, 0], body);
  kit.cyl(0.03, 0.04, 0.25, P.woodDark, [0, 0, 0], { parent: leaf, outline: false }, 6);
  kit.sph(0.22, P.leaf, [0.2, 0.26, 0], { parent: leaf, scale: [1.6, 0.3, 0.8], rot: [0, 0, 0.4] });
  kit.sph(0.2, P.leafDark, [-0.18, 0.22, 0], { parent: leaf, scale: [1.5, 0.3, 0.8], rot: [0, 0, -0.4] });
  for (const x of [-0.3, 0.3]) kit.sph(0.16, P.roofRed, [x, -0.78, 0.15], { parent: body, scale: [1, 0.6, 1.3] });
  kit.sph(0.14, P.peachFruit, [-0.8, -0.05, 0.1], { parent: body });
  const arm = kit.group([0.78, -0.05, 0.1], body); // the right arm pivots at the shoulder
  kit.sph(0.14, P.peachFruit, [0, 0, 0], { parent: arm });

  let waveT = 0;
  let nextBlink = 2.5;
  let blink = 0;
  return {
    root,
    wave: () => { waveT = 1.4; },
    update: (t, dt, reduced) => {
      if (reduced) { body.position.y = 0.86; return; }
      body.position.y = 0.86 + Math.abs(Math.sin(t * 2)) * 0.05;
      leaf.rotation.z = Math.sin(t * 1.4) * 0.12;
      if (t > nextBlink) { blink = 0.12; nextBlink = t + 2.5 + Math.random() * 2.5; }
      blink = Math.max(0, blink - dt);
      for (const e of eyes) e.scale.y = blink > 0 ? 0.12 : 1;
      if (waveT > 0) {
        waveT -= dt;
        arm.rotation.z = 2.2 + Math.sin(t * 14) * 0.4;
        body.position.y += Math.sin(Math.min(1, (1.4 - waveT) * 4) * Math.PI) * 0.18;
      } else arm.rotation.z *= 0.85;
    },
    dispose: () => kit.dispose(),
  };
}
