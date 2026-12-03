// Cards that respond to the visitor. Mark a card with [data-tilt]:
//   data-tilt          strong 3D tilt (photo cards)
//   data-tilt="soft"   gentle tilt (tickets and text cards)
//   data-tilt="flat"   no tilt, only the lit-up state (list rows)
// While the pointer tilts a card it also has .is-tilting (removed once it has eased back).
//
// The card gets .is-hot, which switches on its own motion (photo zoom, sheen, icon pop; see
// each component's CSS and .card-light in global.css):
// - Mouse or trackpad: while the pointer is over it. The card also tilts toward the pointer
//   and eases back when it leaves; --gx/--gy place the light, --px/--py (-1..1) let inner
//   layers shift for depth.
// - Touch screens have no hover, so a card lights up while it crosses the middle of the screen.
// - Keyboard: while focus is inside it.
// When a card lights up from the pointer or keyboard it sends a "card-hot" event
// (RouteMap uses it to draw the card's route again). Off when visitors prefer reduced motion.

const ANGLES: Record<string, [number, number]> = { '': [9, 11], soft: [6, 8], flat: [0, 0] };
const EASE = 0.15; // share of the remaining distance covered each frame

type Reason = 'pointer' | 'focus' | 'band';
const reasons = new WeakMap<HTMLElement, Set<Reason>>();

function setHot(card: HTMLElement, why: Reason, on: boolean) {
  let set = reasons.get(card);
  if (!set) reasons.set(card, (set = new Set()));
  const was = set.size > 0;
  if (on) set.add(why);
  else set.delete(why);
  const now = set.size > 0;
  if (now === was) return;
  card.classList.toggle('is-hot', now);
  if (now && why !== 'band') card.dispatchEvent(new CustomEvent('card-hot'));
}

function followPointer(card: HTMLElement) {
  const [ax, ay] = ANGLES[card.dataset.tilt ?? ''] ?? ANGLES[''];
  // pointer position, -0.5..0.5: target and eased
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let raf = 0;

  const step = () => {
    raf = 0;
    x += (tx - x) * EASE;
    y += (ty - y) * EASE;
    const s = card.style;
    s.setProperty('--px', (x * 2).toFixed(3));
    s.setProperty('--py', (y * 2).toFixed(3));
    s.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
    s.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
    if (ax) {
      s.setProperty('--rx', `${(-y * ax).toFixed(2)}deg`);
      s.setProperty('--ry', `${(x * ay).toFixed(2)}deg`);
    }
    if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) raf = requestAnimationFrame(step);
    else if (!tx && !ty) card.classList.remove('is-tilting');
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(step);
  };

  card.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = card.getBoundingClientRect();
    tx = Math.min(0.5, Math.max(-0.5, (e.clientX - r.left) / r.width - 0.5));
    ty = Math.min(0.5, Math.max(-0.5, (e.clientY - r.top) / r.height - 0.5));
    card.classList.add('is-tilting');
    setHot(card, 'pointer', true);
    kick();
  });
  card.addEventListener('pointerleave', () => {
    tx = 0;
    ty = 0;
    setHot(card, 'pointer', false);
    kick();
  });
}

let started = false;

export function initCardMotion() {
  if (started) return;
  started = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-tilt]'));
  if (!cards.length) return;

  for (const card of cards) {
    card.addEventListener('focusin', (e) => {
      if ((e.target as Element).matches(':focus-visible')) setHot(card, 'focus', true);
    });
    card.addEventListener('focusout', (e) => {
      if (!card.contains(e.relatedTarget as Node | null)) setHot(card, 'focus', false);
    });
  }

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    cards.forEach(followPointer);
    return;
  }

  // Touch: light up the cards crossing a band across the middle of the screen. Cards inside
  // sections the browser has not rendered yet (content-visibility) report an empty box, so
  // those reports are ignored.
  const band = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const r = e.boundingClientRect;
        if (!r.width && !r.height) continue;
        setHot(e.target as HTMLElement, 'band', e.isIntersecting);
      }
    },
    { rootMargin: '-40% 0px -40% 0px' },
  );
  cards.forEach((card) => band.observe(card));
}
