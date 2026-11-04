// src/deck/vortex.ts
// The scattered-websites scene and the fusion. Each real screenshot is cut into 3,456 tiny quads, one instance each:
// at rest they line up into a perfect browser window; when "shatter" runs they swirl into one vortex, and when "form"
// runs the same quads land as a real frame of the Teen Town page. Everything is one draw call on the GPU.
import * as THREE from "three";
import gsap from "gsap";
import { SITES } from "./content";

const urls = import.meta.glob("./sites/*.jpg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
import townUrl from "./town.jpg";

const N = SITES.length;
const COLS = 72; // quads across one window
const ROWS = 48;
const CELL_W = 1024; // one window in the atlas
const CELL_H = 720;
const BAR_H = 38; // browser bar painted above each screenshot
const ATLAS_COLS = 5;
const ATLAS_ROWS = Math.ceil(N / ATLAS_COLS);
const TARGET_COLS = 368; // 368 × 216 = 23 × 72 × 48, so every quad has exactly one place in the final picture
const TARGET_ROWS = 216;

const VERT = /* glsl */ `
  attribute vec2 aCell;
  attribute vec2 aTarget;
  attribute float aWin;
  attribute vec4 aRand;
  uniform vec4 uPos[${N}];   // x, y, z, width
  uniform vec4 uRot[${N}];   // rx, ry, rz, appear
  uniform vec2 uView;
  uniform vec2 uCoverScale;
  uniform float uShatter, uForm, uTime;
  varying vec2 vA, vB;
  varying float vMix, vGlow, vDim;

  mat3 rot(vec3 a) {
    float sx = sin(a.x), cx = cos(a.x), sy = sin(a.y), cy = cos(a.y), sz = sin(a.z), cz = cos(a.z);
    return mat3(cz, sz, 0., -sz, cz, 0., 0., 0., 1.) * mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cx, sx, 0., -sx, cx);
  }

  void main() {
    int w = int(aWin);
    vec4 P = uPos[w];
    vec4 R = uRot[w];
    vec2 size = vec2(P.w, P.w * ${(CELL_H / CELL_W).toFixed(5)});
    mat3 M = rot(R.xyz);

    // at rest: part of its window
    vec3 c0 = P.xyz + M * vec3((aCell - .5) * size * vec2(1., -1.) * R.w, 0.);
    vec3 o0 = M * vec3(position.xy * size / vec2(${COLS}., ${ROWS}.) * 1.03 * R.w, 0.);

    // in flight: a spark in the vortex
    float delay = aRand.x * .4;
    float s = smoothstep(delay, delay + .6, uShatter);
    float minDim = min(uView.x, uView.y);
    float ang = aRand.y * 6.2832 + uTime * (.5 + aRand.z * 1.2) + uShatter * uShatter * (9. + aRand.w * 7.);
    float rad = mix(.62, .035, uShatter * uShatter) * minDim * (.3 + aRand.w * .7);
    vec3 c1 = vec3(cos(ang) * rad * 1.35, sin(ang) * rad, (aRand.z - .5) * 500. * (1. - uShatter * .8));
    vec3 o1 = vec3(position.xy * (2.5 + aRand.x * 3.), 0.);

    // landed: one pixel of the real site
    float d2 = aRand.z * .4;
    float f = smoothstep(d2, d2 + .6, uForm);
    vec3 c2 = vec3((aTarget - .5) * uView * vec2(1., -1.), 0.);
    vec3 o2 = vec3(position.xy * uView / vec2(${TARGET_COLS}., ${TARGET_ROWS}.) * 1.04, 0.);

    vec3 pos = mix(mix(c0, c1, s), c2, f) + mix(mix(o0, o1, s), o2, f);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);

    vec2 inCell = aCell + position.xy * vec2(1., -1.) / vec2(${COLS}., ${ROWS}.);
    float col = mod(float(w), ${ATLAS_COLS}.);
    float row = floor(float(w) / ${ATLAS_COLS}.);
    vA = vec2((col + inCell.x) / ${ATLAS_COLS}., 1. - (row + inCell.y) / ${ATLAS_ROWS}.);
    vec2 tgt = aTarget + position.xy * vec2(1., -1.) / vec2(${TARGET_COLS}., ${TARGET_ROWS}.);
    vB = (tgt - .5) * uCoverScale + .5;
    vB.y = 1. - vB.y;
    vMix = f;
    vGlow = s * (1. - f);
    vDim = clamp(1. + (P.z - 90.) / 620., .34, 1.) * (1. - s) + s;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uAtlas, uTarget;
  varying vec2 vA, vB;
  varying float vMix, vGlow, vDim;
  void main() {
    vec3 a = texture2D(uAtlas, vA).rgb * vDim;
    vec3 b = texture2D(uTarget, vB).rgb;
    vec3 col = mix(a, b, smoothstep(.15, 1., vMix));
    col = mix(col, col * .55 + vec3(1., .62, .36) * .75, vGlow * .75);
    gl_FragColor = vec4(col, 1.);
    #include <colorspace_fragment>
  }
`;

const loadImage = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = rej;
  i.src = src;
});

