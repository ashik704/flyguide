// Smooth, eased scrolling for mouse wheels and trackpads (Lenis). Touch screens keep their
// own native scrolling. Off for visitors who prefer reduced motion.
//
// Every scroll-linked animation on the site listens through onScroll() below. With Lenis on, they
// all run inside Lenis's own animation frame, right after it moves the page, so they move in step
// with the smooth scroll instead of one frame behind it. Without Lenis they fall back to the
// browser's scroll event.
import Lenis from 'lenis';

let lenis: Lenis | null = null;
const listeners = new Set<() => void>();
let nativeBound = false;

const fire = () => listeners.forEach((cb) => cb());

export function initSmoothScroll() {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  lenis = new Lenis({
    autoRaf: true,
    // a little quicker than the default 0.1, so the page follows the wheel without feeling floaty
    lerp: 0.13,
    smoothWheel: true,
    // Leave the gallery lightbox, and anything marked data-lenis-prevent, to native scrolling
    prevent: (node) => Boolean(node.closest?.('dialog[open], [data-lenis-prevent]')),
  });
  // Lenis reports its own smooth scrolling and normal scrolling (touch, keys, scrollbar) alike
  lenis.on('scroll', fire);
}

/** True when Lenis is smoothing the scroll (so animations need little smoothing of their own) */
export function smoothScrollOn() {
  return lenis !== null;
}

/** Call cb on every scroll step, in the same frame as the smooth scroll when it is on */
export function onScroll(cb: () => void) {
  listeners.add(cb);
  if (!nativeBound) {
    nativeBound = true;
    window.addEventListener(
      'scroll',
      () => {
        if (!lenis) fire();
      },
      { passive: true },
    );
  }
  return () => listeners.delete(cb);
}
