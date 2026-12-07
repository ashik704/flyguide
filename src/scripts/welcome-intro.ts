// Home page welcome (src/components/WelcomeIntro.astro): after a moment the picture cracks like a
// mirror from one point and the pieces fall away, showing the home page that loaded underneath.
// - The welcome is copied once onto a canvas (background, photos, words), then cut into glass
//   pieces drawn on one canvas: light on memory and smooth on phones.
// - A click breaks it where you click; a key, wheel or swipe breaks it at once.
// - While it is up, the page under it doesn't scroll, and its "first interaction" loaders
//   (3D plane, videos) wait until it is gone.

const SEEN = 'fg-intro';

type Pt = [number, number];
interface Shard {
  pts: Pt[];
  cx: number;
  cy: number;
  box: [number, number, number, number];
  delay: number;
  vx: number;
  vy: number;
  vr: number;
}

export function initWelcome(root: HTMLElement) {
  const html = document.documentElement;
  if (!html.classList.contains('show-intro')) {
    root.remove();
    return;
  }
  try {
    sessionStorage.setItem(SEEN, '1');
  } catch {
    /* private mode: it may show again next time, that's all */
  }
  root.classList.add('is-live');
  html.classList.add('intro-lock');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.innerWidth <= 960;
  const skip = root.querySelector<HTMLButtonElement>('[data-welcome-skip]');
  skip?.focus({ preventScroll: true });

  let started = false;
  let timer = 0;

  // Keep the page still, and its first-interaction loaders waiting, while the welcome is up
  const stop = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const onScrollish = (e: Event) => {
    stop(e);
    breakGlass();
  };
  const onKey = (e: KeyboardEvent) => {
    stop(e);
    breakGlass();
  };
  const hush = (e: Event) => e.stopPropagation();
  window.addEventListener('wheel', onScrollish, { capture: true, passive: false });
  window.addEventListener('touchmove', onScrollish, { capture: true, passive: false });
  window.addEventListener('keydown', onKey, { capture: true });
  for (const t of ['pointermove', 'pointerdown', 'touchstart'] as const) root.addEventListener(t, hush);
  root.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target instanceof Element && e.target.closest('[data-welcome-skip]')) breakGlass();
    else breakGlass(e.clientX, e.clientY);
  });

  // Start the clock once the photos are ready (or after 1.5 s at most)
  const imgs = [...root.querySelectorAll('img')];
  const ready = Promise.race([
    Promise.all(imgs.map((img) => img.decode().catch(() => {}))),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
  ready.then(() => {
    timer = window.setTimeout(() => breakGlass(), small ? 1700 : 2100);
  });

  function finish() {
    window.removeEventListener('wheel', onScrollish, { capture: true });
    window.removeEventListener('touchmove', onScrollish, { capture: true });
    window.removeEventListener('keydown', onKey, { capture: true });
    root.remove();
    html.classList.remove('show-intro', 'intro-lock');
    document.dispatchEvent(new CustomEvent('fg:welcome-done'));
  }

  function fadeOut() {
    root.classList.add('is-fading');
    setTimeout(finish, 450);
  }

  function breakGlass(x?: number, y?: number) {
    if (started) return;
    started = true;
    clearTimeout(timer);
    if (reduce) return fadeOut();

    const W = window.innerWidth;
    const H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
    const snap = snapshot(root, W, H, dpr);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!snap || !ctx) return fadeOut();
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    // Break point: where they clicked, or between the two photos
    if (x === undefined || y === undefined) {
      const people = root.querySelector('.welcome-people')?.getBoundingClientRect();
      x = W / 2;
      y = people ? people.top + people.height * 0.32 : H / 2;
    }
    const shards = makeShards(x, y, W, H, small);

    root.append(canvas);
    root.classList.add('is-breaking');

    const CRACK = 220; // cracks spread
    const HOLD = 110; // a beat with the mirror cracked
    const g = H * 3.2; // gravity, px/s²
    const maxR = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    const t0 = performance.now();

    const draw = (now: number) => {
      const t = now - t0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (t < CRACK + HOLD) {
        // Whole mirror, with cracks running out from the break point
        ctx.drawImage(snap, 0, 0, W, H);
        const reach = Math.min(1, t / CRACK) * maxR;
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        for (const s of shards) {
          for (let i = 0; i < s.pts.length; i++) {
            const a = s.pts[i];
            const b = s.pts[(i + 1) % s.pts.length];
            if (Math.hypot((a[0] + b[0]) / 2 - x!, (a[1] + b[1]) / 2 - y!) > reach) continue;
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
          }
        }
        ctx.stroke();
        // flash at the break point
        const flash = 1 - Math.min(1, t / (CRACK + HOLD));
        const glow = ctx.createRadialGradient(x!, y!, 0, x!, y!, 90);
        glow.addColorStop(0, `rgba(255,255,255,${0.7 * flash})`);
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x! - 90, y! - 90, 180, 180);
        requestAnimationFrame(draw);
        return;
      }

      // The pieces fall away, nearest to the break point first
      const tf = t - CRACK - HOLD;
      let alive = false;
      for (const s of shards) {
        const ts = Math.max(0, tf - s.delay) / 1000;
        const ox = s.vx * ts;
        const oy = s.vy * ts + 0.5 * g * ts * ts;
        const alpha = 1 - Math.min(1, Math.max(0, (ts - 0.45) / 0.3));
        if (alpha <= 0 || s.box[1] + oy > H + 40) continue;
        alive = true;
        const rot = s.vr * ts;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.cx + ox, s.cy + oy);
        ctx.rotate(rot);
        ctx.translate(-s.cx, -s.cy);
        ctx.beginPath();
        ctx.moveTo(s.pts[0][0], s.pts[0][1]);
        for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
        ctx.closePath();
        ctx.save();
        ctx.clip();
        const [bx, by, bw, bh] = s.box;
        ctx.drawImage(snap, bx * dpr, by * dpr, bw * dpr, bh * dpr, bx, by, bw, bh);
        // glass catching the light as it turns
        ctx.fillStyle = `rgba(255,255,255,${(0.05 + 0.12 * Math.abs(Math.sin(rot * 2))).toFixed(3)})`;
        ctx.fill();
        ctx.restore();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.stroke();
        ctx.restore();
      }
      if (alive && tf < 2000) requestAnimationFrame(draw);
      else finish();
    };
    requestAnimationFrame(draw);
  }
}