type Win = { x: number; y: number; z: number; w: number; rx: number; ry: number; rz: number; appear: number; seed: number };

// Paint every screenshot under a browser bar with its real address, into one big texture.
async function buildAtlas() {
  const c = document.createElement("canvas");
  c.width = CELL_W * ATLAS_COLS;
  c.height = CELL_H * ATLAS_ROWS;
  const g = c.getContext("2d")!;
  g.fillStyle = "#222";
  g.fillRect(0, 0, c.width, c.height);
  const imgs = await Promise.all(SITES.map((s) => loadImage(urls[`./sites/${s.file}.jpg`]!)));
  imgs.forEach((img, i) => {
    const s = SITES[i]!;
    const x = (i % ATLAS_COLS) * CELL_W;
    const y = Math.floor(i / ATLAS_COLS) * CELL_H;
    g.drawImage(img, x, y + BAR_H, CELL_W, CELL_H - BAR_H);
    g.fillStyle = "#3a3f44";
    g.fillRect(x, y, CELL_W, BAR_H);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((d, k) => { g.fillStyle = d; g.beginPath(); g.arc(x + 20 + k * 18, y + 19, 6, 0, 7); g.fill(); });
    g.fillStyle = "#23272b";
    g.beginPath(); g.roundRect(x + 84, y + 7, CELL_W - 104, 24, 12); g.fill();
    g.save();
    g.beginPath(); g.rect(x + 100, y, CELL_W - 136, BAR_H); g.clip();
    g.fillStyle = "#d9dde0";
    g.font = "500 15px 'Plus Jakarta Sans Variable', sans-serif";
    g.fillText(s.url, x + 100, y + 24);
    g.restore();
  });
  return c;
}

export type Vortex = Awaited<ReturnType<typeof createVortex>>;

