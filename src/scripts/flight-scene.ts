// 3D scene behind the home page hero and "How booking works" (src/pages/index.astro, started by
// src/scripts/journey.ts). The Fly Guide 787-9 cruises over a cloud sea at blue dusk behind the hero
// text; while the booking steps play it flies on in the distance above the boarding pass; at the
// last step the camera swoops in beside it and it climbs off into the morning sun.
// The plane is a FlightGear model (GPL-2.0), repainted in Fly Guide colours: see
// public/licenses/plane-model.txt. Everything follows one journey progress (0..1, see JOURNEY in
// journey.ts), eased so it glides; on top of that the clouds drift, the lights blink and the camera
// follows the mouse a little. Kept light: modest resolution that drops further on slow computers,
// half the frame rate while nothing is moving, and no drawing at all while it is off screen.
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
  type Texture,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import planeUrl from '../assets/models/flyguide-787.glb?url';

export interface FlightScene {
  /** Resolves once the plane is loaded and the first frame is drawn */
  ready: Promise<void>;
  setProgress(p: number): void;
  /** Mouse position over the hero, -1..1 on each axis */
  setPointer(x: number, y: number): void;
  /** Draw frames only while the section is on screen */
  setRunning(on: boolean): void;
}

interface Options {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  lowPower: boolean;
  /** How quickly the scene catches up with the scroll (higher = closer; default 5) */
  follow?: number;
}

const DEG = Math.PI / 180;
const CLOUD_Y = -32;
/** Journey progress where the last booking step (the climb into the sun) starts */
const CLIMB = 0.68;
/** The still picture of the hero is 16:9; H_FOV is its horizontal field of view */
const WIDE = 16 / 9;
const H_FOV = 2 * Math.atan(Math.tan((35 * Math.PI) / 360) * WIDE);

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// ---------- Keyframes ----------
// Values pass smoothly through every key (cubic Hermite with Catmull-Rom tangents), so the camera
// never stops dead at a key.
type Keys = [number, number[]][];

function track(keys: Keys, s: number, out: number[]) {
  const n = keys.length;
  if (s <= keys[0][0]) return keys[0][1].forEach((v, k) => (out[k] = v));
  if (s >= keys[n - 1][0]) return keys[n - 1][1].forEach((v, k) => (out[k] = v));
  let i = 0;
  while (s > keys[i + 1][0]) i++;
  const [s1, p1] = keys[i];
  const [s2, p2] = keys[i + 1];
  const [s0, p0] = i > 0 ? keys[i - 1] : [s1 - (s2 - s1), p1];
  const [s3, p3] = i + 2 < n ? keys[i + 2] : [s2 + (s2 - s1), p2];
  const t = (s - s1) / (s2 - s1);
  const t2 = t * t;
  const t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;
  const span = s2 - s1;
  for (let k = 0; k < p1.length; k++) {
    const m1 = ((p2[k] - p0[k]) / (s2 - s0)) * span;
    const m2 = ((p3[k] - p1[k]) / (s3 - s1)) * span;
    out[k] = h00 * p1[k] + h10 * m1 + h01 * p2[k] + h11 * m2;
  }
}

// s = journey progress: 0 top of the page, 0.2 hero scrolled away, 0.2..1 the four booking steps
// (the climb starts at CLIMB). Plane nose points +x, its right wing +z.
const PLANE_POS: Keys = [
  [0, [0, 0, 0]],
  [0.2, [8, 10, 0]],
  [0.45, [20, 12, -6]],
  [0.62, [30, 12, -8]],
  [0.74, [40, 16, -10]],
  [0.87, [110, 34, -60]],
  [1, [480, 96, -300]],
];
// pitch (nose up), roll (right wing down), yaw (nose left) in degrees
const PLANE_ROT: Keys = [
  [0, [6, -8, 3]],
  [0.2, [6, -5, 2]],
  [0.62, [6, -6, 2]],
  [0.74, [9, -12, 8]],
  [0.87, [8, -10, 16]],
  [1, [9, -4, 26]],
];
const CAM: Keys = [
  [0, [-26, 6, 106]],
  [0.2, [-34, 0, 170]],
  [0.45, [-6, 2, 162]],
  [0.62, [8, 4, 156]],
  [0.74, [-14, 6, 74]],
  [0.87, [-60, 18, 50]],
  [1, [-96, 24, 30]],
];
// Where the camera looks, relative to the plane: during the booking steps it looks below the plane,
// so the plane flies in the upper part of the screen, above the boarding pass
const AIM: Keys = [
  [0, [6, 0, 0]],
  [0.2, [6, -24, 0]],
  [0.62, [6, -24, 0]],
  [0.74, [6, 0, 0]],
  [1, [0, 0, 0]],
];

