// 3D entrances for the home page. Works in every browser.
//
// [data-s3d="rise|swing-left|swing-right|flip|spin"]
//   About one screen before an element scrolls into view it gets .s3d-pre (a tilted 3D
//   pose, see global.css). When it enters the screen the class is removed and a CSS
//   transition swings it into place. Each element plays once, on the compositor, so it
//   stays smooth while scrolling and never flickers. Anything already on screen is left alone.
// [data-hero-parallax]
//   Gets --hp from 0 to 1 while the hero scrolls away, used for a depth effect.

import { onScroll } from './smooth-scroll';

const STAGGER_MS = 90;

export function initScroll3d() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // IntersectionObserver reports positions without forcing layout, so sections the
  // browser skips until needed (content-visibility) are not rendered early. Inside such a
  // section the box is empty until it renders, so empty reports are ignored.
  const known = (e: IntersectionObserverEntry) => e.boundingClientRect.width > 0 || e.boundingClientRect.height > 0;

  const reveal = new IntersectionObserver(
    (entries) => {
      let k = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        reveal.unobserve(el);
        el.style.setProperty('--s3d-delay', `${k++ * STAGGER_MS}ms`);
        el.classList.remove('s3d-pre');
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  // Watches about one screen ahead: sets the start pose while the element is still off screen.
  const ahead = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting || !known(e)) continue;
        const el = e.target as HTMLElement;
        ahead.unobserve(el);
        if (e.boundingClientRect.top > window.innerHeight) {
          el.classList.add('s3d-pre');
          reveal.observe(el);
        }
      }
    },
    { rootMargin: '0px 0px 120% 0px' },
  );
  document.querySelectorAll<HTMLElement>('[data-s3d]').forEach((el) => ahead.observe(el));

  const hero = document.querySelector<HTMLElement>('[data-hero-parallax]');
  if (!hero) return;
  let queued = false;
  const update = () => {
    queued = false;
    const hp = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight || 1)));
    hero.style.setProperty('--hp', hp.toFixed(3));
    hero.classList.toggle('hp-on', hp > 0 && hp < 1);
  };
  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  // in step with the smooth scroll
  onScroll(update);
  window.addEventListener('resize', request);
  if (window.scrollY > 0) request();
}
