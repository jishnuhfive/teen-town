// src/lib/three/walkers.ts
import * as THREE from "three";
import { toonGradient } from "./palette";

// Neighbours strolling around the ring road, drawn as two InstancedMeshes (bodies and heads): 2 draw calls for everyone.
export type Walkers = { root: THREE.Group; update: (t: number, dt: number) => void; dispose: () => void };

export function createWalkers(count = 10, r0 = 4.9, r1 = 5.8): Walkers {
  const root = new THREE.Group();
  const bodyGeo = new THREE.CapsuleGeometry(0.2, 0.45, 4, 10);
  const headGeo = new THREE.SphereGeometry(0.19, 12, 10);
  const bodyMat = new THREE.MeshToonMaterial({ color: "#ffffff", gradientMap: toonGradient() });
  const headMat = new THREE.MeshToonMaterial({ color: "#f2c6a0", gradientMap: toonGradient() });
  const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, count);
  const heads = new THREE.InstancedMesh(headGeo, headMat, count);
  bodies.castShadow = heads.castShadow = true;
  const shirts = ["#FF8A5B", "#5FB46F", "#2D7FF9", "#FFC247", "#F6A5B0", "#1F5E4B"];
  const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const angle: number[] = [];
  const speed: number[] = [];
  const radius: number[] = [];
  for (let i = 0; i < count; i++) {
    angle.push(rnd(i) * Math.PI * 2);
    speed.push((0.5 + rnd(i + 40) * 0.5) * (i % 2 === 0 ? 1 : -1));
    radius.push(r0 + rnd(i + 80) * (r1 - r0));
    bodies.setColorAt(i, new THREE.Color(shirts[i % shirts.length]!));
  }
  const dummy = new THREE.Object3D();
  const update = (t: number, dt: number) => {
    for (let i = 0; i < count; i++) {
      angle[i]! += (speed[i]! * dt) / radius[i]!;
      const a = angle[i]!;
      const bob = Math.abs(Math.sin(t * 6 + i)) * 0.05;
      const dir = speed[i]! > 0 ? 1 : -1;
      dummy.position.set(Math.cos(a) * radius[i]!, 0.43 + bob, Math.sin(a) * radius[i]!);
      dummy.rotation.set(0, Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir), 0);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);
      dummy.position.y += 0.55;
      dummy.updateMatrix();
      heads.setMatrixAt(i, dummy.matrix);
    }
    bodies.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
  };
  update(0, 0);
  root.add(bodies, heads);
  return { root, update, dispose: () => { bodyGeo.dispose(); headGeo.dispose(); bodyMat.dispose(); headMat.dispose(); bodies.dispose(); heads.dispose(); } };
}
