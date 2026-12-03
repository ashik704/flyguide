// 3D "trip tour" on the itineraries page (src/components/TripTour.astro, started by src/scripts/trip-tour.ts).
// A row of white architect's-style models, one per trip, stands on round plinths across a blue table,
// joined by an orange dotted route. Scrolling moves the camera from one to the next, and it circles each
// one slowly while you read about the trip.
// - Real models: Burj Khalifa and Petronas Towers (NanoRay, CC BY 4.0, Sketchfab), Eiffel Tower
//   (ingoenius, CC0) and Big Ben (Microsoft, CC BY 4.0) from Wikimedia Commons; see /credits/.
//   Built into src/assets/models/landmarks.glb (merged, simplified, compressed; README "Itineraries tour").
// - Real mountains: Gulmarg (Kashmir) and Munnar heights from the free AWS Terrain Tiles (SRTM, USGS),
//   saved as small height grids in src/assets/tour/*.bin.
// - Everything else is modelled here from simple shapes.
// Kept light: models are built once, the picture is drawn only when the camera moves, at modest resolution.
import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NeutralToneMapping,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  Scene,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  Box3,
  type Material,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import landmarksUrl from '../assets/models/landmarks.glb?url';
import kashmirUrl from '../assets/tour/kashmir.bin?url';
import munnarUrl from '../assets/tour/munnar.bin?url';

export type TourModel =
  | 'fishingNet'
  | 'munnar'
  | 'island'
  | 'lighthouse'
  | 'vidhanaSoudha'
  | 'charminar'
  | 'shikhara'
  | 'kashmir'
  | 'burj'
  | 'watArun'
  | 'petronas'
  | 'goldenBridge'
  | 'europe';

export interface TourScene {
  ready: Promise<void>;
  /** 0 = the opening view, 1 = the last trip */
  setProgress(p: number): void;
  setRunning(on: boolean): void;
  resize(): void;
}

interface Options {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  models: TourModel[];
  lowPower: boolean;
}

// ---------- Look ----------
const FOG = '#232c80';
const GROUND = '#2a3592';
const WHITE = '#f4f6ff';
const PLINTH = '#4652b6';
const WATER = '#7a93e6';
const ROUTE = '#ec6427';
const SPACING = 250;
/** how far the picture is pushed right, so the model sits clear of the text on the left */
const SHIFT = 0.19;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- A small kit for building models from simple shapes ----------
class Kit {
  parts: BufferGeometry[] = [];

  add(g: BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const m = new Matrix4().compose(
      new Vector3(x, y, z),
      // tilt first, then turn: so a leaf tilted down stays drooping whichever way it is turned
      new Quaternion().setFromEuler(new Euler(rx, ry, rz, 'YXZ')),
      new Vector3(sx, sy, sz),
    );
    g.applyMatrix4(m);
    this.parts.push(g.index ? g.toNonIndexed() : g);
    return this;
  }
  /** box standing on y */
  box(w: number, h: number, d: number, x = 0, y = 0, z = 0, ry = 0) {
    const g = new BoxGeometry(w, h, d);
    g.translate(0, h / 2, 0);
    return this.add(g, x, y, z, 0, ry);
  }
  /** cylinder standing on y */
  cyl(rTop: number, rBottom: number, h: number, x = 0, y = 0, z = 0, seg = 20) {
    const g = new CylinderGeometry(rTop, rBottom, h, seg);
    g.translate(0, h / 2, 0);
    return this.add(g, x, y, z);
  }
  /** a rod from a to b */
  rod(a: Vector3, b: Vector3, r: number, seg = 6) {
    const len = a.distanceTo(b);
    const g = new CylinderGeometry(r, r, len, seg);
    g.translate(0, len / 2, 0);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize());
    g.applyQuaternion(q);
    g.translate(a.x, a.y, a.z);
    this.parts.push(g.toNonIndexed());
    return this;
  }
  /** turned shape from [radius, height] points */
  lathe(profile: [number, number][], x = 0, y = 0, z = 0, seg = 24, s = 1) {
    const g = new LatheGeometry(
      profile.map(([r, h]) => new Vector2(r * s, h * s)),
      seg,
    );
    return this.add(g, x, y, z);
  }
  ball(r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 12) {
    return this.add(new SphereGeometry(r, seg, Math.max(6, seg >> 1)), x, y, z, 0, 0, 0, sx, sy, sz);
  }
  mesh(mat: Material) {
    const g = mergeGeometries(this.parts, false);
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    const m = new Mesh(g!, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
}

/** A finished model: its group plus its size, for framing the camera */
interface Built {
  group: Group;
  h: number;
  w: number;
  water?: boolean;
  terrain?: boolean;
}

// ---------- Hand-made models ----------
function lighthouse(white: Material): Built {
  // Fort Aguada, Goa: the lighthouse on the old fort wall, on a headland over the sea
  const k = new Kit();
  k.lathe([[0, 20], [22, 19.5], [40, 15], [54, 7], [62, 1], [62, 0]], 0, 0, 0, 9);
  k.cyl(32, 34, 9, 0, 18, 0, 8);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    k.box(4, 3, 4, Math.cos(a) * 31, 27, Math.sin(a) * 31, -a);
  }
  k.cyl(9, 10, 46, 0, 27, 0, 24);
  for (const y of [39, 51, 63]) k.cyl(11, 11, 1.4, 0, y, 0, 24);
  k.cyl(12.5, 12.5, 1.6, 0, 73, 0, 24);
  k.cyl(6, 6, 8, 0, 74.6, 0, 12);
  k.lathe([[6.8, 0], [6.4, 2], [4.5, 4.5], [1.2, 6.5], [0, 7]], 0, 82.6, 0, 16);
  k.rod(new Vector3(0, 88, 0), new Vector3(0, 93, 0), 0.5);
  const g = new Group();
  g.add(k.mesh(white));
  return { group: g, h: 93, w: 120, water: true };
}

