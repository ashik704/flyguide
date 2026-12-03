// Landmark outlines for the destinations pages, drawn here (no outside artwork, so free to use).
// Used by the moving world skyline on /destinations/ (src/components/WorldSkyline.astro) and in
// each destination's banner (PageHero). Paths are built at build time; nothing runs in the browser.
//
// Every landmark stands on y = 0, centred on x = 0, and rises into negative y. Solid parts are
// drawn clockwise and cut-outs (arches, windows) anticlockwise, so one path with the normal
// "nonzero" fill shows the holes.

export type LandmarkKey =
  | 'petronas'
  | 'burjKhalifa'
  | 'watArun'
  | 'pyramids'
  | 'maldives'
  | 'eiffel'
  | 'colosseum'
  | 'tajMahal'
  | 'hawaMahal'
  | 'goa'
  | 'teaHills'
  | 'wayanad'
  | 'houseboat';

export interface Landmark {
  /** Plain name, for the page's own reference (the drawings are decorative) */
  label: string;
  /** Width and height of the drawing (x from -w/2 to w/2, y from -h to 0) */
  w: number;
  h: number;
  d: string;
}

type Pt = [number, number];

const f = (n: number) => (Math.round(n * 10) / 10).toString();

/** Clockwise (solid) or anticlockwise (hole) polygon; the order of the points is fixed up as needed */
function poly(pts: Pt[], hole = false) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    area += x1 * y2 - x2 * y1;
  }
  const cw = area > 0; // screen coordinates (y down): clockwise has positive area
  const list = cw === !hole ? pts : [...pts].reverse();
  return `M${list.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
}

const rect = (x: number, top: number, w: number, h: number, hole = false) =>
  poly(
    [
      [x, top],
      [x + w, top],
      [x + w, top + h],
      [x, top + h],
    ],
    hole,
  );

/** Trapezoid standing on y = base */
const taper = (cx: number, base: number, wb: number, wt: number, h: number) =>
  poly([
    [cx - wb / 2, base],
    [cx - wt / 2, base - h],
    [cx + wt / 2, base - h],
    [cx + wb / 2, base],
  ]);

/** Points along a cubic Bézier */
function bez(a: Pt, b: Pt, c: Pt, d: Pt, n = 10): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
    ]);
  }
  return out;
}

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y] as Pt).reverse();
const shift = (pts: Pt[], dx: number, dy = 0, s = 1): Pt[] => pts.map(([x, y]) => [x * s + dx, y * s + dy] as Pt);

/** Onion dome standing on y = base */
function onion(cx: number, base: number, w: number, h: number) {
  const a = w / 2;
  const left: Pt[] = [
    [-a * 0.78, 0],
    ...bez([-a * 0.78, 0], [-a * 1.12, -h * 0.3], [-a * 1.05, -h * 0.62], [-a * 0.42, -h * 0.82], 8).slice(1),
    ...bez([-a * 0.42, -h * 0.82], [-a * 0.18, -h * 0.9], [-a * 0.06, -h * 0.95], [0, -h], 4).slice(1, -1),
  ];
  return poly([...shift(left, cx, base), [cx, base - h], ...shift(mirror(left), cx, base)]);
}

/** Round dome standing on y = base */
function dome(cx: number, base: number, w: number, h: number) {
  const pts: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = Math.PI - (i / 12) * Math.PI;
    pts.push([cx + Math.cos(t) * (w / 2), base - Math.sin(t) * h]);
  }
  return poly(pts);
}

/** Round-topped arch cut-out, standing on y = base */
function archHole(cx: number, base: number, w: number, h: number) {
  const r = w / 2;
  const pts: Pt[] = [[cx - r, base]];
  for (let i = 0; i <= 8; i++) {
    const t = Math.PI - (i / 8) * Math.PI;
    pts.push([cx + Math.cos(t) * r, base - (h - r) - Math.sin(t) * r]);
  }
  pts.push([cx + r, base]);
  return poly(pts, true);
}

/** Pointed (Mughal) arch cut-out, standing on y = base */
function pointedHole(cx: number, base: number, w: number, h: number) {
  const r = w / 2;
  const left: Pt[] = [[-r, 0], [-r, -h * 0.58], ...bez([-r, -h * 0.58], [-r, -h * 0.8], [-r * 0.4, -h * 0.9], [0, -h], 5).slice(1, -1)];
  return poly(shift([...left, [0, -h], ...mirror(left)], cx, base), true);
}

/** A palm tree: leaning trunk and drooping fronds, standing on y = base */
function palm(x: number, base: number, h: number, lean = 1) {
  const parts: string[] = [];
  const top: Pt = [x + lean * h * 0.22, base - h];
  const trunk = bez([x, base], [x + lean * h * 0.02, base - h * 0.4], [x + lean * h * 0.12, base - h * 0.75], top, 10);
  const wb = h * 0.05;
  const wt = h * 0.028;
  const leftSide = trunk.map(([px, py], i) => [px - (wb + (wt - wb) * (i / 10)) / 2, py] as Pt);
  const rightSide = trunk.map(([px, py], i) => [px + (wb + (wt - wb) * (i / 10)) / 2, py] as Pt).reverse();
  parts.push(poly([...leftSide, ...rightSide]));
  // fronds: thin curved blades out from the crown, drooping at the tips
  const angles = [-170, -140, -105, -70, -35, -8, 25];
  for (const deg of angles) {
    const a = (deg * Math.PI) / 180;
    const len = h * (0.42 + 0.08 * Math.cos(a * 2));
    const tip: Pt = [top[0] + Math.cos(a) * len, top[1] + Math.sin(a) * len * 0.55 + len * 0.42];
    const mid: Pt = [top[0] + Math.cos(a) * len * 0.55, top[1] + Math.sin(a) * len * 0.55 - len * 0.08];
    const spine = bez(top, mid, mid, tip, 8);
    const half = h * 0.035;
    const upper = spine.map(([px, py], i) => [px, py - half * Math.sin((i / 8) * Math.PI)] as Pt);
    const lower = spine.map(([px, py], i) => [px, py + half * Math.sin((i / 8) * Math.PI) * 0.6] as Pt).reverse();
    parts.push(poly([...upper, ...lower]));
  }
  return parts.join('');
}

// ---------- The landmarks ----------

function tajMahal(): Landmark {
  const p: string[] = [];
  p.push(rect(-140, -12, 280, 12)); // plinth
  p.push(rect(-66, -84, 132, 72)); // main hall
  p.push(pointedHole(0, -12, 34, 60)); // great arch
  for (const x of [-44, 44]) p.push(pointedHole(x, -16, 14, 26), pointedHole(x, -50, 14, 26));
  p.push(rect(-30, -100, 60, 16)); // drum
  p.push(onion(0, -100, 86, 78)); // main dome
  p.push(rect(-1.5, -196, 3, 20)); // finial
  for (const x of [-50, 50]) p.push(rect(x - 9, -96, 18, 12), dome(x, -96, 20, 14), rect(x - 0.8, -118, 1.6, 9));
  for (const x of [-122, 122]) {
    p.push(taper(x, -12, 12, 9, 132));
    p.push(rect(x - 8, -54, 16, 4), rect(x - 7.5, -94, 15, 4), rect(x - 7, -134, 14, 4));
    p.push(dome(x, -138, 14, 12), rect(x - 0.7, -158, 1.4, 9));
  }
  return { label: 'Taj Mahal', w: 280, h: 196, d: p.join('') };
}

function petronas(): Landmark {
  const p: string[] = [];
  for (const cx of [-44, 44]) {
    const tiers: [number, number, number][] = [
      [46, 0, 220],
      [40, 220, 256],
      [34, 256, 286],
      [27, 286, 309],
      [19, 309, 327],
      [11, 327, 341],
    ];
    for (const [w, a, b] of tiers) p.push(rect(cx - w / 2, -b, w, b - a));
    p.push(taper(cx, -341, 6, 1.2, 52));
    p.push(rect(cx - 3.5, -354, 7, 3));
    // window bands
    for (let y = -30; y > -210; y -= 18) p.push(rect(cx - 17, y - 2, 34, 2, true));
  }
  p.push(rect(-21, -178, 42, 7)); // skybridge
  p.push(poly([[-21, -118], [-18, -118], [-2, -171], [-5, -171]]), poly([[21, -118], [18, -118], [2, -171], [5, -171]]));
  return { label: 'Petronas Towers', w: 140, h: 393, d: p.join('') };
}

function burjKhalifa(): Landmark {
  const p: string[] = [];
  const tiers: [number, number, number, number][] = [
    [54, 0, 110, 0],
    [46, 110, 190, -3],
    [38, 190, 262, 3],
    [30, 262, 322, -2],
    [22, 322, 372, 2],
    [15, 372, 412, 0],
    [9, 412, 444, 0],
  ];
  for (const [w, a, b, off] of tiers) p.push(rect(off - w / 2, -b, w, b - a));
  p.push(taper(0, -444, 5, 0.8, 76));
  return { label: 'Burj Khalifa', w: 60, h: 520, d: p.join('') };
}

function prang(cx: number, base: number, s: number) {
  const left: Pt[] = [
    [-38, 0],
    [-37, -20],
    [-35, -24],
    [-34, -46],
    [-31, -52],
    [-29, -78],
    [-25, -86],
    [-22, -110],
    [-18, -120],
    [-14, -142],
    [-11, -150],
    [-8, -168],
    [-5, -178],
    [-3, -190],
  ];
  return poly([...shift(left, cx, base, s), [cx, base - 214 * s], ...shift(mirror(left), cx, base, s)]);
}

function watArun(): Landmark {
  const p: string[] = [];
  p.push(rect(-112, -10, 224, 10), rect(-92, -22, 184, 12), rect(-72, -34, 144, 12));
  p.push(prang(0, -34, 1));
  for (const x of [-84, 84]) p.push(prang(x, -22, 0.42));
  for (const x of [-54, 54]) p.push(archHole(x, -10, 10, 9));
  return { label: 'Wat Arun', w: 224, h: 248, d: p.join('') };
}

function pyramids(): Landmark {
  const p: string[] = [];
  // drawn from x = -250 to 366, then centred
  const c = (pts: Pt[]) => poly(shift(pts, -58));
  p.push(c([[-60, 0], [50, -140], [160, 0]]));
  p.push(c([[120, 0], [210, -100], [300, 0]]));
  p.push(c([[270, 0], [318, -58], [366, 0]]));
  // the Sphinx, facing right
  p.push(
    c([
      [-250, 0],
      [-250, -12],
      [-244, -20],
      [-226, -24],
      [-196, -25],
      [-168, -26],
      [-160, -30],
      [-158, -42],
      [-153, -54],
      [-144, -60],
      [-136, -58],
      [-131, -50],
      [-130, -40],
      [-127, -30],
      [-122, -24],
      [-110, -20],
      [-98, -16],
      [-96, -8],
      [-100, 0],
    ]),
  );
  return { label: 'Pyramids of Giza and the Sphinx', w: 616, h: 140, d: p.join('') };
}

function maldives(): Landmark {
  const p: string[] = [];
  p.push(dome(-150, 2, 90, 14)); // sand bank
  p.push(palm(-160, -6, 96, 1));
  p.push(rect(-104, -19, 300, 3)); // walkway
  for (let x = -96; x < 196; x += 24) p.push(rect(x, -17, 2, 17));
  for (const x of [-40, 50, 140]) {
    p.push(rect(x - 20, -23, 40, 4)); // deck
    p.push(rect(x - 15, -39, 30, 16)); // villa
    p.push(rect(x - 4, -35, 8, 12, true)); // door
    p.push(poly([[x - 25, -37], [x, -58], [x + 25, -37]])); // thatched roof
  }
  return { label: 'Maldives water villas', w: 420, h: 110, d: p.join('') };
}

function eiffel(): Landmark {
  const p: string[] = [];
  const legL = bez([-88, 0], [-62, -36], [-38, -80], [-28, -112], 10);
  p.push(poly([...legL, [-34, -112], [-34, -120], [34, -120], [34, -112], ...mirror(legL)]));
  p.push(poly(bez([-60, 0], [-40, -64], [40, -64], [60, 0], 12), true)); // the great arch between the legs
  const mid = bez([-24, -120], [-19, -150], [-15, -180], [-13, -206], 8);
  p.push(poly([...mid, [-18, -206], [-18, -213], [18, -213], [18, -206], ...mirror(mid)]));
  const top = bez([-11, -213], [-8, -250], [-5, -280], [-3.5, -298], 8);
  p.push(poly([...top, [-6, -300], [0, -312], [6, -300], ...mirror(top)]));
  p.push(rect(-1, -336, 2, 26));
  return { label: 'Eiffel Tower', w: 176, h: 336, d: p.join('') };
}

function colosseum(): Landmark {
  const p: string[] = [];
  const outline: Pt[] = [
    [-130, 0],
    [-130, -66],
    [-118, -74],
    [-104, -80],
    [-70, -88],
    [20, -102],
    [130, -102],
    [130, 0],
  ];
  p.push(poly(outline));
  const top = (x: number) => (x < 20 ? -66 - ((x + 130) / 150) * 36 : -102);
  for (const [base, h] of [
    [-4, 24],
    [-34, 22],
    [-62, 20],
  ] as [number, number][]) {
    for (let x = -116; x <= 116; x += 20) {
      if (base - h - 6 > top(x)) p.push(archHole(x, base, 11, h));
    }
  }
  return { label: 'Colosseum', w: 260, h: 102, d: p.join('') };
}

function hawaMahal(): Landmark {
  const p: string[] = [];
  const tiers: [number, number, number][] = [
    [176, 0, 44],
    [154, 44, 74],
    [124, 74, 102],
    [90, 102, 126],
    [56, 126, 144],
    [26, 144, 156],
  ];
  for (const [w, a, b] of tiers) {
    p.push(rect(-w / 2, -b, w, b - a));
    // little domes along each tier's top edge, and a row of windows
    const n = Math.max(1, Math.round(w / 22));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (w / n) * (i + 0.5);
      p.push(dome(x, -b, Math.min(14, w / n - 2), 7));
      if (b - a > 20) p.push(archHole(x, -a - 6, Math.min(8, w / n - 8), Math.min(16, b - a - 12)));
    }
  }
  p.push(dome(0, -156, 18, 12));
  return { label: 'Hawa Mahal', w: 176, h: 170, d: p.join('') };
}

function goa(): Landmark {
  const p: string[] = [];
  // Fort Aguada: the fort wall and its lighthouse
  p.push(rect(-90, -20, 180, 20));
  for (let x = -86; x < 86; x += 14) p.push(rect(x, -26, 8, 6));
  p.push(taper(0, -20, 30, 22, 96));
  p.push(rect(-15, -122, 30, 6));
  p.push(rect(-10, -138, 20, 16));
  p.push(rect(-6, -134, 12, 8, true));
  p.push(dome(0, -138, 22, 10));
  p.push(palm(-128, 0, 110, -1), palm(122, 0, 92, 1));
  return { label: 'Fort Aguada, Goa', w: 320, h: 152, d: p.join('') };
}

/** Rolling hills from a list of bumps */
function hills(bumps: [number, number, number][], x0: number, x1: number, step = 8) {
  const pts: Pt[] = [[x0, 0]];
  for (let x = x0; x <= x1; x += step) {
    let y = 0;
    for (const [cx, h, w] of bumps) y = Math.min(y, -h * Math.exp(-(((x - cx) / w) ** 2)));
    pts.push([x, y]);
  }
  pts.push([x1, 0]);
  return poly(pts);
}

function tree(x: number, base: number, h: number) {
  return rect(x - h * 0.03, base - h * 0.55, h * 0.06, h * 0.55) + dome(x, base - h * 0.5, h * 0.42, h * 0.5);
}

function teaHills(): Landmark {
  const p: string[] = [];
  p.push(hills([[-70, 86, 110], [80, 66, 100], [190, 40, 70]], -230, 250));
  // rows of tea bushes, cut into the hill
  for (let row = 0; row < 5; row++) {
    const y = -14 - row * 14;
    const half = 150 - row * 26;
    p.push(rect(-70 - half / 2, y, half, 2.4, true));
  }
  p.push(tree(-150, -24, 70), tree(30, -52, 60), tree(150, -26, 56));
  return { label: 'Munnar tea hills', w: 480, h: 100, d: p.join('') };
}

function wayanad(): Landmark {
  const p: string[] = [];
  const bumps: [number, number, number][] = [
    [-120, 120, 90],
    [10, 150, 80],
    [140, 100, 90],
    [240, 60, 70],
  ];
  p.push(hills(bumps, -260, 320));
  // trees standing on the slopes
  const ground = (x: number) => Math.min(0, ...bumps.map(([cx, h, w]) => -h * Math.exp(-(((x - cx) / w) ** 2))));
  for (const [x, h] of [
    [-236, 40],
    [-208, 52],
    [-62, 44],
    [74, 50],
    [206, 46],
    [292, 40],
  ] as [number, number][]) {
    p.push(tree(x, ground(x) + 4, h));
  }
  return { label: 'Wayanad hills', w: 580, h: 196, d: p.join('') };
}

function houseboat(): Landmark {
  const p: string[] = [];
  const hullTop: Pt[] = [];
  const hullBottom: Pt[] = [];
  for (let i = 0; i <= 20; i++) {
    const x = -112 + (224 * i) / 20;
    const k = Math.abs(x) / 112;
    hullBottom.push([x, 2 - 14 * k ** 3]);
    hullTop.push([x, -8 - 14 * k ** 3]);
  }
  p.push(poly([...hullTop, ...hullBottom.reverse()]));
  // the rounded thatched canopy, with openings
  const canopy: Pt[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = Math.PI - (i / 16) * Math.PI;
    canopy.push([Math.cos(t) * 80, -9 - Math.sin(t) ** 0.8 * 36]);
  }
  p.push(poly(canopy));
  for (const x of [-52, -26, 0, 26, 52]) p.push(rect(x - 8, -32, 16, 14, true));
  p.push(palm(-170, 4, 120, 1), palm(-140, 4, 92, 1));
  return { label: 'Kerala houseboat', w: 380, h: 128, d: p.join('') };
}

export const landmarks: Record<LandmarkKey, Landmark> = {
  petronas: petronas(),
  burjKhalifa: burjKhalifa(),
  watArun: watArun(),
  pyramids: pyramids(),
  maldives: maldives(),
  eiffel: eiffel(),
  colosseum: colosseum(),
  tajMahal: tajMahal(),
  hawaMahal: hawaMahal(),
  goa: goa(),
  teaHills: teaHills(),
  wayanad: wayanad(),
  houseboat: houseboat(),
};

/** The landmark shown in each destination's banner */
export const destinationLandmark: Record<string, LandmarkKey> = {
  malaysia: 'petronas',
  thailand: 'watArun',
  egypt: 'pyramids',
  maldives: 'maldives',
  'delhi-agra-varanasi': 'tajMahal',
  'jaipur-udaipur': 'hawaMahal',
  goa: 'goa',
  munnar: 'teaHills',
  wayanad: 'wayanad',
  kumarakom: 'houseboat',
};

/** A long mountain ridge (Alps, Himalayas, Western Ghats) for behind the skyline */
export function ridge(width: number, seed = 3) {
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const peaks: [number, number, number][] = [];
  for (let x = -40; x < width + 80; x += 90 + rnd() * 120) peaks.push([x, 60 + rnd() * 150, 60 + rnd() * 70]);
  // the Himalayas, highest, in the India part of the skyline
  peaks.push([width * 0.52, 280, 120], [width * 0.58, 240, 100], [width * 0.47, 210, 90]);
  const pts: Pt[] = [[-40, 0]];
  const snow: string[] = [];
  for (let x = -40; x <= width + 40; x += 10) {
    let y = 0;
    for (const [cx, h, w] of peaks) y = Math.min(y, -h * (1 - Math.min(1, Math.abs(x - cx) / w)) ** 1.25);
    pts.push([x, y]);
  }
  pts.push([width + 40, 0]);
  for (const [cx, h, w] of peaks) {
    if (h < 170) continue;
    const cap = h * 0.22;
    const half = w * (cap / h) ** (1 / 1.25) * 1.05;
    snow.push(poly([[cx - half, -h + cap], [cx, -h], [cx + half, -h + cap], [cx + half * 0.4, -h + cap * 0.75], [cx, -h + cap * 1.05], [cx - half * 0.45, -h + cap * 0.8]]));
  }
  return { d: poly(pts), snow: snow.join('') };
}
