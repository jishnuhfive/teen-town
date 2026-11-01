// src/lib/three/controller.ts
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import gsap from "gsap";
import { buildTown, type Town } from "./town";
import { skyAt, sunDirection } from "../sky";
import { BUILDING_IDS, isLandmark, type BuildingId, type OpenState } from "../types";

// The 3D town as one object the React side drives. It owns the renderer, camera, lights, picking, camera flights
// and the day/night cycle; React tells it what to show (time, open states, filters, peaches) and listens for clicks.
export type LabelPos = { x: number; y: number; visible: boolean };

export type TownEvents = {
  onSelect: (id: BuildingId | null) => void; // a building (or empty ground) was clicked
  onHover: (id: BuildingId | null) => void;
  onTree: () => void; // the Stamp Tree was clicked
  onPip: () => void; // Pip was clicked
  onLabels: (p: Record<BuildingId, LabelPos>) => void; // screen positions for the HTML labels (write to the DOM, not React state)
  onSky: (s: { top: string; bottom: string; stars: number }) => void;
  onReady: () => void; // first frame drawn
  onSlow: () => void; // the device is struggling: suggest the 2D mode
};

export type TownController = {
  setTime: (hour: number) => void; // 0–24
  setOpen: (states: Partial<Record<BuildingId, OpenState>>) => void;
  setMatch: (ids: ReadonlySet<BuildingId> | null) => void; // null = no filter; otherwise non-matching buildings fade
  setPeaches: (n: number) => void;
  select: (id: BuildingId | null) => void; // flies the camera there (no event fired)
  resetView: () => void;
  stats: () => { calls: number; triangles: number }; // draw calls and triangles of the last frame (shown with ?stats=1)
  setReduced: (v: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  setGrowth: (t: number) => void; // 0–1: the Stamp Tree grows from 0.82 to 1.18 with the teen's volunteer hours // shifts the view left on wide screens so the panel never covers the town
  dispose: () => void;
};

function homeView(aspect: number) {
  // Portrait phones sit further back: far enough that the 50-unit island's width fits the narrow horizontal view.
  const fitWidth = 26.5 / (Math.tan(THREE.MathUtils.degToRad(16)) * aspect);
  const dist = Math.min(Math.max(THREE.MathUtils.clamp(74 + (1.6 - aspect) * 58, 68, 122), fitWidth), 210);
  const target = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3(0, 0.62, 0.78).normalize().multiplyScalar(dist).add(target);
  return { pos, target };
}

export function createTownController(host: HTMLElement, ev: TownEvents, opts: { lite: boolean; reduced: boolean }): TownController {
  let reduced = opts.reduced;
  let lite = opts.lite;

  const renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.25 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none;outline:none";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 400);
  const hemi = new THREE.HemisphereLight("#bfe3ff", "#6b5a45", 1);
  const sun = new THREE.DirectionalLight("#ffffff", 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  const sc = sun.shadow.camera;
  sc.left = -38; sc.right = 38; sc.top = 38; sc.bottom = -38; sc.near = 1; sc.far = 200;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun, sun.target);

  const town: Town = buildTown();
  scene.add(town.root);
  town.setLite(lite);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !reduced;
  controls.dampingFactor = 0.07;
  controls.minPolarAngle = 0.45;
  controls.maxPolarAngle = 1.25;
  controls.minAzimuthAngle = -0.9;
  controls.maxAzimuthAngle = 0.9;
  controls.minDistance = 14;
  controls.maxDistance = 220; // room for the portrait home view (see homeView)
  controls.screenSpacePanning = false;
  controls.rotateSpeed = 0.6;

  // — view offset: with the info panel open on a wide screen, the town slides left by 0.1 × width —
  // On phones the panel is a bottom sheet instead, so the town slides up by 0.22 × height.
  const offset = { v: 0, u: 0 };
  const applyOffset = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    if (Math.abs(offset.v) < 1e-4 && Math.abs(offset.u) < 1e-4) camera.clearViewOffset();
    else camera.setViewOffset(w, h, offset.v * w, offset.u * h, w, h);
  };
  const setPanelOpen = (open: boolean) => {
    const wide = host.clientWidth >= 900;
    gsap.to(offset, { v: open && wide ? 0.1 : 0, u: open && !wide ? 0.22 : 0, duration: reduced ? 0 : 0.5, ease: "power2.out", overwrite: true, onUpdate: applyOffset });
  };

  // — size —
  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    applyOffset();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  const home = homeView(camera.aspect);
  camera.position.copy(home.pos);
  controls.target.copy(home.target);
  controls.update();

  // — time of day —
  let night = 0;
  let hour = 12;
  const states: Partial<Record<BuildingId, OpenState>> = {};
  const applyGlow = () => {
    for (const id of BUILDING_IDS) {
      const open = states[id] === "open";
      // Landmarks have no hours: they simply light up after dark.
      town.buildings[id].setGlow(isLandmark(id) ? night * 0.9 : open ? 0.35 + 0.65 * night : night * 0.2);
    }
  };
  const setTime = (h: number) => {
    hour = h;
    const s = skyAt(h);
    sun.color.copy(s.sun);
    sun.intensity = s.sunI;
    hemi.intensity = s.amb;
    sunDirection(h, sun.position).multiplyScalar(70);
    night = s.night;
    town.setNight(night);
    applyGlow();
    ev.onSky({ top: s.top.getStyle(), bottom: s.bottom.getStyle(), stars: s.stars });
  };
  setTime(hour);

  // — camera flights —
  const fly = (pos: THREE.Vector3, target: THREE.Vector3, dur = 1.1) => {
    const p0 = camera.position.clone();
    const t0 = controls.target.clone();
    const k = { t: 0 };
    gsap.killTweensOf(k);
    gsap.to(k, {
      t: 1,
      duration: reduced ? 0 : dur,
      ease: "power3.inOut",
      onUpdate: () => {
        camera.position.lerpVectors(p0, pos, k.t);
        controls.target.lerpVectors(t0, target, k.t);
        controls.update();
      },
    });
  };
  const resetView = () => {
    const v = homeView(camera.aspect);
    fly(v.pos, v.target, 1.2);
  };

  // — selection, hover, lift —
  let selected: BuildingId | null = null;
  let hovered: BuildingId | null = null;
  const lift = (id: BuildingId) => {
    const b = town.buildings[id];
    const sel = selected === id;
    const hov = hovered === id;
    const s = sel ? 1.05 : hov ? 1.035 : 1;
    gsap.to(b.body.position, { y: sel ? 0.35 : hov ? 0.15 : 0, duration: reduced ? 0 : 0.4, ease: "back.out(2)", overwrite: "auto" });
    gsap.to(b.body.scale, { x: s, y: s, z: s, duration: reduced ? 0 : 0.4, ease: "back.out(2.5)", overwrite: "auto" });
  };
  const select = (id: BuildingId | null) => {
    const prev = selected;
    selected = id;
    if (prev) lift(prev);
    if (!id) return;
    lift(id);
    const b = town.buildings[id];
    const target = b.root.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1.4, 0));
    const dir = camera.position.clone().sub(controls.target).normalize();
    dir.y = THREE.MathUtils.clamp(dir.y, 0.35, 0.6);
    dir.normalize();
    const near = (isLandmark(id) ? 25 : 16) * THREE.MathUtils.clamp(1.3 / camera.aspect, 1, 2.2); // landmarks are bigger; portrait phones stand further back
    fly(target.clone().add(dir.multiplyScalar(near)), target);
    if (!reduced) gsap.fromTo(b.body.scale, { y: 0.9 }, { y: 1.05, duration: 0.7, ease: "elastic.out(1,0.4)", overwrite: "auto" });
  };

  // — picking —
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (e: PointerEvent): { id: BuildingId | null; tree: boolean; pip: boolean } => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(town.pickables, true)[0];
    let o: THREE.Object3D | null = hit?.object ?? null;
    while (o) {
      if (o.userData.buildingId) return { id: o.userData.buildingId as BuildingId, tree: false, pip: false };
      if (o.userData.tree) return { id: null, tree: true, pip: false };
      if (o.userData.pip) return { id: null, tree: false, pip: true };
      o = o.parent;
    }
    return { id: null, tree: false, pip: false };
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.buttons) return;
    const { id, tree, pip } = pick(e);
    canvas.style.cursor = id || tree || pip ? "pointer" : "grab";
    if (id === hovered) return;
    const prev = hovered;
    hovered = id;
    if (prev) lift(prev);
    if (id) lift(id);
    ev.onHover(id);
  };
  let down: { x: number; y: number; t: number } | null = null;
  const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onUp = (e: PointerEvent) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 450;
    down = null;
    if (moved > 6 || !quick) return; // it was a drag, not a click
    const { id, tree, pip } = pick(e);
    if (pip) { town.pip.wave(); ev.onPip(); return; }
    if (tree) { ev.onTree(); return; }
    select(id);
    if (!id) resetView();
    ev.onSelect(id);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);

  // — filters: non-matching buildings wash out —
  const dimTweens: Record<string, { v: number }> = {};
  const setMatch = (ids: ReadonlySet<BuildingId> | null) => {
    for (const id of BUILDING_IDS) {
      const target = ids && !ids.has(id) && !isLandmark(id) ? 1 : 0; // landmarks never fade: filters are about services
      const s = (dimTweens[id] ??= { v: 0 });
      gsap.to(s, { v: target, duration: reduced ? 0 : 0.5, ease: "power2.out", overwrite: true, onUpdate: () => town.buildings[id].setDim(s.v) });
    }
  };

  // — peaches on the Stamp Tree —
  const setPeaches = (n: number) => {
    town.tree.peaches.forEach((p, i) => {
      const want = i < n ? 1 : 0.0001;
      if (want > 0.5) p.visible = true;
      gsap.to(p.scale, {
        x: want, y: want, z: want,
        duration: reduced ? 0 : 0.8, delay: reduced ? 0 : i * 0.05,
        ease: want > 0.5 ? "back.out(3)" : "power2.in",
        overwrite: "auto",
        onComplete: () => { p.visible = want > 0.5; },
      });
    });
  };

  // — the Stamp Tree grows with volunteer hours: scale 0.82 (none) to 1.18 (100 hours), never more —
  const TREE_MIN = 0.82;
  const TREE_MAX = 1.18;
  let introDone = false;
  const setGrowth = (t: number) => {
    const s = THREE.MathUtils.clamp(TREE_MIN + (TREE_MAX - TREE_MIN) * THREE.MathUtils.clamp(t, 0, 1), TREE_MIN, TREE_MAX);
    if (!introDone || reduced) { gsap.killTweensOf(town.tree.root.scale); town.tree.root.scale.setScalar(s); return; }
    gsap.to(town.tree.root.scale, { x: s, y: s, z: s, duration: 1.2, ease: "power2.out", overwrite: true });
  };

  // — the intro: the island pops in, the buildings bounce up one by one, the camera glides down —
  const intro = () => {
    if (reduced) { introDone = true; return; }
    const final = camera.position.clone();
    camera.position.copy(final).multiplyScalar(1.45).add(new THREE.Vector3(0, 12, 0));
    gsap.to(camera.position, { x: final.x, y: final.y, z: final.z, duration: 2.4, ease: "power3.out", onUpdate: () => controls.update() });
    gsap.from(town.island.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.9, ease: "back.out(1.4)" });
    BUILDING_IDS.forEach((id, i) => gsap.from(town.buildings[id].root.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 1.2, delay: 0.35 + i * 0.09, ease: "elastic.out(1,0.55)" }));
    gsap.from(town.tree.root.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 1.2, delay: 0.2, ease: "elastic.out(1,0.6)", onComplete: () => { introDone = true; } });
    gsap.from(town.pip.root.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.9, delay: 1.1, ease: "back.out(2)" });
  };

  // — the loop —
  const timer = new THREE.Timer();
  const v = new THREE.Vector3();
  const labels = {} as Record<BuildingId, LabelPos>;
  for (const id of BUILDING_IDS) labels[id] = { x: 0, y: 0, visible: false };
  let frame = 0;
  let ready = false;
  let slowFrames = 0;
  let sampled = 0;

  const tick = () => {
    if (document.hidden) return;
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.1);
    const t = timer.getElapsed();
    town.update(t, dt, reduced);
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -14, 14);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -14, 14);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 3);
    controls.update();
    renderer.render(scene, camera);

    if ((frame++ & 1) === 0) {
      const w = host.clientWidth;
      const h = host.clientHeight;
      for (const id of BUILDING_IDS) {
        const b = town.buildings[id];
        v.copy(b.label);
        b.root.localToWorld(v);
        v.project(camera);
        const L = labels[id];
        L.x = (v.x * 0.5 + 0.5) * w;
        L.y = (-v.y * 0.5 + 0.5) * h;
        L.visible = v.z < 1 && L.x > 0 && L.x < w && L.y > 0 && L.y < h;
      }
      ev.onLabels(labels);
    }
    if (!ready) { ready = true; intro(); ev.onReady(); }
    if (!lite && frame > 120 && sampled < 90) { // watch 90 frames after the intro; if it is slow, offer the 2D mode
      sampled++;
      if (dt > 0.04) slowFrames++;
      if (sampled === 90 && slowFrames > 45) {
        lite = true;
        town.setLite(true);
        renderer.setPixelRatio(1);
        sun.shadow.mapSize.set(1024, 1024);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
        ev.onSlow();
      }
    }
  };
  renderer.setAnimationLoop(tick);

  return {
    setTime,
    setOpen: (s) => { Object.assign(states, s); applyGlow(); },
    setMatch,
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
    setPeaches,
    select,
    resetView,
    setReduced: (r) => { reduced = r; controls.enableDamping = !r; },
    setPanelOpen,
    setGrowth,
    dispose: () => {
      gsap.killTweensOf(offset);
      renderer.setAnimationLoop(null);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      gsap.killTweensOf(camera.position);
      controls.dispose();
      town.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
