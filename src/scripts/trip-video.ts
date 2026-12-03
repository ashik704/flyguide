// Itinerary banners: a short silent clip of the place loops behind the title on large screens.
// - It loads only after the visitor first moves the mouse, scrolls or presses a key, so it never
//   slows the first paint or the speed scores.
// - It plays only while the banner is on screen and the tab is visible.
// - It fades in over the photo once it is actually playing; until then the photo stays.
// Phones and small tablets, reduce motion and data saver keep the still photo (no download).
const LARGE = '(min-width: 961px)';
const EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const;

type NetInfo = { saveData?: boolean; effectiveType?: string };

export function initTripVideo(host: HTMLElement) {
  const src = host.dataset.tripVideo;
  if (!src || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const net = (navigator as Navigator & { connection?: NetInfo }).connection;
  if (net?.saveData || /2g$/.test(net?.effectiveType ?? '')) return;

  const large = window.matchMedia(LARGE);
  const banner = host.closest<HTMLElement>('.page-hero') ?? host;
  let video: HTMLVideoElement | null = null;
  let onScreen = true;

  const sync = () => {
    if (!video) return;
    const show = onScreen && large.matches && !document.hidden;
    if (show) video.play().catch(() => {});
    else video.pause();
    if (!large.matches) banner.classList.remove('is-video');
  };

  const load = () => {
    if (video || !large.matches) return;
    EVENTS.forEach((ev) => window.removeEventListener(ev, load));
    const v = document.createElement('video');
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.disablePictureInPicture = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    v.addEventListener('playing', () => {
      if (large.matches) banner.classList.add('is-video');
    });
    // A missing or broken file: drop it and keep the photo
    v.addEventListener('error', () => {
      v.remove();
      video = null;
      banner.classList.remove('is-video');
    });
    v.src = src;
    host.append(v);
    video = v;
    sync();
  };

  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    sync();
  }).observe(banner);
  document.addEventListener('visibilitychange', sync);
  large.addEventListener('change', () => {
    if (large.matches && document.readyState === 'complete') load();
    sync();
  });

  const arm = () => EVENTS.forEach((ev) => window.addEventListener(ev, load, { passive: true }));
  if (document.readyState === 'complete') arm();
  else window.addEventListener('load', arm, { once: true });
}
