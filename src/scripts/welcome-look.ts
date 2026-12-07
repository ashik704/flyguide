// The welcome's background, defined once: WelcomeIntro.astro turns it into CSS, and
// welcome-intro.ts paints the same layers onto the glass when it breaks, so they always match.
// Colour grading: a deep blue base, a warm sunrise light top right, a cool blue fill bottom left,
// a soft light behind the founders, and darker edges like a film frame.

type Stop = [number, string];
export type Layer =
  | { kind: 'linear'; angle: number; stops: Stop[] }
  /** circle: centre as a fraction of the screen, radius as a fraction of the longer side */
  | { kind: 'circle'; x: number; y: number; r: number; stops: Stop[] }
  /** ellipse: centre and radii as fractions of the screen width and height */
  | { kind: 'ellipse'; x: number; y: number; rx: number; ry: number; stops: Stop[] };

/** Bottom layer first */
export const BACKGROUND: Layer[] = [
  { kind: 'linear', angle: 160, stops: [[0, '#12103d'], [0.5, '#221d6a'], [1, '#33267c']] },
  { kind: 'circle', x: 0.5, y: 0.46, r: 0.45, stops: [[0, 'rgba(120,120,245,0.38)'], [1, 'rgba(120,120,245,0)']] },
  { kind: 'circle', x: 0.15, y: 0.85, r: 0.6, stops: [[0, 'rgba(60,110,255,0.28)'], [1, 'rgba(60,110,255,0)']] },
  { kind: 'circle', x: 0.82, y: 0.12, r: 0.5, stops: [[0, 'rgba(255,140,80,0.26)'], [1, 'rgba(255,140,80,0)']] },
  { kind: 'ellipse', x: 0.5, y: 0.45, rx: 0.75, ry: 0.72, stops: [[0.55, 'rgba(8,6,30,0)'], [1, 'rgba(8,6,30,0.6)']] },
];

const pct = (n: number) => `${+(n * 100).toFixed(3)}%`;
const stops = (s: Stop[]) => s.map(([p, c]) => `${c} ${pct(p)}`).join(', ');

export function cssBackground() {
  return [...BACKGROUND]
    .reverse()
    .map((l) => {
      if (l.kind === 'linear') return `linear-gradient(${l.angle}deg, ${stops(l.stops)})`;
      if (l.kind === 'circle') return `radial-gradient(circle ${+(l.r * 100).toFixed(3)}vmax at ${pct(l.x)} ${pct(l.y)}, ${stops(l.stops)})`;
      return `radial-gradient(ellipse ${pct(l.rx)} ${pct(l.ry)} at ${pct(l.x)} ${pct(l.y)}, ${stops(l.stops)})`;
    })
    .join(', ');
}

export function paintBackground(ctx: CanvasRenderingContext2D, W: number, H: number) {
  for (const l of BACKGROUND) {
    ctx.save();
    let g: CanvasGradient;
    if (l.kind === 'linear') {
      const a = (l.angle * Math.PI) / 180;
      const dx = Math.sin(a);
      const dy = -Math.cos(a);
      const half = (Math.abs(W * dx) + Math.abs(H * dy)) / 2;
      g = ctx.createLinearGradient(W / 2 - dx * half, H / 2 - dy * half, W / 2 + dx * half, H / 2 + dy * half);
    } else if (l.kind === 'circle') {
      const r = l.r * Math.max(W, H);
      g = ctx.createRadialGradient(l.x * W, l.y * H, 0, l.x * W, l.y * H, r);
    } else {
      // an ellipse is a unit circle, stretched
      ctx.translate(l.x * W, l.y * H);
      ctx.scale(l.rx * W, l.ry * H);
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    }
    for (const [p, c] of l.stops) g.addColorStop(p, c);
    ctx.fillStyle = g;
    if (l.kind === 'ellipse') ctx.fillRect(-l.x / l.rx - 1, -l.y / l.ry - 1, 1 / l.rx + 2, 1 / l.ry + 2);
    else ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

/** The round frame behind each founder (same numbers as .welcome-photo in WelcomeIntro.astro) */
export const DISC = {
  /** Warm glow behind the frame, radius as a fraction of the frame's size */
  glow: { r: 0.8, stops: [[0, 'rgba(255,150,90,0.32)'], [1, 'rgba(255,150,90,0)']] as Stop[] },
  /** Shadow on the "floor" under the frame */
  floor: { y: 1.1, w: 0.8, h: 0.14, stops: [[0, 'rgba(5,4,25,0.55)'], [1, 'rgba(5,4,25,0)']] as Stop[] },
  /** Lit from the top left */
  fill: { x: 0.35, y: 0.28, stops: [[0, '#8c90f5'], [0.45, '#4b47b8'], [1, '#231e6a']] as Stop[] },
  ring: 3,
  /** Light grading on the photos */
  photoFilter: 'contrast(1.06) saturate(1.08)',
};