function fishingNet(white: Material): Built {
  // Kochi's Chinese fishing net: a cantilever on the shore with the net raised over the water
  const k = new Kit();
  k.box(56, 6, 34, -34, 0, 0);
  k.box(10, 3, 30, -2, 3, 0);
  const pivot = new Vector3(-6, 16, 0);
  k.rod(new Vector3(-12, 6, -12), pivot, 1.3).rod(new Vector3(-12, 6, 12), pivot, 1.3);
  const seaEnd = new Vector3(62, 46, 0);
  const shoreEnd = new Vector3(-40, 4, 0);
  k.rod(shoreEnd, seaEnd, 2.4, 8);
  k.rod(shoreEnd.clone().add(new Vector3(0, 0, 3)), seaEnd, 1.2, 6);
  k.rod(shoreEnd.clone().add(new Vector3(0, 0, -3)), seaEnd, 1.2, 6);
  // the four bowed spars holding the net
  const corners = [
    new Vector3(48, 18, -26),
    new Vector3(48, 18, 26),
    new Vector3(92, 22, -26),
    new Vector3(92, 22, 26),
  ];
  for (const c of corners) {
    const mid = seaEnd.clone().lerp(c, 0.5).add(new Vector3(0, 5, 0));
    k.rod(seaEnd, mid, 1.1).rod(mid, c, 1.1);
  }
  // counterweight stones on ropes near the shore end
  for (let i = 0; i < 5; i++) {
    const x = -34 + i * 4;
    const y = shoreEnd.y + ((x - shoreEnd.x) / (seaEnd.x - shoreEnd.x)) * (seaEnd.y - shoreEnd.y);
    k.rod(new Vector3(x, y, 0), new Vector3(x, 8 - i * 0.3, 0), 0.25, 4);
    k.ball(2.2, x, 7.6 - i * 0.3, 0, 1, 0.8, 1, 8);
  }
  // the net: a shallow sagging sheet between the spar tips
  const net = new Group();
  const ng = new PlaneGeometry(44, 52, 10, 10);
  ng.rotateX(-Math.PI / 2);
  const p = ng.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const sag = (1 - (x / 22) ** 2) * (1 - (z / 26) ** 2) * 9;
    p.setY(i, 20 + (x / 44) * 4 - sag);
    p.setX(i, x + 70);
  }
  ng.computeVertexNormals();
  const netMat = new MeshLambertMaterial({ color: WHITE, transparent: true, opacity: 0.35, side: DoubleSide });
  const netMesh = new Mesh(ng, netMat);
  // the mesh of the net
  const lines = new Mesh(ng, new MeshBasicMaterial({ color: WHITE, wireframe: true, transparent: true, opacity: 0.8 }));
  net.add(netMesh, lines);
  const g = new Group();
  g.add(k.mesh(white), net);
  g.position.x = -14;
  return { group: g, h: 50, w: 150, water: true };
}

