// Short silent clips on plan cards (ItineraryGroupPage.astro). Each clip loads only when its card comes into
// view on a large screen, plays while visible and pauses when scrolled away; it fades in over the card's
// photo once playing. Phones and small tablets, reduce motion and data saver keep the photos (no download).
const LARGE = '(min-width: 961px)';

type NetInfo = { saveData?: boolean; effectiveType?: string };

export function initCardVideos(hosts: NodeListOf<HTMLElement>) {
  if (!hosts.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const net = (navigator as Navigator & { connection?: NetInfo }).connection;
  if (net?.saveData || /2g$/.test(net?.effectiveType ?? '')) return;
  const large = window.matchMedia(LARGE);

  const videos = new Map<HTMLElement, HTMLVideoElement>();
  const make = (host: HTMLElement) => {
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
    v.addEventListener('playing', () => host.classList.add('is-playing'));
    v.addEventListener('error', () => {
      v.remove();
      host.classList.remove('is-playing');
    });
    v.src = host.dataset.cardVideo!;
    host.append(v);
    videos.set(host, v);
    return v;
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const host = e.target as HTMLElement;
        if (e.isIntersecting && large.matches) (videos.get(host) ?? make(host)).play().catch(() => {});
        else videos.get(host)?.pause();
      }
    },
    { rootMargin: '0px 0px 120px 0px', threshold: 0.25 },
  );
  hosts.forEach((h) => io.observe(h));
  large.addEventListener('change', () => {
    if (!large.matches) videos.forEach((v, h) => {
      v.pause();
      h.classList.remove('is-playing');
    });
  });
}
