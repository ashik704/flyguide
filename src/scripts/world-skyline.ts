// Moves the world skyline on /destinations/ (src/components/WorldSkyline.astro) as the page
// scrolls: from the first region section to the last, the landmarks slide from the start of the
// panorama to its end, and the mountains behind follow more slowly for depth. Transform only, in
// the same frame as the smooth scroll. With reduced motion it stands still.
import { onScroll } from './smooth-scroll';

/** The mountains move this much compared with the landmarks */
const BACK_RATE = 0.55;

export function initWorldSkyline(root: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const front = root.querySelector<SVGSVGElement>('[data-skyline-front]');
  const back = root.querySelector<SVGSVGElement>('[data-skyline-back]');
  const regions = Array.from(document.querySelectorAll<HTMLElement>('.region'));
  if (!front || !back || !regions.length) return;

  let start = 0;
  let end = 1;
  let frontRange = 0;
  let backRange = 0;

  const measure = () => {
    const vh = window.innerHeight;
    const first = regions[0].getBoundingClientRect().top + window.scrollY;
    const last = regions[regions.length - 1];
    const lastBottom = last.getBoundingClientRect().bottom + window.scrollY;
    start = first - vh * 0.6;
    end = Math.max(start + 1, lastBottom - vh * 0.9);
    const vw = document.documentElement.clientWidth;
    frontRange = Math.max(0, front.getBoundingClientRect().width - vw);
    backRange = Math.max(0, back.getBoundingClientRect().width - vw);
  };

  const update = () => {
    const p = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
    front.style.transform = `translate3d(${(-p * frontRange).toFixed(1)}px, 0, 0)`;
    back.style.transform = `translate3d(${(-p * backRange * BACK_RATE).toFixed(1)}px, 0, 0)`;
  };

  measure();
  update();
  onScroll(update);
  window.addEventListener('resize', () => {
    measure();
    update();
  });
  // sections further down change height as the browser renders them (content-visibility),
  // and when images and fonts arrive
  new ResizeObserver(() => {
    measure();
    update();
  }).observe(document.body);
}