function island(white: Material): Built {
  // Lakshadweep: a low coral island with coconut palms in its lagoon
  const k = new Kit();
  k.lathe([[0, 5.5], [20, 5], [34, 3.4], [44, 1], [48, 0]], 0, 0, 0, 14);
  const palm = (x: number, z: number, lean: number, dir: number, h: number) => {
    const top = new Vector3(x + Math.cos(dir) * lean, 4 + h, z + Math.sin(dir) * lean);
    const curve = new CatmullRomCurve3([
      new Vector3(x, 4, z),
      new Vector3(x + Math.cos(dir) * lean * 0.25, 4 + h * 0.45, z + Math.sin(dir) * lean * 0.25),
      top,
    ]);
    k.add(new TubeGeometry(curve, 8, 0.9, 5));
    // fronds: wide, thin and drooping, each made of two bent halves
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + dir;
      const inner = new BoxGeometry(3.4, 0.3, 7.5).translate(0, 0, 3.75);
      k.add(inner, top.x, top.y, top.z, 0.35, a, 0);
      const reach = new Vector3(0, -Math.sin(0.35) * 7.5, Math.cos(0.35) * 7.5).applyAxisAngle(new Vector3(0, 1, 0), a);
      const outer = new BoxGeometry(2.6, 0.3, 7).translate(0, 0, 3.5);
      k.add(outer, top.x + reach.x, top.y + reach.y, top.z + reach.z, 1.0, a, 0);
    }
    k.ball(1.6, top.x, top.y - 0.6, top.z, 1, 1, 1, 8);
  };
  palm(-14, -6, 7, 0.4, 24);
  palm(-4, 8, 9, 1.8, 27);
  palm(8, -12, 6, -0.6, 21);
  palm(16, 6, 8, 0.9, 25);
  palm(-24, 10, 5, 2.6, 19);
  palm(2, -2, 4, 3.3, 29);
  // a small boat at the edge of the lagoon
  k.box(16, 2.4, 5, 52, 0.4, 16, 0.5);
  k.box(5, 2.4, 4, 54, 2.8, 15, 0.5);
  const g = new Group();
  g.add(k.mesh(white));
  return { group: g, h: 34, w: 110, water: true };
}

function vidhanaSoudha(white: Material): Built {
  // Bangalore: the Vidhana Soudha, with its colonnade and central dome
  const k = new Kit();
  k.box(126, 4, 66, 0, 0, 0);
  k.box(118, 3, 60, 0, 4, 0);
  k.box(112, 22, 50, 0, 7, 0);
  // front portico with its columns and pediment
  k.box(44, 3, 16, 0, 7, 31);
  for (let i = 0; i < 12; i++) k.cyl(1.3, 1.5, 20, -19.8 + i * 3.6, 10, 37, 10);
  k.box(46, 3, 16, 0, 30, 31);
  const ped = new Shape();
  ped.moveTo(-23, 0);
  ped.lineTo(23, 0);
  ped.lineTo(0, 9);
  ped.closePath();
  const pg = new ExtrudeGeometry(ped, { depth: 3, bevelEnabled: false });
  k.add(pg, 0, 33, 36.5);
  // upper storey, drum and dome
  k.box(56, 11, 38, 0, 29, -2);
  k.cyl(12, 12, 8, 0, 40, -2, 28);
  k.lathe([[13, 0], [13, 2], [12, 6], [9.5, 10], [5.5, 13.5], [2, 15], [0, 15.4]], 0, 48, -2, 28);
  k.cyl(1, 1.4, 6, 0, 63, -2, 8);
  for (const [x, z] of [[-48, 18], [48, 18], [-48, -18], [48, -18]]) {
    k.box(10, 4, 10, x, 29, z);
    k.lathe([[5, 0], [4.8, 2.5], [3.2, 5], [0, 6.5]], x, 33, z, 16);
  }
  const g = new Group();
  g.add(k.mesh(white));
  return { group: g, h: 69, w: 130 };
}

