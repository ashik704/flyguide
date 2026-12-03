// Starts the 3D scene shared by the home page hero and "How booking works"
// (src/scripts/flight-scene.ts) and feeds it one journey progress:
//   0 → JOURNEY.hero   the hero scrolls away (the plane stays on screen behind it)
//   JOURNEY.hero → 1   the four booking steps, while that section is held on screen
// A still picture of the scene shows in the hero first. three.js and the plane load only after the
// visitor first moves the mouse, scrolls, touches or presses a key, so they never slow down the
// first load. Large screens only (wider than 960px): phones and small tablets keep the pictures, as
// do visitors with reduced motion, data saver on, or no WebGL.
import type { FlightScene } from './flight-scene';
import { coverSky } from './sky-cover';
import { onScroll, smoothScrollOn } from './smooth-scroll';

/** Must match the media queries in src/pages/index.astro and BoardingFlight.astro */
const LARGE = '(min-width: 961px)';
/** Share of the journey taken by the hero scrolling away */
const JOURNEY = { hero: 0.2 };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function initJourney(journey: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const large = window.matchMedia(LARGE);
  const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const;
  let started = false;

  const start = () => {
    if (started || !large.matches) return;
    started = true;
    events.forEach((ev) => window.removeEventListener(ev, start));
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    const go = () => boot(journey, large).catch(() => journey.classList.remove('is-3d'));
    if (idle) idle(go, { timeout: 600 });
    else setTimeout(go, 50);
  };
  const arm = () => events.forEach((ev) => window.addEventListener(ev, start, { passive: true }));
  if (document.readyState === 'complete') arm();
  else window.addEventListener('load', arm, { once: true });
  // Arriving part-way down the page (back button, a link): start straight away
  if (window.scrollY > 0 && large.matches) start();
  // A tablet turned sideways, or a browser window made wider
  large.addEventListener('change', () => {
    if (large.matches && !started) arm();
  });
}

async function boot(journey: HTMLElement, large: MediaQueryList) {
  const canvas = journey.querySelector<HTMLCanvasElement>('[data-journey-canvas]');
  const host = journey.querySelector<HTMLElement>('[data-journey-scene]');
  const hero = journey.querySelector<HTMLElement>('[data-hero]');
  const booking = journey.querySelector<HTMLElement>('[data-flight]');
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!canvas || !host || !hero || !booking || conn?.saveData || !hasWebGL()) {
    journey.classList.add('no-3d');
    return;
  }

  const lowPower = (navigator.hardwareConcurrency || 8) <= 4;
  const { createFlightScene } = await import('./flight-scene');
  // the scroll is already smoothed by Lenis, so the scene follows it closely
  const made = createFlightScene({ canvas, host, lowPower, follow: smoothScrollOn() ? 12 : 5 });
  if (!made) {
    journey.classList.add('no-3d');
    return;
  }
  const scene: FlightScene = made;

  const progress = () => {
    const heroH = Math.max(1, hero.offsetHeight);
    if (window.scrollY < heroH) return JOURNEY.hero * (window.scrollY / heroH);
    const r = booking.getBoundingClientRect();
    return JOURNEY.hero + (1 - JOURNEY.hero) * clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
  };
  scene.setProgress(progress());
  onScroll(() => scene.setProgress(progress()));

  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    scene.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  });
  hero.addEventListener('pointerleave', () => scene.setPointer(0, 0));

  let onScreen = false;
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    scene.setRunning(onScreen && large.matches);
  }).observe(journey);
  large.addEventListener('change', () => scene.setRunning(onScreen && large.matches));
  canvas.addEventListener('webglcontextlost', () => {
    journey.classList.remove('is-3d');
    journey.classList.add('no-3d');
  });

  try {
    await scene.ready;
    journey.classList.add('is-3d');
    // while the scene fills the screen, the page sky behind it need not be drawn
    coverSky(host);
  } catch {
    journey.classList.add('no-3d');
  }
}
