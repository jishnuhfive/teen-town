// src/lib/three/palette.ts
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Table Town's colours (the same family as tokens.css) and the Kit: a tiny toolbox that builds the town out of
// primitives, each with a cartoon outline. Units are metres-ish: a person is about 0.9 tall, a building about 3–6.
export const PALETTE = {
  cream: "#FFF3DC", wallYellow: "#FFE0A6", sage: "#B7DDB0", skyWall: "#CFE9F5", skyWall2: "#B7DBEE",
  coral: "#F7B7A3", mint: "#CFEFE2", peach: "#FF8A5B", peachFruit: "#FF9A6B", roofRed: "#E5603A",
  roofRed2: "#C9503C", roofBlue: "#3B6FA8", forest: "#1F5E4B", leaf: "#5FB46F", leafDark: "#3E8E5A",
  sun: "#FFC247", wood: "#B9824F", woodDark: "#8A5A33", stone: "#D9D2C5", stoneDark: "#9C948A",
  white: "#FFFFFF", glass: "#BEE7FF", lamp: "#FFD27A", outline: "#2B2118", soil: "#7A4E34",
  soilDark: "#4E3323", grass: "#8CCB6B", grassDark: "#6FB257", path: "#EAD7B0", plaza: "#F7E9C8",
  blue: "#2D7FF9", heart: "#E4503F", brick: "#B7573A", burlap: "#E9D8B4", steel: "#9AA5A8",
  rock: "#B9B2A6", pink: "#F6A5B0", red: "#E4503F", orange: "#FF9F43",
  verdigris: "#5CB5A0", slate: "#46515E", creek: "#7FC8EE", chestnut: "#6B3F24",
} as const;

export type V3 = [number, number, number];

export const OUTLINE = 0.045; // outline thickness in world units
const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: PALETTE.outline, side: THREE.BackSide });
const DIM_COLOR = new THREE.Color("#9aa3a0");

// A 3-step gradient: shadow, mid, light. Gives every toon material its flat, cartoon shading.
let gradient: THREE.DataTexture | null = null;
export function toonGradient(): THREE.DataTexture {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.generateMipmaps = false;
    gradient.needsUpdate = true;
  }
  return gradient;
}

export type PartOpts = {
  rot?: V3;
  scale?: V3;
  outline?: boolean; // default true
  outlineWidth?: number;
  cast?: boolean; // casts a shadow, default true
  receive?: boolean; // default true
  parent?: THREE.Object3D; // default: the kit's root
};

export class Kit {
  root: THREE.Object3D;
  glass: THREE.MeshToonMaterial; // windows and lanterns: its emissiveIntensity is the glow
  // Props (trees, lamps, clouds…) use ONE shared set of materials, so thousands of them can be merged into a few meshes.
  private static sharedMats = new Map<string, THREE.MeshToonMaterial>();
  private static sharedGlass: THREE.MeshToonMaterial | null = null;
  private shared: boolean;
  private materials = new Map<string, THREE.MeshToonMaterial>();
  private tracked: { mat: THREE.MeshToonMaterial; base: THREE.Color }[] = [];
  private geos: THREE.BufferGeometry[] = [];

  constructor(root: THREE.Object3D, shared = false) {
    this.root = root;
    this.shared = shared;
    if (shared) {
      this.materials = Kit.sharedMats;
      Kit.sharedGlass ??= new THREE.MeshToonMaterial({ color: PALETTE.glass, gradientMap: toonGradient(), emissive: new THREE.Color(PALETTE.lamp), emissiveIntensity: 0 });
      this.glass = Kit.sharedGlass;
      return;
    }
    this.glass = new THREE.MeshToonMaterial({
      color: PALETTE.glass,
      gradientMap: toonGradient(),
      emissive: new THREE.Color(PALETTE.lamp),
      emissiveIntensity: 0,
    });
    this.tracked.push({ mat: this.glass, base: this.glass.color.clone() });
  }

  // One material per colour per kit (so a building can be dimmed on its own).
  mat(hex: string) {
    let m = this.materials.get(hex);
    if (!m) {
      m = new THREE.MeshToonMaterial({ color: hex, gradientMap: toonGradient() });
      this.materials.set(hex, m);
      if (!this.shared) this.tracked.push({ mat: m, base: m.color.clone() });
    }
    return m;
  }

  // 0 = normal colours, 1 = washed-out grey. Used when a filter excludes a building.
  setDim(v: number) {
    for (const { mat, base } of this.tracked) mat.color.copy(base).lerp(DIM_COLOR, v * 0.75);
  }

  // The base primitive: `pos` is the CENTRE of the geometry, which must itself be centred on its origin.
  mesh(geo: THREE.BufferGeometry, material: string | THREE.Material, pos: V3, o: PartOpts = {}) {
    this.geos.push(geo);
    const parent = o.parent ?? this.root;
    const m = new THREE.Mesh(geo, typeof material === "string" ? this.mat(material) : material);
    m.position.set(...pos);
    if (o.rot) m.rotation.set(...o.rot);
    if (o.scale) m.scale.set(...o.scale);
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.receive ?? true;
    parent.add(m);
    if (o.outline !== false) {
      geo.computeBoundingBox();
      const box = geo.boundingBox!;
      if (box.getCenter(new THREE.Vector3()).length() > 0.02) console.warn("Kit: geometry is not centred", box);
      const size = box.getSize(new THREE.Vector3());
      const w = o.outlineWidth ?? OUTLINE;
      const ol = new THREE.Mesh(geo, OUTLINE_MAT);
      ol.position.copy(m.position);
      ol.rotation.copy(m.rotation);
      ol.scale.set(
        m.scale.x * (1 + (2 * w) / Math.max(size.x, 0.1)),
        m.scale.y * (1 + (2 * w) / Math.max(size.y, 0.1)),
        m.scale.z * (1 + (2 * w) / Math.max(size.z, 0.1)),
      );
      ol.raycast = () => {}; // clicks go to the real mesh
      ol.userData.outline = true;
      parent.add(ol);
    }
    return m;
  }