function charminar(white: Material): Built {
  // Hyderabad: the Charminar, four arches and four minarets
  const k = new Kit();
  const face = new Shape();
  face.moveTo(-21, 0);
  face.lineTo(-9, 0);
  face.lineTo(-9, 13);
  face.quadraticCurveTo(-9, 19.5, 0, 23);
  face.quadraticCurveTo(9, 19.5, 9, 13);
  face.lineTo(9, 0);
  face.lineTo(21, 0);
  face.lineTo(21, 27);
  face.lineTo(-21, 27);
  face.closePath();
  for (let i = 0; i < 4; i++) {
    const g = new ExtrudeGeometry(face, { depth: 5, bevelEnabled: false });
    g.translate(0, 0, 16);
    k.add(g, 0, 4, 0, 0, (i * Math.PI) / 2);
  }
  k.box(46, 4, 46, 0, 0, 0);
  k.box(46, 2, 46, 0, 31, 0);
  k.box(38, 9, 38, 0, 33, 0);
  k.box(42, 1.5, 42, 0, 42, 0);
  k.box(34, 4, 34, 0, 43.5, 0);
  k.lathe([[7, 0], [6.6, 3], [4.6, 6], [0, 8]], 0, 47.5, 0, 16);
  for (const [x, z] of [[-21, -21], [21, -21], [-21, 21], [21, 21]]) {
    k.cyl(5, 5.6, 31, x, 4, z, 12);
    k.cyl(6.6, 6.6, 1.4, x, 35, z, 12);
    k.cyl(4.4, 4.8, 13, x, 36.4, z, 12);
    k.cyl(6, 6, 1.3, x, 49.4, z, 12);
    k.cyl(3.8, 4.2, 9, x, 50.7, z, 12);
    k.cyl(5.2, 5.2, 1.2, x, 59.7, z, 12);
    k.lathe([[3.6, 0], [4.6, 2], [4, 4.5], [2, 6.8], [0.6, 8], [0, 9.5]], x, 60.9, z, 14);
  }
  const g = new Group();
  g.add(k.mesh(white));
  return { group: g, h: 71, w: 62 };
}

function shikhara(white: Material, water: Material): Built {
  // Varanasi: a temple with a curved spire above ghat steps that run down to the Ganga
  const k = new Kit();
  for (let i = 0; i < 6; i++) k.box(110, 2.2, 7, 0, i * 2.2, 26 - i * 6 - 3);
  k.box(110, 13.2, 22, 0, 0, -24);
  k.box(40, 6, 36, 0, 13.2, -22);
  // hall in front, with a stepped roof
  k.box(22, 12, 18, 0, 19.2, -1);
  k.add(new CylinderGeometry(0.5, 16, 10, 4).translate(0, 5, 0), 0, 31.2, -1, 0, Math.PI / 4);
  // sanctum and its curved spire, crowned by the ribbed amalaka and the kalasha
  k.box(26, 14, 26, 0, 19.2, -24);
  k.lathe(
    [[16, 0], [15.6, 8], [14.5, 16], [12.6, 24], [10, 31], [7, 37], [4.4, 41]],
    0, 33.2, -24, 12,
  );
  k.cyl(6.4, 6.4, 3, 0, 74.2, -24, 24);
  k.lathe([[2.4, 0], [3.4, 1.6], [2.6, 3.4], [0.8, 4], [0.8, 6], [0, 7]], 0, 77.2, -24, 12);
  // small shrines on the ghat
  for (const x of [-40, 40]) {
    k.box(10, 8, 10, x, 13.2, -22);
    k.add(new CylinderGeometry(0.4, 7.5, 10, 4).translate(0, 5, 0), x, 21.2, -22, 0, Math.PI / 4);
  }
  const g = new Group();
  g.add(k.mesh(white));
  const river = new Mesh(new BoxGeometry(124, 1, 30).translate(0, 0.5, 0), water);
  river.position.set(0, 0, 44);
  river.receiveShadow = true;
  g.add(river);
  return { group: g, h: 84, w: 120 };
}

