// Motion for the "From the sea to the snow" panorama (src/components/SeaToSnow.astro).
// - Scroll drives the pan, the depth shift, the sunset and the plane. Each value glides
//   toward its target (eased every frame), so the scene moves smoothly instead of
//   jumping with each scroll step.
// - The mouse shifts the layers by depth.
// - The first time the scene comes into view, the heading and the place markers animate in.
// Runs only while the section is on screen; all movement is transforms (GPU).

import { onScroll, smoothScrollOn } from './smooth-scroll';

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
// share of the remaining distance covered each frame; less easing is needed when the scroll
// itself is already smoothed (Lenis)
const ease = () => (smoothScrollOn() ? 0.28 : 0.12);
const DONE = 0.0004; // close enough to stop the loop

export function initSeaToSnow(root: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const view = root.querySelector<HTMLElement>('[data-scape-view]');
  const world = root.querySelector<HTMLElement>('[data-world]');
  const plane = root.querySelector<HTMLElement>('[data-plane]');
  const sun = root.querySelector<SVGGElement>('[data-sun]');
  const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
    el,
    depth: Number(el.dataset.depth) || 0,
  }));
  if (!stage || !view || !world) return;

  root.classList.add('is-armed');

  let live = false;
  let queued = false;
  let started = false;
  let pan = 0;
  let viewW = 0;
  let viewH = 0;
  let pinned = false;
  let fly = { x0: 0.5, x1: 0.97, y0: 0.36, y1: 0.08 };
  // scroll progress and depth shift: target and eased
  let pT = 0;
  let vT = 0;
  let p = 0;
  let v = 0;
  // pointer, -1..1: target and eased
  let tx = 0;
  let ty = 0;
  let mx = 0;
  let my = 0;

  const measure = () => {
    pinned = getComputedStyle(stage).position === 'sticky';
    viewW = view.clientWidth;
    viewH = view.clientHeight;
    pan = Math.max(0, world.offsetWidth - viewW);
    const css = getComputedStyle(root);
    const num = (name: string, fallback: number) => {
      const n = parseFloat(css.getPropertyValue(name));
      return Number.isFinite(n) ? n : fallback;
    };
    fly = { x0: num('--fly-x0', 0.5), x1: num('--fly-x1', 0.97), y0: num('--fly-y0', 0.36), y1: num('--fly-y1', 0.08) };
    if (!pinned) {
      // Start the flight just right of the heading and text, so the trail never crosses them
      const viewLeft = view.getBoundingClientRect().left;
      const copyRight = Math.max(
        0,
        ...Array.from(root.querySelectorAll<HTMLElement>('.scape-copy h2, .scape-copy p')).map(
          (el) => el.getBoundingClientRect().right - viewLeft,
        ),
      );
      fly.x0 = clamp(Math.max(fly.x0, copyRight / viewW + 0.03), 0, fly.x1 - 0.2);
    }
  };

  const readScroll = () => {
    const r = root.getBoundingClientRect();
    const vh = window.innerHeight;
    // Pinned (narrow screens): 0..1 while the scene is held on screen.
    // Otherwise: 0 when the section's top reaches the bottom of the screen, 1 when its bottom leaves the top.
    pT = pinned
      ? clamp(-r.top / Math.max(1, r.height - stage.offsetHeight), 0, 1)
      : clamp((vh - r.top) / (vh + r.height), 0, 1);
    // -1..1: where the section's middle is relative to the screen's middle (depth shift)
    vT = pinned ? (pT - 0.5) * 0.6 : clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
  };

  const render = () => {
    world.style.transform = `translate3d(${(-pan * p).toFixed(2)}px,0,0)`;
    for (const { el, depth } of layers) {
      el.style.transform = `translate3d(${(mx * 18 * depth).toFixed(2)}px,${(v * 46 * depth + my * 10 * depth).toFixed(2)}px,0)`;
    }
    // the sun sets as you scroll
    sun?.setAttribute('transform', `translate(0 ${(p * 70).toFixed(2)})`);
    if (plane) {
      const x0 = fly.x0 * viewW;
      const y0 = fly.y0 * viewH;
      const dx = (fly.x1 - fly.x0) * viewW;
      const dy = (fly.y1 - fly.y0) * viewH;
      const angle = Math.atan2(dy, dx);
      const wobble = Math.sin(p * 10) * 5;
      const x = x0 + dx * p;
      const y = y0 + dy * p + wobble;
      plane.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${((angle * 180) / Math.PI + Math.cos(p * 10) * 3).toFixed(2)}deg)`;
      plane.style.setProperty('--trail', `${Math.min(Math.hypot(dx, dy) * p, 0.45 * viewW).toFixed(0)}px`);
    }
  };

  const frame = () => {
    queued = false;
    readScroll();
    if (!started) {
      // first frame: jump straight to the right place
      p = pT;
      v = vT;
      started = true;
    } else {
      const k = ease();
      p += (pT - p) * k;
      v += (vT - v) * k;
    }
    mx += (tx - mx) * 0.08;
    my += (ty - my) * 0.08;
    render();
    const moving =
      Math.abs(pT - p) > DONE || Math.abs(vT - v) > DONE || Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002;
    if (live && moving) request();
  };

  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(frame);
    }
  };

  new IntersectionObserver(
    ([e]) => {
      live = e.isIntersecting;
      root.classList.toggle('is-live', live);
      if (live) {
        measure();
        request();
      }
    },
    { rootMargin: '10% 0px' },
  ).observe(root);

  // Arrival animation, once: when a quarter of the scene is on screen
  const arrival = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      root.classList.add('is-seen');
      arrival.disconnect();
    },
    { threshold: 0.25 },
  );
  arrival.observe(stage);

  onScroll(() => live && request());
  window.addEventListener('resize', () => {
    measure();
    request();
  });
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = root.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    request();
  });
  root.addEventListener('pointerleave', () => {
    tx = 0;
    ty = 0;
    request();
  });
}