export async function createVortex(host: HTMLElement) {
  await document.fonts.ready;
  const [atlasCanvas, townImg] = await Promise.all([buildAtlas(), loadImage(townUrl)]);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 10, 6000);

  const atlas = new THREE.CanvasTexture(atlasCanvas);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = renderer.capabilities.getMaxAnisotropy();
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  const target = new THREE.Texture(townImg);
  target.colorSpace = THREE.SRGBColorSpace;
  target.needsUpdate = true;

  // One unit quad, instanced once per piece of each window.
  const count = N * COLS * ROWS;
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.instanceCount = count;
  const aCell = new Float32Array(count * 2);
  const aTarget = new Float32Array(count * 2);
  const aWin = new Float32Array(count);
  const aRand = new Float32Array(count * 4);
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  let k = 0;
  for (let w = 0; w < N; w++) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++, k++) {
        aCell[k * 2] = (c + .5) / COLS;
        aCell[k * 2 + 1] = (r + .5) / ROWS;
        aWin[k] = w;
        const t = order[k]!;
        aTarget[k * 2] = ((t % TARGET_COLS) + .5) / TARGET_COLS;
        aTarget[k * 2 + 1] = (Math.floor(t / TARGET_COLS) + .5) / TARGET_ROWS;
        for (let e = 0; e < 4; e++) aRand[k * 4 + e] = Math.random();
      }
    }
  }
  geo.setAttribute("aCell", new THREE.InstancedBufferAttribute(aCell, 2));
  geo.setAttribute("aTarget", new THREE.InstancedBufferAttribute(aTarget, 2));
  geo.setAttribute("aWin", new THREE.InstancedBufferAttribute(aWin, 1));
  geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(aRand, 4));

  const uPos = Array.from({ length: N }, () => new THREE.Vector4());
  const uRot = Array.from({ length: N }, () => new THREE.Vector4());
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uAtlas: { value: atlas }, uTarget: { value: target }, uPos: { value: uPos }, uRot: { value: uRot },
      uView: { value: new THREE.Vector2(1, 1) }, uCoverScale: { value: new THREE.Vector2(1, 1) },
      uShatter: { value: 0 }, uForm: { value: 0 }, uTime: { value: 0 },
    },
    depthTest: true,
    depthWrite: true,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.z = (h / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.updateProjectionMatrix();
    material.uniforms.uView!.value.set(w, h);
    // "cover", the way the live page will fill this screen
    const screen = w / h;
    const img = townImg.width / townImg.height;
    material.uniforms.uCoverScale!.value.set(screen < img ? screen / img : 1, screen < img ? 1 : img / screen);
  };
  resize();
  window.addEventListener("resize", resize);

  // Hand-scattered across the screen, nearer and larger as each one arrives.
  const wins: Win[] = SITES.map((_, i) => ({ x: 0, y: 0, z: -2000, w: 0, rx: 0, ry: 0, rz: 0, appear: 0, seed: i * 7.13 + 1 }));
  const shown: number[] = [];
  let wobble = 1;
  let mouseX = 0;
  let mouseY = 0;
  const onMouse = (e: PointerEvent) => { mouseX = e.clientX / window.innerWidth - .5; mouseY = e.clientY / window.innerHeight - .5; };
  window.addEventListener("pointermove", onMouse);

  const rand = (i: number, n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };

  function arrive(i: number, fast = false) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const win = wins[i]!;
    // golden-angle spiral, so the mess always spreads over the whole screen
    const a = i * 2.39996 + rand(i, 1);
    const r = Math.sqrt((i + 1) / N);
    const tx = Math.cos(a) * r * W * .4;
    const ty = Math.sin(a) * r * H * .34;
    win.x = tx * 1.6; win.y = ty * 1.6; win.z = 500; win.w = W * (.3 + rand(i, 2) * .1);
    win.rz = (rand(i, 3) - .5) * .55; win.rx = (rand(i, 4) - .5) * .8; win.ry = (rand(i, 5) - .5) * .9; win.appear = 0;
    shown.forEach((j) => { gsap.to(wins[j]!, { z: `-=${fast ? 0 : 42}`, duration: .7, ease: "power2.out" }); });
    wins[i]!.z = 500;
    shown.push(i);
    gsap.to(win, {
      x: tx, y: ty, z: 90, appear: 1,
      rz: (rand(i, 3) - .5) * .13, rx: (rand(i, 4) - .5) * .16, ry: (rand(i, 5) - .5) * .22,
      duration: fast ? .01 : .85, ease: "back.out(1.3)",
    });
  }

  const tick = (t: number) => {
    uPos.forEach((u, i) => {
      const w = wins[i]!;
      const dz = 1 + w.z / 1600;
      u.set(
        w.x + Math.sin(t * .35 + w.seed) * 14 * wobble - mouseX * 60 * dz,
        w.y + Math.cos(t * .29 + w.seed) * 11 * wobble + mouseY * 40 * dz,
        w.z + Math.sin(t * .2 + w.seed) * 18 * wobble,
        w.w,
      );
      uRot[i]!.set(w.rx + Math.sin(t * .23 + w.seed) * .02 * wobble + mouseY * .05, w.ry + Math.cos(t * .19 + w.seed) * .03 * wobble + mouseX * .07, w.rz, w.appear);
    });
    material.uniforms.uTime!.value = t;
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  return {
    arrive,
    shownCount: () => shown.length,
    // Bring every window into the storm, then pull them into one: resolves once the town's picture has formed.
    fuse(onConverge: () => void) {
      SITES.forEach((_, i) => { if (!shown.includes(i)) arrive(i, true); });
      const u = material.uniforms;
      return new Promise<void>((resolve) => {
        const tl = gsap.timeline({ onComplete: resolve });
        tl.to({ v: 1 }, { v: 0, duration: 1, onUpdate() { wobble = this.targets()[0].v as number; } }, 0)
          .to(wins, { rz: "+=0.5", duration: 1.5, ease: "power2.in", stagger: .012 }, 0)
          .to(u.uShatter!, { value: 1, duration: 3.1, ease: "power2.in" }, 0)
          .call(onConverge, undefined, 2.95)
          .to(u.uForm!, { value: 1, duration: 1.55, ease: "expo.out" }, 3.05);
      });
    },
    // Fade out to whatever is under the canvas (the real page), then clean up.
    async dissolve(seconds: number) {
      await gsap.to(host, { opacity: 0, duration: seconds, ease: "power1.inOut" });
      this.dispose();
    },
    dispose() {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(wins);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMouse);
      geo.dispose();
      material.dispose();
      atlas.dispose();
      target.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