function watArun(white: Material): Built {
  // Bangkok: Wat Arun, a tall central prang on stepped terraces with four smaller prangs
  const k = new Kit();
  k.box(74, 7, 74, 0, 0, 0);
  k.box(58, 7, 58, 0, 7, 0);
  k.box(42, 7, 42, 0, 14, 0);
  const prang: [number, number][] = [
    [15, 0], [14, 6], [12.2, 7], [12.8, 10], [11.2, 16], [9.6, 17], [10.2, 20.5],
    [8.6, 26], [7.2, 27], [7.6, 30], [6, 35.5], [4.8, 36.5], [4.8, 39], [3.4, 44.5], [1.8, 50], [0.7, 56], [0, 62],
  ];
  k.lathe(prang, 0, 21, 0, 16);
  for (const [x, z] of [[-29, -29], [29, -29], [-29, 29], [29, 29]]) k.lathe(prang, x, 7, z, 12, 0.42);
  for (const [x, z] of [[0, -33], [0, 33], [-33, 0], [33, 0]]) {
    k.box(7, 7, 7, x, 7, z);
    k.add(new CylinderGeometry(0.3, 5.5, 8, 4).translate(0, 4, 0), x, 14, z, 0, Math.PI / 4);
  }
  const g = new Group();
  g.add(k.mesh(white));
  return { group: g, h: 83, w: 80 };
}

function goldenBridge(white: Material): Built {
  // Ba Na Hills, Vietnam: the Golden Bridge, a curving walkway held up by two giant stone hands
  const k = new Kit();
  k.lathe([[0, 22], [16, 21], [34, 15], [50, 7], [60, 0]], 0, 0, 0, 9);
  const R = 44;
  const deckY = 44;
  const arc = (r: number, y: number) =>
    new CatmullRomCurve3(
      Array.from({ length: 12 }, (_, i) => {
        const a = -1.9 + (i / 11) * 3.5;
        return new Vector3(Math.cos(a) * r, y + Math.sin(i / 1.8) * 0.6, Math.sin(a) * r);
      }),
    );
  const deck = new Shape();
  deck.moveTo(-4.5, -0.7);
  deck.lineTo(4.5, -0.7);
  deck.lineTo(4.5, 0.7);
  deck.lineTo(-4.5, 0.7);
  deck.closePath();
  k.add(new ExtrudeGeometry(deck, { steps: 90, bevelEnabled: false, extrudePath: arc(R, deckY) }));
  k.add(new TubeGeometry(arc(R - 4.3, deckY + 3.4), 90, 0.35, 4));
  k.add(new TubeGeometry(arc(R + 4.3, deckY + 3.4), 90, 0.35, 4));
  // two hands rising from the hillside, palms up, fingers curling over the walkway
  const hand = (a: number) => {
    const h = new Kit();
    h.add(new CapsuleGeometry(6, 26, 4, 10), 0, 30, 0, 0, 0, 0.12);
    h.ball(9, 1.5, 44, 0, 0.9, 0.5, 1.15, 12);
    for (let f = 0; f < 4; f++) {
      const z = -7.2 + f * 4.8;
      const len = f === 0 || f === 3 ? 9 : 11;
      const base = new Vector3(5, 45, z);
      const mid = new Vector3(10, 45 + len * 0.75, z * 1.05);
      const tip = new Vector3(8, 45 + len * 1.4, z * 1.08);
      h.add(new CapsuleGeometry(1.9, base.distanceTo(mid), 3, 8).translate(0, base.distanceTo(mid) / 2, 0)
        .applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), mid.clone().sub(base).normalize()))
        .translate(base.x, base.y, base.z));
      h.add(new CapsuleGeometry(1.7, mid.distanceTo(tip), 3, 8).translate(0, mid.distanceTo(tip) / 2, 0)
        .applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), tip.clone().sub(mid).normalize()))
        .translate(mid.x, mid.y, mid.z));
    }
    h.add(new CapsuleGeometry(2.1, 9, 3, 8), -2, 47, -11, 0.9, 0, -0.3);
    const m = h.mesh(white);
    m.rotation.y = -a;
    m.position.set(Math.cos(a) * (R + 6), -4, Math.sin(a) * (R + 6));
    return m;
  };
  const g = new Group();
  g.add(k.mesh(white), hand(0.25), hand(0.95));
  // turn it so the hands face the camera, with the walkway curving away behind them
  g.rotation.y = -1.7;
  return { group: g, h: 66, w: 120 };
}