// ---------- Light through the climb: night, dawn, sunrise, morning ----------
interface Look {
  at: number;
  top: string;
  horizon: string;
  below: string;
  sun: string;
  sunAmt: number;
  stars: number;
  lit: string;
  shade: string;
  key: string;
  keyInt: number;
  sky: string;
  ground: string;
  hemi: number;
  env: number;
}

// Blue all the way: deep blue night, blue dusk, blue-violet dawn with a small warm sun, bright blue
// morning that matches the light page below
const LOOKS: Look[] = [
  { at: 0, top: '#0a1033', horizon: '#1c2a6e', below: '#0a0c2a', sun: '#ffb37a', sunAmt: 0, stars: 1, lit: '#2a3478', shade: '#0e1236', key: '#9fb0ff', keyInt: 0.5, sky: '#2f3c8f', ground: '#0a0c26', hemi: 0.45, env: 0.15 },
  { at: 0.42, top: '#0f1a4f', horizon: '#2c3f9a', below: '#141c4c', sun: '#ffa46a', sunAmt: 0.15, stars: 0.6, lit: '#4458b0', shade: '#182260', key: '#b4c0ff', keyInt: 0.9, sky: '#3f50a8', ground: '#141c4c', hemi: 0.55, env: 0.22 },
  { at: 0.64, top: '#1c2f86', horizon: '#6f7fe0', below: '#2a3480', sun: '#ffb07a', sunAmt: 0.55, stars: 0.12, lit: '#b9c4ff', shade: '#3d4aa0', key: '#dfe4ff', keyInt: 2, sky: '#8a96e8', ground: '#2a3480', hemi: 0.8, env: 0.45 },
  { at: 0.82, top: '#3558d0', horizon: '#b8c8ff', below: '#7f90e0', sun: '#ffd9b0', sunAmt: 0.8, stars: 0, lit: '#f2f5ff', shade: '#8a98dc', key: '#f4f6ff', keyInt: 2.6, sky: '#c4d0ff', ground: '#7f90e0', hemi: 1, env: 0.7 },
  { at: 1, top: '#6f8ff0', horizon: '#dfe4ff', below: '#c3cbf5', sun: '#fff2dc', sunAmt: 0.7, stars: 0, lit: '#ffffff', shade: '#b6bfe8', key: '#ffffff', keyInt: 3, sky: '#dfe6ff', ground: '#8a96d8', hemi: 1.1, env: 0.8 },
];
const COLOR_KEYS = ['top', 'horizon', 'below', 'sun', 'lit', 'shade', 'key', 'sky', 'ground'] as const;
const NUM_KEYS = ['sunAmt', 'stars', 'keyInt', 'hemi', 'env'] as const;
type ColorKey = (typeof COLOR_KEYS)[number];
type NumKey = (typeof NUM_KEYS)[number];
const LOOK_COLORS = LOOKS.map((l) => Object.fromEntries(COLOR_KEYS.map((k) => [k, new Color(l[k])])) as Record<ColorKey, Color>);