  // For the helpers below, pos.y is the BASE (so stacking is easy); for sph it is the centre.
  box(w: number, h: number, d: number, c: string | THREE.Material, pos: V3 = [0, 0, 0], o: PartOpts = {}) {
    return this.mesh(new THREE.BoxGeometry(w, h, d), c, [pos[0], pos[1] + h / 2, pos[2]], o);
  }
  cyl(rt: number, rb: number, h: number, c: string | THREE.Material, pos: V3 = [0, 0, 0], o: PartOpts = {}, seg = 20) {
    return this.mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, [pos[0], pos[1] + h / 2, pos[2]], o);
  }
  cone(r: number, h: number, c: string | THREE.Material, pos: V3 = [0, 0, 0], o: PartOpts = {}, seg = 16) {
    return this.mesh(new THREE.ConeGeometry(r, h, seg), c, [pos[0], pos[1] + h / 2, pos[2]], o);
  }
  sph(r: number, c: string | THREE.Material, pos: V3 = [0, 0, 0], o: PartOpts = {}) {
    return this.mesh(new THREE.SphereGeometry(r, 18, 14), c, pos, o);
  }
  // A gable roof: w along x (the ridge runs parallel to the front wall), d front-to-back, h the rise.
  roof(w: number, h: number, d: number, c: string | THREE.Material, pos: V3 = [0, 0, 0], o: PartOpts = {}) {
    const s = new THREE.Shape();
    s.moveTo(-d / 2, 0);
    s.lineTo(d / 2, 0);
    s.lineTo(0, h);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    g.center();
    return this.mesh(g, c, [pos[0], pos[1] + h / 2, pos[2]], o);
  }
  // A four-sided pyramid roof w × d at the base, h tall.
  pyramid(w: number, h: number, d: number, c: string | THREE.Material, pos: V3 = [0, 0, 0], o: PartOpts = {}) {
    const g = new THREE.ConeGeometry(w / Math.SQRT2, h, 4, 1);
    g.rotateY(Math.PI / 4);
    g.scale(1, 1, d / w);
    return this.mesh(g, c, [pos[0], pos[1] + h / 2, pos[2]], o);
  }
  group(pos: V3 = [0, 0, 0], parent?: THREE.Object3D) {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.userData.dyn = true; // an animated group: mergeStatic() leaves everything inside it alone
    (parent ?? this.root).add(g);
    return g;
  }

  dispose() {
    this.geos.forEach((g) => g.dispose());
    if (this.shared) return; // the shared materials live as long as the page
    this.materials.forEach((m) => m.dispose());
    this.glass.dispose();
  }
}

// Draw-call saver. Merges every STATIC mesh found under `sources` into a few big meshes (one per material and shadow
// setting) that live under `parent`. Anything inside a kit.group() (an animated part) is left untouched, and so are
// instanced meshes. Outline meshes are merged too, and keep their `userData.outline` flag so lite mode can hide them.
// Returns a function that frees the merged geometry.
export function mergeStatic(parent: THREE.Object3D, sources: THREE.Object3D[]): () => void {
  parent.updateWorldMatrix(true, false);
  const inv = parent.matrixWorld.clone().invert();
  type Bucket = { mat: THREE.Material; cast: boolean; receive: boolean; outline: boolean; geos: THREE.BufferGeometry[] };
  const buckets = new Map<string, Bucket>();
  const meshes: THREE.Mesh[] = [];
  const visit = (o: THREE.Object3D) => {
    if (o.userData.dyn) return;
    const m = o as THREE.Mesh;
    if (m.isMesh && !(m as THREE.InstancedMesh).isInstancedMesh) meshes.push(m);
    for (const c of o.children) visit(c);
  };
  for (const s of sources) {
    s.updateWorldMatrix(true, true);
    visit(s);
  }
  const mat4 = new THREE.Matrix4();
  for (const m of meshes) {
    const material = m.material as THREE.Material;
    const outline = !!m.userData.outline;
    const key = `${material.uuid}|${m.castShadow}|${m.receiveShadow}|${outline}`;
    let b = buckets.get(key);
    if (!b) buckets.set(key, (b = { mat: material, cast: m.castShadow, receive: m.receiveShadow, outline, geos: [] }));
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal" && name !== "uv") g.deleteAttribute(name);
    mat4.multiplyMatrices(inv, m.matrixWorld);
    g.applyMatrix4(mat4);
    b.geos.push(g);
    m.removeFromParent();
  }
  const made: THREE.BufferGeometry[] = [];
  for (const b of buckets.values()) {
    const geo = mergeGeometries(b.geos, false);
    b.geos.forEach((g) => g.dispose());
    if (!geo) continue;
    made.push(geo);
    const mesh = new THREE.Mesh(geo, b.mat);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.receive;
    if (b.outline) {
      mesh.userData.outline = true;
      mesh.raycast = () => {};
    }
    parent.add(mesh);
  }
  return () => made.forEach((g) => g.dispose());
}
