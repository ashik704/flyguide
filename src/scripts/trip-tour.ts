// The itineraries page tour (src/components/TripTour.astro): while the section is held on screen,
// scrolling moves through the trips one by one. The text on the left always follows the scroll; the 3D
// models (src/scripts/tour-scene.ts) load only after the visitor first scrolls, moves the mouse, touches
// or presses a key, so they never slow the first load. Until they are ready a still picture shows.
// Large screens only (wider than 960px), as in the CSS; phones, reduced motion, data saver and
// browsers without WebGL keep the still picture.
import type { TourModel, TourScene } from './tour-scene';
import { coverSky } from './sky-cover';
import { onScroll } from './smooth-scroll';

/** Must match the media query in TripTour.astro */
const LARGE = '(min-width: 961px)';
const EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function initTripTour(section: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const large = window.matchMedia(LARGE);
  const items = Array.from(section.querySelectorAll<HTMLElement>('[data-tour-item]'));
  const bar = section.querySelector<HTMLElement>('.tour-bar');
  const stops = items.length - 1;
  let active = -1;
  let scene: TourScene | null = null;

  const progress = () => {
    const r = section.getBoundingClientRect();
    return clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
  };

  const update = () => {
    if (!large.matches) return;
    const p = progress();
    // only the bar's own style changes each frame (a variable on the section would restyle all of it)
    if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
    const finished = p > 0.985;
    if (finished !== section.classList.contains('is-finished')) section.classList.toggle('is-finished', finished);
    const k = Math.round(p * stops);
    if (k !== active) {
      active = k;
      items.forEach((el) => el.classList.toggle('is-on', Number(el.dataset.tourItem) === k));
    }
    scene?.setProgress(p);
  };
  update();
  onScroll(update);
  window.addEventListener('resize', () => {
    update();
    scene?.resize();
  });

  let started = false;
  const start = () => {
    if (started || !large.matches) return;
    started = true;
    EVENTS.forEach((ev) => window.removeEventListener(ev, start));
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    const go = () => boot().catch(() => section.classList.add('no-3d'));
    if (idle) idle(go, { timeout: 600 });
    else setTimeout(go, 50);
  };
  const arm = () => EVENTS.forEach((ev) => window.addEventListener(ev, start, { passive: true }));
  if (document.readyState === 'complete') arm();
  else window.addEventListener('load', arm, { once: true });
  if (window.scrollY > 0 && large.matches) start();
  large.addEventListener('change', () => {
    if (large.matches && !started) arm();
    update();
  });

  async function boot() {
    const canvas = section.querySelector<HTMLCanvasElement>('[data-tour-canvas]');
    const host = section.querySelector<HTMLElement>('[data-tour-stage]');
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!canvas || !host || conn?.saveData || !hasWebGL()) {
      section.classList.add('no-3d');
      return;
    }
    const models = items
      .slice(1)
      .map((el) => el.dataset.tourModel as TourModel)
      .filter(Boolean);
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4;
    const { createTourScene } = await import('./tour-scene');
    const made = createTourScene({ canvas, host, models, lowPower });
    let onScreen = false;
    new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      made.setRunning(onScreen && large.matches);
    }).observe(section);
    large.addEventListener('change', () => made.setRunning(onScreen && large.matches));
    canvas.addEventListener('webglcontextlost', () => {
      section.classList.remove('is-3d');
      section.classList.add('no-3d');
    });
    await made.ready;
    scene = made;
    made.setProgress(progress());
    section.classList.add('is-3d');
    // while the stage fills the screen, the page sky behind it need not be drawn
    coverSky(host);
  }
}
