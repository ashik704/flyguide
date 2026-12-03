// Map geometry for the itinerary pages, computed at build time (no map tiles, no runtime cost).
//   - landDots(): a dotted land mask for any map window, from Natural Earth 1:10m land
//     (the same dotted look as the globe on the home page)
//   - projection fitted to a set of places, curved route legs, and a scale bar
import landTopo from 'world-atlas/land-10m.json';
import { feature } from 'topojson-client';

export interface LatLon {
  lat: number;
  lon: number;
}

export interface Projection {
  x(lon: number): number;
  y(lat: number): number;
  lon(x: number): number;
  lat(y: number): number;
  /** pixels per degree of latitude */
  scale: number;
}

// ---------- Land mask ----------

// Coastline edges grouped by whole degree of latitude, so each row of dots only tests
// the edges that can cross it.
let bands: Map<number, number[]> | null = null;

function landBands() {
  if (bands) return bands;
  bands = new Map();
  const topo = landTopo as any;
  const geo = feature(topo, topo.objects.land) as any;
  const geometries = geo.type === 'FeatureCollection' ? geo.features.map((f: any) => f.geometry) : [geo.geometry ?? geo];
  for (const g of geometries) {
    const polygons: number[][][][] = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const polygon of polygons) {
      for (const ring of polygon) {
        for (let i = 0; i < ring.length - 1; i++) {
          const [x1, y1] = ring[i];
          const [x2, y2] = ring[i + 1];
          if (y1 === y2 || Math.abs(x2 - x1) > 180) continue;
          const lo = Math.floor(Math.min(y1, y2));
          const hi = Math.floor(Math.max(y1, y2));
          for (let b = lo; b <= hi; b++) {
            let list = bands.get(b);
            if (!list) bands.set(b, (list = []));
            list.push(x1, y1, x2, y2);
          }
        }
      }
    }
  }
  return bands;
}

/** Longitudes where the coastline crosses this latitude, sorted (even-odd rule: land between pairs). */
function crossings(lat: number) {
  const list = landBands().get(Math.floor(lat));
  const xs: number[] = [];
  if (!list) return xs;
  for (let i = 0; i < list.length; i += 4) {
    const y1 = list[i + 1];
    const y2 = list[i + 3];
    if (y1 > lat !== y2 > lat) xs.push(list[i] + ((lat - y1) * (list[i + 2] - list[i])) / (y2 - y1));
  }
  return xs.sort((a, b) => a - b);
}

function isLand(lon: number, xs: number[]) {
  // count crossings east of the point
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] <= lon) lo = mid + 1;
    else hi = mid;
  }
  return (xs.length - lo) % 2 === 1;
}

/**
 * Path data for a hex grid of land dots. Each row's run of land becomes one subpath;
 * draw it with stroke-dasharray="0 {step}" and round caps to get one dot per grid point.
 */
export function landDots(p: Projection, width: number, height: number, step: number) {
  const rowStep = step * 0.866;
  const out: string[] = [];
  let row = 0;
  for (let y = rowStep / 2; y < height; y += rowStep, row++) {
    const xs = crossings(p.lat(y));
    const offset = row % 2 ? step : step / 2;
    let runStart = -1;
    let runCount = 0;
    const flush = () => {
      if (runCount > 0) out.push(`M${runStart.toFixed(1)} ${y.toFixed(1)}h${((runCount - 1) * step + 0.01).toFixed(2)}`);
      runCount = 0;
    };
    for (let x = offset; x < width; x += step) {
      if (isLand(p.lon(x), xs)) {
        if (runCount === 0) runStart = x;
        runCount++;
      } else flush();
    }
    flush();
  }
  return out.join('');
}

// ---------- Projection ----------

/**
 * Equirectangular projection (scaled by cos(latitude), accurate enough for a region),
 * fitted so all points sit inside the padding. minSpan (degrees) stops city maps zooming in too far.
 */
export function fitProjection(
  points: LatLon[],
  width: number,
  height: number,
  padX: number,
  padY: number,
  minSpan = 0.12,
): Projection {
  const lats = points.map((p) => p.lat);
  const lons = points.map((p) => p.lon);
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const midLon = (Math.min(...lons) + Math.max(...lons)) / 2;
  const k = Math.cos((midLat * Math.PI) / 180);
  const spanX = Math.max((Math.max(...lons) - Math.min(...lons)) * k, minSpan);
  const spanY = Math.max(Math.max(...lats) - Math.min(...lats), minSpan);
  const s = Math.min((width - 2 * padX) / spanX, (height - 2 * padY) / spanY);
  return {
    x: (lon) => width / 2 + (lon - midLon) * k * s,
    y: (lat) => height / 2 - (lat - midLat) * s,
    lon: (x) => midLon + (x - width / 2) / (k * s),
    lat: (y) => midLat - (y - height / 2) / s,
    scale: s,
  };
}

// ---------- Route legs ----------

export interface Curve {
  d: string;
  length: number;
}

/** A gentle quadratic curve from a to b; bend is the bulge as a share of the distance. */
export function curve(ax: number, ay: number, bx: number, by: number, bend = 0.18, upward = false): Curve {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (upward && ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const cx = (ax + bx) / 2 + nx * len * bend;
  const cy = (ay + by) / 2 + ny * len * bend;
  // arc length, sampled
  let length = 0;
  let px = ax;
  let py = ay;
  for (let i = 1; i <= 16; i++) {
    const t = i / 16;
    const qx = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx;
    const qy = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by;
    length += Math.hypot(qx - px, qy - py);
    px = qx;
    py = qy;
  }
  const f = (n: number) => n.toFixed(1);
  return { d: `M${f(ax)} ${f(ay)}Q${f(cx)} ${f(cy)} ${f(bx)} ${f(by)}`, length };
}

// ---------- Scale bar ----------

const NICE_KM = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];

export function scaleBar(p: Projection, maxPx: number) {
  const kmPerPx = 111.32 / p.scale;
  const fits = NICE_KM.filter((km) => km / kmPerPx <= maxPx);
  const km = fits.length ? fits[fits.length - 1] : NICE_KM[0];
  return { km, px: km / kmPerPx };
}
