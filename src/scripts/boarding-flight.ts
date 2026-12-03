// "How booking works" (src/components/BoardingFlight.astro).
//
// Laptops and desktops (wider than 960px): the section is held on screen while you scroll through it.
//   step 1  the boarding pass fills in: route, dates, travellers
//   step 2  the options arrive: flights, hotel, day plan
//   step 3  CONFIRMED is stamped and the stub tears off
//   step 4  the pass makes way; the plane behind (shared with the hero, src/scripts/journey.ts)
//           climbs off into the sun
// GSAP ScrollTrigger maps the scroll onto one timeline (0..1), so scrolling back plays it in reverse.
// The cue at the bottom shows which step you are on and disappears at the end. GSAP loads only once
// the visitor first scrolls, moves or touches the page, so it never slows down the first load.
//
// Phones and small tablets: no hold. The pass fills in once (about 3 seconds, CSS) when it comes
// into view. Visitors who prefer reduced motion see the finished pass on every screen.

import { onScroll, smoothScrollOn } from './smooth-scroll';

/** Must match the media queries in BoardingFlight.astro and src/scripts/journey.ts */
const LARGE = '(min-width: 961px)';

/** Where each step starts, as a share of the scroll through the section */
const STEP_AT = [0, 0.2, 0.4, 0.6];

export function initBoardingFlight(root: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(scripting: enabled)').matches) return;

  const large = window.matchMedia(LARGE);
  if (!large.matches) playOnce(root);

  const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const;
  let started = false;
  const start = () => {
    if (started || !large.matches) return;
    started = true;
    events.forEach((ev) => window.removeEventListener(ev, start));
    boot(root).catch(() => {});
  };
  if (large.matches) {
    const arm = () => events.forEach((ev) => window.addEventListener(ev, start, { passive: true }));
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', arm, { once: true });
    // Arriving part-way down the page (back button, a link to #plan): start straight away
    if (window.scrollY > 0) start();
  }
  // A tablet turned sideways, or a browser window made wider
  large.addEventListener('change', () => {
    if (large.matches) start();
  });
}

/** Small screens: fill the pass in once, when it is well into view (CSS transitions) */
function playOnce(root: HTMLElement) {
  const pass = root.querySelector('[data-bp]');
  if (!pass || !('IntersectionObserver' in window)) return;
  root.classList.add('is-waiting');
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      root.classList.replace('is-waiting', 'is-in');
    },
    { threshold: 0.5 },
  );
  io.observe(pass);
}

async function boot(root: HTMLElement) {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // update in the same frame as the smooth scroll (Lenis), not one frame behind it
  onScroll(() => ScrollTrigger.update());

  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const $$ = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
  const steps = $$('[data-step-item]');
  const pass = $('[data-bp]');
  const stub = $('[data-bp-stub]');
  const stamp = $('[data-bp-stamp]');
  const track = $('[data-bp-track]');
  const cue = $('[data-flight-cue]');
  const typed = $$('[data-type]').sort((a, b) => Number(a.dataset.type) - Number(b.dataset.type));
  const chips = $$('[data-chip]');
  root.classList.remove('is-waiting', 'is-in');

  let step = -1;
  const apply = (p: number) => {
    root.style.setProperty('--fp', p.toFixed(4));
    root.classList.toggle('is-finished', p > 0.97);
    let s = 0;
    STEP_AT.forEach((at, i) => {
      if (p >= at) s = i;
    });
    if (s === step) return;
    step = s;
    if (cue) cue.textContent = `Step ${s + 1} of ${STEP_AT.length}`;
    steps.forEach((li, i) => {
      li.classList.toggle('is-active', i === s);
      li.classList.toggle('is-done', i < s);
      if (i === s) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
  };

  // Everything made in here is undone by GSAP if the screen becomes small (inline styles removed),
  // and made again if it becomes large
  gsap.matchMedia().add(LARGE, () => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' }, onUpdate: () => apply(tl.progress()) });
    tl.set({}, {}, 1); // the timeline is exactly 1 long, so its time is the scroll share

    // Step 1: the pass fills in, the little plane flies the route
    const typeFrom = 0.02;
    const typeTo = 0.17;
    const slot = (typeTo - typeFrom) / Math.max(1, typed.length);
    typed.forEach((el, i) => {
      tl.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', duration: slot * 0.9 }, typeFrom + i * slot);
    });
    if (track) tl.fromTo(track, { xPercent: -115, x: 0 }, { xPercent: 0, x: 0, ease: 'power1.inOut', duration: 0.08 }, 0.04);

    // Step 2: options arrive one by one
    chips.forEach((chip, i) => {
      tl.fromTo(
        chip,
        { opacity: 0, scale: 0.6, y: 10 },
        { opacity: 1, scale: 1, y: 0, ease: 'back.out(2.2)', duration: 0.035 },
        0.23 + i * 0.05,
      );
    });

    // Step 3: stamped, a jolt, the stub tears away, then the pass makes way for the plane
    if (stamp) {
      tl.fromTo(stamp, { opacity: 0, scale: 2.6, rotate: -32 }, { opacity: 1, scale: 1, rotate: -12, ease: 'power4.in', duration: 0.035 }, 0.43);
    }
    if (pass) tl.to(pass, { keyframes: { x: [0, -6, 5, -3, 0], y: [0, 3, -2, 1, 0] }, ease: 'none', duration: 0.02 }, 0.465);
    if (stub) tl.to(stub, { rotate: 13, x: 80, y: 56, opacity: 0, ease: 'power2.in', duration: 0.07 }, 0.5);
    if (pass) tl.to(pass, { yPercent: -24, rotateX: 18, scale: 0.86, opacity: 0, ease: 'power2.in', duration: 0.07 }, 0.55);

    // Lenis already smooths the scroll, so the steps follow it directly; otherwise ease a little
    ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', scrub: smoothScrollOn() ? true : 0.5, animation: tl });
    apply(tl.progress());
    return () => {
      step = -1;
      root.classList.remove('is-finished');
    };
  });
}