/** The pieces: rings around the break point, cut by jittered spokes; some quads split in two */
function makeShards(x: number, y: number, W: number, H: number, small: boolean): Shard[] {
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const D = Math.hypot(W, H);
  const spokes = small ? 9 : 13;
  const rings = small ? [0.05, 0.14, 0.3, 0.55, 1.3] : [0.04, 0.11, 0.22, 0.38, 0.6, 1.3];
  const angles: number[] = [];
  const start = rnd(0, Math.PI * 2);
  for (let i = 0; i < spokes; i++) angles.push(start + ((i + rnd(-0.3, 0.3)) / spokes) * Math.PI * 2);
  // shared corner points, so neighbouring pieces fit together
  const grid: Pt[][] = angles.map((a) =>
    rings.map((r, j) => {
      const rr = r * D * (j === rings.length - 1 ? 1 : rnd(0.82, 1.18));
      return [x + Math.cos(a) * rr, y + Math.sin(a) * rr] as Pt;
    }),
  );
  const maxD = rings[rings.length - 2] * D;
  const shards: Shard[] = [];
  const add = (pts: Pt[]) => {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const bx = Math.max(0, Math.min(...xs));
    const by = Math.max(0, Math.min(...ys));
    const bw = Math.min(W, Math.max(...xs)) - bx;
    const bh = Math.min(H, Math.max(...ys)) - by;
    if (bw <= 0 || bh <= 0) return; // fully off screen
    const cx = xs.reduce((a, b) => a + b, 0) / pts.length;
    const cy = ys.reduce((a, b) => a + b, 0) / pts.length;
    const d = Math.hypot(cx - x, cy - y);
    const k = Math.min(1, d / maxD);
    const dir = Math.atan2(cy - y, cx - x);
    const speed = (1 - k) * 260 + 40;
    shards.push({
      pts,
      cx,
      cy,
      box: [bx, by, bw, bh],
      delay: k * 230 + rnd(0, 60),
      vx: Math.cos(dir) * speed * rnd(0.6, 1.2),
      vy: Math.sin(dir) * speed * 0.6 - rnd(0, 140),
      vr: rnd(-3.2, 3.2) * (1.2 - k * 0.6),
    });
  };
  for (let i = 0; i < spokes; i++) {
    const a = grid[i];
    const b = grid[(i + 1) % spokes];
    add([[x, y], a[0], b[0]]);
    for (let j = 0; j < rings.length - 1; j++) {
      const quad: Pt[] = [a[j], b[j], b[j + 1], a[j + 1]];
      if (j > 0 && Math.random() < 0.45) {
        add([quad[0], quad[1], quad[2]]);
        add([quad[0], quad[2], quad[3]]);
      } else add(quad);
    }
  }
  return shards;
}