// ---------- Shaders ----------
const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uBelow;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  uniform float uSunAmt;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float h = d.y;
    vec3 col = mix(uHorizon, uTop, pow(smoothstep(0.0, 1.0, h), 0.55));
    col = mix(col, uBelow, smoothstep(-0.03, -0.3, h));
    float s = max(dot(d, normalize(uSunDir)), 0.0);
    // no sun below the horizon (it would shine through the cloud sea)
    float up = smoothstep(-0.01, 0.015, h);
    col += uSun * uSunAmt * (0.38 * pow(s, 7.0) + 0.55 * pow(s, 90.0) * up);
    col += uSun * uSunAmt * 0.22 * exp(-abs(h) * 12.0) * pow(s, 2.5);
    col = mix(col, vec3(1.0, 0.97, 0.9), uSunAmt * up * smoothstep(0.99935, 0.9997, s));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const CLOUD_VERT = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const CLOUD_FRAG = /* glsl */ `
  uniform vec2 uOffset;
  uniform vec3 uLit;
  uniform vec3 uShade;
  uniform vec3 uFog;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  uniform vec3 uCam;
  uniform float uSunAmt;
  varying vec3 vWorld;
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = m * p;
      a *= 0.5;
    }
    return v;
  }
  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = m * p;
      a *= 0.5;
    }
    return v;
  }
  void main() {
    vec2 p = vWorld.xz * 0.0045 + uOffset;
    float n = fbm(p);
    float dens = smoothstep(0.36, 0.74, n);
    vec2 toSun = normalize(uSunDir.xz + vec2(1e-4));
    float n2 = fbm3(p + toSun * 0.05);
    float lit = clamp(0.55 + (fbm3(p) - n2) * 4.5, 0.0, 1.0);
    vec3 col = mix(uShade, uLit, clamp(lit * 0.7 + dens * 0.4, 0.0, 1.0));
    col += uSun * uSunAmt * 0.1 * lit * dens;
    float dist = length(vWorld.xz - uCam.xz);
    float fog = smoothstep(220.0, 3000.0, dist);
    col = mix(col, uFog, fog);
    float a = mix(0.5 + 0.5 * dens, 1.0, fog);
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const TRAIL_VERT = /* glsl */ `
  varying float vAlong;
  void main() {
    vAlong = uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const TRAIL_FRAG = /* glsl */ `
  uniform float uAmt;
  uniform vec3 uColor;
  varying float vAlong;
  void main() {
    float a = smoothstep(0.0, 0.1, 1.0 - vAlong) * smoothstep(0.25, 1.0, vAlong) * uAmt;
    gl_FragColor = vec4(uColor, a * 0.5);
    #include <colorspace_fragment>
  }`;

// ---------- Textures drawn on a canvas ----------
function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  draw(g, size);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function puffTexture() {
  return canvasTexture(256, (g, s) => {
    const blobs = [
      [0.5, 0.56, 0.3],
      [0.32, 0.6, 0.22],
      [0.68, 0.6, 0.22],
      [0.42, 0.45, 0.2],
      [0.6, 0.44, 0.18],
      [0.2, 0.66, 0.14],
      [0.8, 0.66, 0.14],
    ];
    for (const [x, y, r] of blobs) {
      const grad = g.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s);
      grad.addColorStop(0, 'rgba(255,255,255,0.55)');
      grad.addColorStop(0.6, 'rgba(255,255,255,0.28)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    }
  });
}

function glowTexture() {
  return canvasTexture(64, (g, s) => {
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.18, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.45, 'rgba(255,255,255,0.18)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  });
}

// Small seeded random numbers, so the clouds are the same on every visit
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function createFlightScene({ canvas, host, lowPower, follow = 5 }: Options): FlightScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: lowPower ? 'low-power' : 'high-performance' });
  } catch {
    return null;
  }
  renderer.toneMapping = NeutralToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;
  // a modest resolution looks the same on this soft scene and is much lighter to draw
  const maxDpr = lowPower ? 1 : 1.25;
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

  const scene = new Scene();
  const fog = new Fog(0x2b1d66, 320, 2600);
  scene.fog = fog;
  const camera = new PerspectiveCamera(35, 1, 0.5, 20000);

  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  // Sky dome, kept centred on the camera
  const skyU = {
    uTop: { value: new Color() },
    uHorizon: { value: new Color() },
    uBelow: { value: new Color() },
    uSun: { value: new Color() },
    uSunDir: { value: new Vector3(1, 0, 0) },
    uSunAmt: { value: 0 },
  };
  const sky = new Mesh(
    new SphereGeometry(5000, 48, 24),
    new ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: skyU, side: BackSide, depthWrite: false, depthTest: false }),
  );
  sky.renderOrder = -2;
  sky.frustumCulled = false;
  scene.add(sky);

  // Stars, upper half of the sky only
  const rand = rng(7);
  const starPos: number[] = [];
  for (let i = 0; i < 700; i++) {
    const y = 0.04 + rand() * 0.96;
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    starPos.push(Math.cos(a) * r * 4000, y * 4000, Math.sin(a) * r * 4000);
  }
  const starGeo = new BufferGeometry();
  starGeo.setAttribute('position', new Float32BufferAttribute(starPos, 3));
  const starMat = new PointsMaterial({ color: 0xffffff, size: lowPower ? 1.6 : 1.9, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false });
  const stars = new Points(starGeo, starMat);
  stars.renderOrder = -1;
  stars.frustumCulled = false;
  scene.add(stars);

  // Cloud sea: a big flat sheet that follows the camera; the cloud pattern stays in world space
  const cloudU = {
    uOffset: { value: new Vector2() },
    uLit: { value: new Color() },
    uShade: { value: new Color() },
    uFog: { value: new Color() },
    uSun: { value: new Color() },
    uSunDir: { value: new Vector3(1, 0, 0) },
    uCam: { value: new Vector3() },
    uSunAmt: { value: 0 },
  };
  const sea = new Mesh(
    new PlaneGeometry(16000, 16000),
    new ShaderMaterial({ vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG, uniforms: cloudU, transparent: true, depthWrite: false }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = CLOUD_Y;
  sea.renderOrder = 1;
  scene.add(sea);

  // Cloud puffs above the sea for depth
  const puff = puffTexture();
  const puffs: { s: Sprite; drift: boolean }[] = [];
  const addPuff = (x: number, y: number, z: number, w: number, drift: boolean, opacity: number) => {
    const m = new SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity });
    const s = new Sprite(m);
    s.position.set(x, y, z);
    s.scale.set(w, w * 0.46, 1);
    s.renderOrder = 2;
    scene.add(s);
    puffs.push({ s, drift });
  };
  for (let i = 0; i < (lowPower ? 12 : 18); i++) {
    addPuff(-500 + rand() * 1300, CLOUD_Y + rand() * 16, -760 + rand() * 900, 90 + rand() * 150, true, 0.85);
  }

  // Lights
  const hemi = new HemisphereLight(0xffffff, 0x444444, 1);
  scene.add(hemi);
  // Key light from the camera's side, so the titles on the fuselage are always lit;
  // a warm rim light comes from the sun.
  const key = new DirectionalLight(0xffffff, 1);
  key.position.set(0.45, 0.75, 0.55).multiplyScalar(100);
  const rim = new DirectionalLight(0xffffff, 0);
  scene.add(key, key.target, rim, rim.target);

  // The plane: a group we fly (nose +x), holding the model turned to match
  const plane = new Group();
  scene.add(plane);
  const trailU = { uAmt: { value: 0 }, uColor: { value: new Color(0xffffff) } };
  const trails: Mesh[] = [];
  const navLights: { s: Sprite; kind: 'red' | 'green' | 'strobe' | 'beacon' }[] = [];
  const glow = glowTexture();

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const ready = new Promise<void>((resolve, reject) => {
    loader.load(
      planeUrl,
      (gltf) => {
        const model = gltf.scene;
        model.rotation.y = -Math.PI / 2; // the file's nose points -z
        plane.add(model);
        const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        model.traverse((o: Object3D) => {
          const mesh = o as Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            if (m instanceof MeshStandardMaterial) {
              const map = m.map as Texture | null;
              if (map) map.anisotropy = aniso;
            }
          }
        });
        plane.updateMatrixWorld(true);
        // Wingtips: the vertices farthest out along the span (+z right, -z left), in the plane's own space
        const v = new Vector3();
        let right = new Vector3(0, 0, -Infinity);
        let left = new Vector3(0, 0, Infinity);
        let topY = -Infinity;
        model.traverse((o: Object3D) => {
          const mesh = o as Mesh;
          if (!mesh.isMesh) return;
          const pos = mesh.geometry.getAttribute('position');
          for (let i = 0; i < pos.count; i += 3) {
            plane.worldToLocal(v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld));
            if (v.z > right.z) right = v.clone();
            if (v.z < left.z) left = v.clone();
            if (Math.abs(v.x) < 3 && Math.abs(v.z) < 2 && v.y > topY) topY = v.y;
          }
        });
        const light = (kind: 'red' | 'green' | 'strobe' | 'beacon', at: Vector3, size: number, color: number) => {
          const s = new Sprite(new SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
          s.position.copy(at);
          s.scale.setScalar(size);
          s.renderOrder = 3;
          plane.add(s);
          navLights.push({ s, kind });
        };
        light('green', right, 1.6, 0x3dff86);
        light('red', left, 1.6, 0xff3b3b);
        light('strobe', right.clone().add(new Vector3(-0.6, 0, 0)), 2.4, 0xffffff);
        light('strobe', left.clone().add(new Vector3(-0.6, 0, 0)), 2.4, 0xffffff);
        if (Number.isFinite(topY)) light('beacon', new Vector3(0, topY + 0.25, 0), 1.4, 0xff4a3a);

        // Contrails behind the engines (about a third of the way out along each wing)
        const trailMat = new ShaderMaterial({
          vertexShader: TRAIL_VERT,
          fragmentShader: TRAIL_FRAG,
          uniforms: trailU,
          transparent: true,
          depthWrite: false,
        });
        const span = right.z - left.z;
        for (const side of [-1, 1]) {
          // narrow at the engine (+x end), spreading out behind; uv.y runs from the far end (0) to the engine (1)
          const geo = new CylinderGeometry(0.3, 1.3, 120, 10, 1, true);
          geo.rotateZ(-Math.PI / 2);
          const trail = new Mesh(geo, trailMat);
          trail.position.set(-18 - 60, -1.6, side * span * 0.165);
          trail.renderOrder = 3;
          trail.frustumCulled = false;
          plane.add(trail);
          trails.push(trail);
        }
        draw(performance.now());
        resolve();
      },
      undefined,
      (err) => reject(err),
    );
  });

  // ---------- State ----------
  let target01 = 0; // scroll progress asked for
  let progress = 0; // eased toward it
  let started = false;
  let px = 0; // pointer, asked for and eased
  let py = 0;
  let mx = 0;
  let my = 0;
  let running = false;
  let raf = 0;
  let last = 0;
  let time = 0;
  let lastActive = 0;
  let skip = false;
  let slowFrames = 0;
  let frames = 0;
  const cloudOffset = { x: 0, y: 0 };
  let width = 0;
  let height = 0;
  let distScale = 1;

  const tmpA: number[] = [0, 0, 0];
  const tmpB: number[] = [0, 0, 0];
  const tmpC: number[] = [0, 0, 0];
  const tmpD: number[] = [0, 0, 0];
  const camPos = new Vector3();
  const target = new Vector3();
  const sunDir = new Vector3();
  const keyDir = new Vector3();
  const moonDir = new Vector3(-0.3, 1, 0.5).normalize();

  const look = {} as Record<ColorKey, Color> & Record<NumKey, number>;
  for (const k of COLOR_KEYS) look[k] = new Color();

  function applyLook(p: number) {
    let i = 0;
    while (i < LOOKS.length - 2 && p > LOOKS[i + 1].at) i++;
    const a = LOOKS[i];
    const b = LOOKS[i + 1];
    const t = smooth(a.at, b.at, p);
    for (const k of COLOR_KEYS) look[k].lerpColors(LOOK_COLORS[i][k], LOOK_COLORS[i + 1][k], t);
    for (const k of NUM_KEYS) look[k] = a[k] + (b[k] - a[k]) * t;
  }

  function resize(force = false) {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h || (!force && w === width && h === height)) return;
    width = w;
    height = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    // Framed like the still picture (16:9, covering the hero): on screens wider than 16:9 the scene
    // is sized by width, otherwise by height, so the picture and the 3D match when they swap.
    camera.fov = aspect > WIDE ? (2 * Math.atan(Math.tan(H_FOV / 2) / aspect)) / DEG : aspect < 1.2 ? 42 : 35;
    distScale = aspect < 1.2 ? 1.35 : 1;
    // The hero text sits on the left, so the plane is framed in the right half
    camera.setViewOffset(w, h, -w * 0.28, h * 0.02, w, h);
    camera.updateProjectionMatrix();
  }

  function draw(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time += dt;
    resize();

    // glide toward the scroll position and the pointer
    if (!started) {
      progress = target01;
      started = true;
    } else {
      progress += (target01 - progress) * Math.min(1, dt * follow);
      mx += (px - mx) * Math.min(1, dt * 3);
      my += (py - my) * Math.min(1, dt * 3);
    }
    const s = progress;
    // blue dusk through the hero and the first booking steps, morning during the climb
    const p = 0.5 + 0.2 * smooth(0, CLIMB, s) + 0.3 * smooth(CLIMB - 0.02, 1, s);
    applyLook(p);

    // Sun: just under the horizon at dusk, rising ahead as the plane climbs
    const el = (-1 + 4 * smooth(0, CLIMB, s) + 9 * smooth(CLIMB - 0.02, 1, s)) * DEG;
    sunDir.set(Math.cos(el) * 0.85, Math.sin(el), Math.cos(el) * -0.52).normalize();
    keyDir.copy(moonDir).lerp(sunDir, 0.7);
    keyDir.y = Math.max(keyDir.y, 0.12);
    keyDir.normalize();

    // Plane, with a gentle cruise sway
    track(PLANE_POS, s, tmpA);
    track(PLANE_ROT, s, tmpB);
    plane.position.set(tmpA[0], tmpA[1] + Math.sin(time * 0.9) * 0.35, tmpA[2]);
    plane.rotation.set(
      (tmpB[1] + Math.sin(time * 0.6) * 1.4) * DEG,
      (tmpB[2] + Math.sin(time * 0.33) * 1.2) * DEG,
      (tmpB[0] + Math.sin(time * 0.75) * 0.6) * DEG,
      'YZX',
    );

    // Camera follows the plane, steps back on narrow screens, leans a little with the mouse
    track(CAM, s, tmpC);
    track(AIM, s, tmpD);
    target.set(tmpA[0] + tmpD[0], tmpA[1] + tmpD[1], tmpA[2] + tmpD[2]);
    camPos.set(tmpC[0], tmpC[1], tmpC[2]);
    camPos.sub(target).multiplyScalar(distScale).add(target);
    camPos.x += mx * 4;
    camPos.y += -my * 2.2 + Math.sin(time * 0.5) * 0.4;
    camera.position.copy(camPos);
    camera.lookAt(target);

    // Sky, stars, fog
    skyU.uTop.value.copy(look.top);
    skyU.uHorizon.value.copy(look.horizon);
    skyU.uBelow.value.copy(look.below);
    skyU.uSun.value.copy(look.sun);
    skyU.uSunDir.value.copy(sunDir);
    skyU.uSunAmt.value = look.sunAmt;
    sky.position.copy(camera.position);
    stars.position.copy(camera.position);
    starMat.opacity = look.stars * (0.75 + 0.25 * Math.sin(time * 1.7));
    stars.visible = look.stars > 0.01;
    fog.color.copy(look.horizon);

    // Clouds drift past, faster once the plane is climbing away
    const speed = 16 + 40 * smooth(CLIMB, 0.95, s);
    cloudOffset.x -= dt * speed * 0.0045;
    cloudU.uOffset.value.x = cloudOffset.x - s * 1.6;
    cloudU.uOffset.value.y = cloudOffset.y;
    cloudU.uLit.value.copy(look.lit);
    cloudU.uShade.value.copy(look.shade);
    cloudU.uFog.value.copy(look.horizon);
    cloudU.uSun.value.copy(look.sun);
    cloudU.uSunDir.value.copy(sunDir);
    cloudU.uSunAmt.value = look.sunAmt;
    cloudU.uCam.value.copy(camera.position);
    sea.position.x = camera.position.x;
    sea.position.z = camera.position.z;
    for (const { s: sprite } of puffs) {
      (sprite.material as SpriteMaterial).color.copy(look.shade).lerp(look.lit, 0.72);
      sprite.position.x -= dt * speed;
      if (sprite.position.x < camera.position.x - 620) sprite.position.x += 1400;
    }

    hemi.color.copy(look.sky);
    hemi.groundColor.copy(look.ground);
    hemi.intensity = look.hemi;
    key.color.copy(look.key);
    key.intensity = Math.max(1.1, look.keyInt * 0.75); // the plane stays well lit even at dusk
    rim.color.copy(look.sun);
    rim.intensity = look.sunAmt * 2.4;
    rim.position.copy(keyDir).multiplyScalar(100);
    scene.environmentIntensity = look.env;

    // Navigation lights: steady red and green, double-flash strobes, a slow red beacon
    const strobeT = time % 1.3;
    const strobe = strobeT < 0.05 || (strobeT > 0.16 && strobeT < 0.21);
    const beacon = time % 1.05 < 0.14;
    const dim = 1 - 0.55 * smooth(0.82, 1, s);
    for (const { s: sprite, kind } of navLights) {
      const m = sprite.material as SpriteMaterial;
      m.opacity = kind === 'strobe' ? (strobe ? 1 : 0) : kind === 'beacon' ? (beacon ? 0.95 : 0.08) : 0.9 * dim + 0.1;
    }
    trailU.uAmt.value = smooth(0.8, 0.95, s);
    for (const t of trails) t.visible = trailU.uAmt.value > 0.01;

    renderer.render(scene, camera);
  }

  const loop = (now: number) => {
    raf = running ? requestAnimationFrame(loop) : 0;
    const moving = Math.abs(target01 - progress) > 0.0005 || Math.abs(px - mx) > 0.002 || Math.abs(py - my) > 0.002;
    if (moving) lastActive = now;
    if (now - lastActive > 600) {
      // Nothing is being scrolled or pointed at: the idle motion is slow, so half the frame rate is plenty
      skip = !skip;
      if (skip) return;
    } else if (last) {
      // Struggling to keep up while moving? Draw fewer pixels.
      frames++;
      if (now - last > 26) slowFrames++;
      if (frames >= 45) {
        if (slowFrames > 20 && dpr > 0.75) {
          dpr = Math.max(0.75, dpr - 0.15);
          resize(true);
        }
        frames = 0;
        slowFrames = 0;
      }
    }
    draw(now);
  };

  return {
    ready,
    setProgress(v: number) {
      target01 = clamp01(v);
      // off screen: just remember it (the next frame starts from there)
      if (!running) progress = target01;
    },
    setPointer(x: number, y: number) {
      px = Math.max(-1, Math.min(1, x));
      py = Math.max(-1, Math.min(1, y));
    },
    setRunning(on: boolean) {
      if (on === running) return;
      running = on;
      last = 0;
      if (on && !raf) raf = requestAnimationFrame(loop);
    },
  };
}
