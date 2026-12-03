// Hides and pauses the sky behind every page (Base.astro, "Living sky" in global.css) while a
// full-screen section covers it, such as the home page hero and its 3D scene. Nothing of the sky is
// visible then, so there is no point drawing it. Mark such a section with data-sky-cover, or pass
// it to coverSky() once it starts covering (the 3D scene does this when it is ready).
let io: IntersectionObserver | null = null;
const covering = new Set<Element>();

function observer() {
  if (!io && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const r = e.intersectionRect;
          const full =
            e.isIntersecting && r.height >= window.innerHeight - 4 && r.width >= document.documentElement.clientWidth - 4;
          if (full) covering.add(e.target);
          else covering.delete(e.target);
        }
        document.documentElement.classList.toggle('sky-off', covering.size > 0);
      },
      // fine steps, so the sky comes back as soon as the section stops covering the screen
      { threshold: Array.from({ length: 41 }, (_, i) => i / 40) },
    );
  }
  return io;
}

export function coverSky(el: Element) {
  observer()?.observe(el);
}

export function initSkyCover() {
  document.querySelectorAll('[data-sky-cover]').forEach((el) => coverSky(el));
}