/** The welcome as a picture: background, photos and words, drawn where they sit on screen */
function snapshot(root: HTMLElement, W: number, H: number, dpr: number) {
  const c = document.createElement('canvas');
  c.width = Math.round(W * dpr);
  c.height = Math.round(H * dpr);
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.scale(dpr, dpr);
  drawBackground(ctx, W, H);
  for (const el of root.querySelectorAll<HTMLElement>('[data-snap-photo]')) drawPhoto(ctx, el);
  for (const el of root.querySelectorAll<HTMLElement>('[data-snap-text]')) drawText(ctx, el);
  return c;
}

/** Same two gradients as .welcome in WelcomeIntro.astro */
function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const a = (160 * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const half = (Math.abs(W * dx) + Math.abs(H * dy)) / 2;
  const lin = ctx.createLinearGradient(W / 2 - dx * half, H / 2 - dy * half, W / 2 + dx * half, H / 2 + dy * half);
  lin.addColorStop(0, '#1c1a52');
  lin.addColorStop(0.55, '#2b2580');
  lin.addColorStop(1, '#3b2a8a');
  ctx.fillStyle = lin;
  ctx.fillRect(0, 0, W, H);
  const r = 0.6 * Math.max(W, H);
  const rad = ctx.createRadialGradient(W / 2, H * 0.38, 0, W / 2, H * 0.38, r);
  rad.addColorStop(0, 'rgba(88,96,230,0.45)');
  rad.addColorStop(1, 'rgba(88,96,230,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);
}

/** A round photo frame: gradient disc, orange ring, and the photo as object-fit: cover, 50% 15% */
function drawPhoto(ctx: CanvasRenderingContext2D, el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const img = el.querySelector('img');
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const rad = r.width / 2;
  const fill = ctx.createLinearGradient(0, r.top, 0, r.bottom);
  fill.addColorStop(0, '#5a61d8');
  fill.addColorStop(1, '#33307f');
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (img && img.naturalWidth) {
    ctx.clip();
    const s = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx.drawImage(img, r.left + (r.width - w) * 0.5, r.top + (r.height - h) * 0.15, w, h);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, rad + 1.5, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--orange-on-night').trim() || '#ff9a62';
  ctx.stroke();
}

/** Words, each drawn exactly where the page put it (so line breaks match) */
function drawText(ctx: CanvasRenderingContext2D, el: HTMLElement) {
  const cs = getComputedStyle(el);
  ctx.save();
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  ctx.fillStyle = cs.color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? '';
    for (const m of text.matchAll(/\S+/g)) {
      range.setStart(node, m.index!);
      range.setEnd(node, m.index! + m[0].length);
      const r = range.getClientRects()[0];
      if (r) ctx.fillText(m[0], r.left, r.top + r.height / 2);
    }
  }
  ctx.restore();
}