// ---------- Real mountains from height data ----------
function terrain(bytes: Uint8Array, relief: number, white: MeshLambertMaterial): Built {
  const N = Math.round(Math.sqrt(bytes.length));
  const W = 150;
  const base = 6;
  const pos: number[] = [];
  const idx: number[] = [];
  const at = (i: number, j: number) => base + (bytes[j * N + i] / 255) * relief;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) pos.push((i / (N - 1) - 0.5) * W, at(i, j), (j / (N - 1) - 0.5) * W);
  for (let j = 0; j < N - 1; j++)
    for (let i = 0; i < N - 1; i++) {
      const a = j * N + i;
      idx.push(a, a + N, a + 1, a + 1, a + N, a + N + 1);
    }
  // the four sides of the block, down to the plinth
  const side = (pts: [number, number][]) => {
    for (let s = 0; s < pts.length - 1; s++) {
      const [i0, j0] = pts[s];
      const [i1, j1] = pts[s + 1];
      const x0 = (i0 / (N - 1) - 0.5) * W, z0 = (j0 / (N - 1) - 0.5) * W;
      const x1 = (i1 / (N - 1) - 0.5) * W, z1 = (j1 / (N - 1) - 0.5) * W;
      const b = pos.length / 3;
      pos.push(x0, 0, z0, x1, 0, z1, x1, at(i1, j1), z1, x0, at(i0, j0), z0);
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  };
  const edge = (f: (t: number) => [number, number]) => side(Array.from({ length: N }, (_, t) => f(t)));
  edge((t) => [t, N - 1]);
  edge((t) => [N - 1, N - 1 - t]);
  edge((t) => [N - 1 - t, 0]);
  edge((t) => [0, t]);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // a topographic model: faint contour lines every few metres of height
  const mat = white.clone();
  mat.flatShading = false;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uLine = { value: relief / 14 };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vH;\nuniform float uLine;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float hl = vH / uLine;
        float line = 1.0 - min(abs(fract(hl - 0.5) - 0.5) / max(fwidth(hl), 1e-4), 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.47, 0.78), line * 0.45 * step(${(base + 0.6).toFixed(1)}, vH));`,
      );
  };
  const m = new Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  const grp = new Group();
  grp.add(m);
  return { group: grp, h: base + relief, w: W * 1.2, terrain: true };
}

// ---------- The scene ----------
export function createTourScene({ canvas, host, models, lowPower }: Options): TourScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const maxDpr = lowPower ? 1 : 1.25;

  const scene = new Scene();
  // background and fog are one colour, so the table fades into the distance with no horizon line
  // (the darker top comes from a CSS shade over the canvas)
  scene.background = new Color(FOG);
  scene.fog = new Fog(FOG, 480, 1500);

  const camera = new PerspectiveCamera(32, 1, 2, 4000);

  scene.add(new HemisphereLight('#e4e9ff', '#2a2f80', 1.25));
  const sun = new DirectionalLight('#ffffff', 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048);
  const sc = sun.shadow.camera;
  // wide enough for two neighbouring stops (see apply)
  sc.left = -270;
  sc.right = 270;
  sc.top = 270;
  sc.bottom = -270;
  sc.near = 10;
  sc.far = 900;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.6;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  const fill = new DirectionalLight('#b9c6ff', 0.45);
  fill.position.set(300, 120, -200);
  scene.add(fill);

  // the table needs no lighting (cheap to draw over most of the screen); shadows fall on the plinths
  const ground = new Mesh(new PlaneGeometry(9000, 9000), new MeshBasicMaterial({ color: GROUND }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // matte (Lambert) finishes: they look the same as physical ones for white models and cost far less
  const white = new MeshLambertMaterial({ color: WHITE, flatShading: true, side: DoubleSide });
  const plinthMat = new MeshLambertMaterial({ color: PLINTH });
  const waterMat = new MeshLambertMaterial({ color: WATER });

  // stops along a gently winding line
  const N = models.length;
  const stopPos = models.map((_, i) => new Vector3(i * SPACING, 0, Math.sin(i * 0.9) * 120));
  const sizes: { h: number; w: number; terrain?: boolean }[] = models.map(() => ({ h: 80, w: 100 }));

  // orange dotted route between the plinths
  const route = new CatmullRomCurve3(stopPos.map((p) => p.clone().setY(0.4)));
  const dots = Math.floor(route.getLength() / 9);
  const dotMesh = new InstancedMesh(new CylinderGeometry(1.7, 1.7, 0.6, 10), new MeshBasicMaterial({ color: ROUTE }), dots);
  const tmp = new Object3D();
  let shown = 0;
  for (let i = 0; i < dots; i++) {
    const p = route.getPointAt(i / dots);
    // leave the plinths clear
    if (stopPos.some((s) => Math.hypot(s.x - p.x, s.z - p.z) < 92)) continue;
    tmp.position.copy(p);
    tmp.updateMatrix();
    dotMesh.setMatrixAt(shown++, tmp.matrix);
  }
  dotMesh.count = shown;
  scene.add(dotMesh);

  // ---------- Camera path ----------
  // For each stop: the point looked at, and how far / from which side the camera sees it.
  const look = (i: number) => {
    if (i === 0) {
      const c = stopPos[Math.min(2, N - 1)].clone().add(stopPos[0]).multiplyScalar(0.5);
      return { target: c.setY(30), az: -0.95, el: 0.5, d: 720 };
    }
    const s = sizes[i - 1];
    const p = stopPos[i - 1];
    const terrainStop = !!s.terrain;
    // far enough back that the whole model (plus its plinth) fits with room around it
    const d = terrainStop ? s.w * 1.75 + 120 : Math.max(s.h * 2.3, s.w * 1.65) + 50;
    return {
      target: p.clone().setY(terrainStop ? s.h * 0.3 : s.h * 0.47),
      az: -0.6 + (i % 2 ? 0.22 : -0.12),
      el: terrainStop ? 0.6 : s.h > 75 ? 0.17 : 0.3,
      d,
    };
  };

  const camAt = (raw: number) => {
    raw = Math.min(N, Math.max(0, raw));
    const k = Math.min(N - 1, Math.floor(raw));
    const u = raw - k;
    const e = smooth(0.32, 0.82, u);
    const a = look(k);
    const b = look(Math.min(N, k + 1));
    const target = a.target.clone().lerp(b.target, e);
    // keep circling a little while you read, travelling between stops with a gentle lift
    const near = Math.round(raw);
    const orbit = (raw - near) * 0.55;
    const az = lerp(a.az, b.az, e) + orbit;
    const el = lerp(a.el, b.el, e) + Math.sin(Math.PI * e) * 0.14;
    const d = lerp(a.d, b.d, e) + Math.sin(Math.PI * e) * 60;
    const pos = new Vector3(
      target.x + Math.sin(az) * Math.cos(el) * d,
      target.y + Math.sin(el) * d,
      target.z + Math.cos(az) * Math.cos(el) * d,
    );
    return { pos, target };
  };

  let cur = 0;
  let goal = 0;
  let running = false;
  let raf = 0;
  let last = 0;
  let built = false;
  let shadowSeg = -1;
  let dpr = 0;
  let slow = 0;

  const apply = (p: number) => {
    const raw = Math.min(N, Math.max(0, p * N));
    const { pos, target } = camAt(raw);
    camera.position.copy(pos);
    camera.lookAt(target);
    // The sun lights the two stops either side of the camera, and its shadows are drawn once for that
    // pair (not every frame): the models never move, so they stay right until the next pair.
    const seg = Math.min(N - 1, Math.floor(raw));
    if (seg !== shadowSeg) {
      shadowSeg = seg;
      const c = look(seg).target.clone().lerp(look(seg + 1).target, 0.5);
      sun.position.set(c.x - 160, 260, c.z + 190);
      sun.target.position.set(c.x, 0, c.z);
      sun.target.updateMatrixWorld();
      renderer.shadowMap.needsUpdate = true;
    }
  };

  const setDpr = (v: number) => {
    dpr = v;
    renderer.setPixelRatio(dpr);
    renderer.setSize(host.clientWidth, host.clientHeight, false);
  };

  const frame = (now: number) => {
    raf = 0;
    if (!running || !built) return;
    // (a frame's timestamp can be a little earlier than the moment it was asked for)
    const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000 || 0.016));
    last = now;
    // a slow computer: draw at a lower resolution
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 24 && dpr > 0.75) {
      slow = 0;
      setDpr(Math.max(0.75, dpr - 0.25));
    }
    cur += (goal - cur) * (1 - Math.exp(-dt * 7));
    if (Math.abs(goal - cur) < 1e-5) cur = goal;
    apply(cur);
    renderer.render(scene, camera);
    if (cur !== goal) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf && running && built) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    // keep any lower resolution chosen for a slow computer
    const cap = Math.min(window.devicePixelRatio || 1, maxDpr);
    dpr = dpr ? Math.min(dpr, cap) : cap;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h > 1.9 ? 28 : 32;
    camera.setViewOffset(w, h, -w * SHIFT, 0, w, h);
    camera.updateProjectionMatrix();
    if (built) {
      shadowSeg = -1;
      apply(cur);
      renderer.render(scene, camera);
    }
  };

  const ready = (async () => {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const [gltf, kashmir, munnar] = await Promise.all([
      loader.loadAsync(landmarksUrl),
      fetch(kashmirUrl).then((r) => r.arrayBuffer()),
      fetch(munnarUrl).then((r) => r.arrayBuffer()),
    ]);
    /** a model from the landmarks file, scaled to a display height */
    const real = (name: string, height: number) => {
      const src = gltf.scene.getObjectByName(name);
      if (!src) throw new Error('missing ' + name);
      const obj = src.clone();
      obj.traverse((o) => {
        if ((o as Mesh).isMesh) {
          (o as Mesh).material = white;
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      // (the node keeps its own position/scale: it undoes the file's compression)
      const wrap = new Group();
      wrap.add(obj);
      const box = new Box3().setFromObject(wrap);
      const s = height / (box.max.y - box.min.y);
      wrap.scale.setScalar(s);
      box.setFromObject(wrap);
      wrap.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
      const outer = new Group();
      outer.add(wrap);
      return { group: outer, w: Math.max(box.max.x - box.min.x, box.max.z - box.min.z) };
    };

    const make = (m: TourModel): Built => {
      switch (m) {
        case 'lighthouse': return lighthouse(white);
        case 'fishingNet': return fishingNet(white);
        case 'island': return island(white);
        case 'vidhanaSoudha': return vidhanaSoudha(white);
        case 'charminar': return charminar(white);
        case 'shikhara': return shikhara(white, waterMat);
        case 'watArun': return watArun(white);
        case 'goldenBridge': return goldenBridge(white);
        case 'kashmir': return terrain(new Uint8Array(kashmir), 46, white);
        case 'munnar': return terrain(new Uint8Array(munnar), 32, white);
        case 'burj': {
          const r = real('burj', 132);
          return { group: r.group, h: 132, w: 60 };
        }
        case 'petronas': {
          const r = real('petronas', 108);
          return { group: r.group, h: 108, w: 60 };
        }
        case 'europe': {
          const eiffel = real('eiffel', 104);
          const ben = real('bigben', 62);
          eiffel.group.position.set(22, 0, -6);
          ben.group.position.set(-44, 0, 14);
          const g = new Group();
          g.add(eiffel.group, ben.group);
          return { group: g, h: 104, w: 120 };
        }
      }
    };

    models.forEach((m, i) => {
      const b = make(m);
      sizes[i] = { h: b.h, w: b.w, terrain: b.terrain };
      const stop = new Group();
      stop.position.copy(stopPos[i]);
      const r = b.terrain ? 112 : 82;
      const plinth = new Mesh(new CylinderGeometry(r, r + 3, 5, 64).translate(0, 2.5, 0), plinthMat);
      plinth.receiveShadow = true;
      plinth.castShadow = true;
      stop.add(plinth);
      if (b.water) {
        const w = new Mesh(new CircleGeometry(r - 3, 64).rotateX(-Math.PI / 2), waterMat);
        w.position.y = 5.05;
        w.receiveShadow = true;
        stop.add(w);
      }
      b.group.position.y = 5;
      if (b.terrain) b.group.rotation.y = 0.3;
      stop.add(b.group);
      scene.add(stop);
    });
    built = true;
    // start where the visitor already is, without a swoop from the opening view
    cur = goal;
    resize();
  })();

  return {
    ready,
    setProgress(p) {
      goal = Math.min(1, Math.max(0, p));
      kick();
    },
    setRunning(on) {
      running = on;
      if (on) kick();
    },
    resize,
  };
}
