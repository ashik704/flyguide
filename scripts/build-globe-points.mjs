// Generates the land dots used by the 3D globe on the home page.
// Run once with `npm run globe:points`; the output is committed to src/data.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';

const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url)));
const land = feature(topo, topo.objects.land);

// Fibonacci sphere: evenly spaced points, keep the ones on land.
const SAMPLES = 26000;
const golden = Math.PI * (3 - Math.sqrt(5));
const out = [];
for (let i = 0; i < SAMPLES; i++) {
  const y = 1 - (i / (SAMPLES - 1)) * 2;
  const theta = golden * i;
  const lat = (Math.asin(y) * 180) / Math.PI;
  let lng = ((theta * 180) / Math.PI) % 360;
  if (lng > 180) lng -= 360;
  if (lat < -60) continue; // skip Antarctica: keeps the globe readable
  if (geoContains(land, [lng, lat])) out.push(Math.round(lat * 10) / 10, Math.round(lng * 10) / 10);
}
writeFileSync(new URL('../src/data/land-points.json', import.meta.url), JSON.stringify(out));
console.log(`land points: ${out.length / 2}`);
