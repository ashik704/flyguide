// The small planes on the dotted routes of the sky behind every page (Base.astro, "Living sky" in
// global.css). They fly along their routes as the page scrolls: scrolling down moves them forward,
// scrolling up moves them back. Each plane is an HTML element moved with transform only, so the
// sky is never redrawn; positions come from the SVG route and are worked out only while scrolling.
// With reduced motion the planes sit still on their routes. They move in the same frame as the
// smooth scroll (onScroll in src/scripts/smooth-scroll.ts).
import { onScroll } from './smooth-scroll';

interface Jet {
  el: HTMLElement;
  path: SVGPathElement;
  len: number;
  /** screens of scrolling for one crossing */
  screens: number;
  /** where along the route it starts, 0..1 */
  offset: number;
}

const SCREENS = [1.5, 2.1, 1.75];
const OFFSETS = [0.12, 0.55, 0.32];
const FADE = 0.06; // fade in and out at the ends, so the jump back to the start is never seen

export function initSkyPlanes() {
  const svg = document.querySelector<SVGSVGElement>('.sky-routes');
  if (!svg) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const jets: Jet[] = [];
  document.querySelectorAll<HTMLElement>('[data-sky-route]').forEach((el, i) => {
    const path = svg.querySelector<SVGPathElement>(`#${el.dataset.skyRoute}`);
    if (!path) return;
    jets.push({ el, path, len: path.getTotalLength(), screens: SCREENS[i % 3], offset: OFFSETS[i % 3] });
  });
  if (!jets.length) return;

  let queued = false;
  const update = () => {
    queued = false;
    // hidden behind a full-screen section: nothing to draw (src/scripts/sky-cover.ts)
    if (document.documentElement.classList.contains('sky-off')) return;
    const m = svg.getScreenCTM();
    if (!m) return;
    const vh = window.innerHeight || 1;
    for (const j of jets) {
      const t = still ? j.offset : (((window.scrollY / (vh * j.screens) + j.offset) % 1) + 1) % 1;
      const l = t * j.len;
      const a = j.path.getPointAtLength(l);
      const b = j.path.getPointAtLength(Math.min(j.len, l + 2));
      const ax = m.a * a.x + m.c * a.y + m.e;
      const ay = m.b * a.x + m.d * a.y + m.f;
      const bx = m.a * b.x + m.c * b.y + m.e;
      const by = m.b * b.x + m.d * b.y + m.f;
      const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
      j.el.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg)`;
      j.el.style.opacity = Math.max(0, Math.min(1, t / FADE, (1 - t) / FADE)).toFixed(2);
    }
  };
  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };

  if (!still) onScroll(update);
  window.addEventListener('resize', request);
  // catch up when the sky comes back into view after a full-screen section
  new MutationObserver(request).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  request();
}
