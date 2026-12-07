// Home page welcome (src/components/WelcomeIntro.astro): after a moment the picture cracks like a
// mirror from one point, the pieces shift, then turn and fall away in 3D, showing the home page
// that loaded underneath.
// - The welcome is copied once onto a canvas (background, photos, words), then cut into glass
//   pieces drawn on one canvas: no extra downloads, light on memory and smooth on phones.
// - The scene tilts a little with the mouse (laptops and desktops); before breaking by itself it
//   settles flat, so the glass starts from exactly what was on screen.
// - A click breaks it where you click; a key, wheel or swipe breaks it at once.
// - While it is up, the page under it doesn't scroll, and its "first interaction" loaders
//   (3D plane, videos) wait until it is gone.
import { DISC, paintBackground } from './welcome-look';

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
  /** spin around the horizontal and vertical axes (rad/s): the piece turns in depth */
  sx: number;
  sy: number;
  /** towards the viewer (>0) or away, as growth per second */
  vz: number;
  /** cracked-mirror look: each piece sits slightly off */
  jx: number;
  jy: number;
  jr: number;
  tint: number;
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
  const pane = root.querySelector<HTMLElement>('[data-welcome-pane]');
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

  // Tilt towards the mouse (fine pointers only)
  if (!reduce && pane && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.addEventListener('pointermove', (e) => {
      if (started) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      pane.style.setProperty('--ty', `${(nx * 10).toFixed(2)}deg`);
      pane.style.setProperty('--tx', `${(-ny * 8).toFixed(2)}deg`);
    });
  }

  // Start the clock once the photos are ready (or after 1.5 s at most); settle flat, then break
  const imgs = [...root.querySelectorAll('img')];
  const ready = Promise.race([
    Promise.all(imgs.map((img) => img.decode().catch(() => {}))),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
  ready.then(() => {
    timer = window.setTimeout(
      () => {
        if (started) return;
        root.classList.add('is-settling');
        timer = window.setTimeout(() => breakGlass(), 320);
      },
      small ? 1500 : 1850,
    );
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

    // Flat, so what is copied is exactly what is on screen
    root.classList.add('is-flat');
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
      y = people ? people.top + people.height * 0.38 : H / 2;
    }
    const bx0 = x;
    const by0 = y;
    const shards = makeShards(bx0, by0, W, H, small);

    root.append(canvas);
    root.classList.add('is-breaking');

    const CRACK = 200; // cracks run out from the break point
    const SHIFT = 160; // the broken mirror: pieces sit slightly off, catching the light differently
    const g = H * 3.2; // gravity, px/s²
    const maxR = Math.hypot(Math.max(bx0, W - bx0), Math.max(by0, H - by0));
    const t0 = performance.now();

    const path = (s: Shard) => {
      ctx.beginPath();
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      ctx.closePath();
    };
    const piece = (s: Shard) => {
      const [bx, by, bw, bh] = s.box;
      ctx.drawImage(snap, bx * dpr, by * dpr, bw * dpr, bh * dpr, bx, by, bw, bh);
    };
    const flash = (t: number) => {
      const k = 1 - Math.min(1, t / (CRACK + SHIFT));
      if (k <= 0) return;
      const glow = ctx.createRadialGradient(bx0, by0, 0, bx0, by0, 110);
      glow.addColorStop(0, `rgba(255,255,255,${0.75 * k})`);
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(bx0 - 110, by0 - 110, 220, 220);
    };

    const draw = (now: number) => {
      const t = now - t0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (t < CRACK) {
        // Whole mirror, with cracks running out from the break point
        ctx.drawImage(snap, 0, 0, W, H);
        const reach = (t / CRACK) * maxR;
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        for (const s of shards) {
          for (let i = 0; i < s.pts.length; i++) {
            const a = s.pts[i];
            const b = s.pts[(i + 1) % s.pts.length];
            if (Math.hypot((a[0] + b[0]) / 2 - bx0, (a[1] + b[1]) / 2 - by0) > reach) continue;
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
          }
        }
        ctx.stroke();
        flash(t);
        requestAnimationFrame(draw);
        return;
      }

      if (t < CRACK + SHIFT) {
        // Broken mirror: every piece a little off, some lighter, some darker
        const k = Math.min(1, (t - CRACK) / 80);
        for (const s of shards) {
          ctx.save();
          ctx.translate(s.cx + s.jx * k, s.cy + s.jy * k);
          ctx.rotate(s.jr * k);
          ctx.translate(-s.cx, -s.cy);
          path(s);
          ctx.save();
          ctx.clip();
          piece(s);
          ctx.fillStyle = s.tint > 0 ? `rgba(255,255,255,${s.tint * k})` : `rgba(8,6,30,${-s.tint * k})`;
          ctx.fill();
          ctx.restore();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = 'rgba(255,255,255,0.55)';
          ctx.stroke();
          ctx.restore();
        }
        flash(t);
        requestAnimationFrame(draw);
        return;
      }

      // The pieces turn and fall away, nearest to the break point first
      const tf = t - CRACK - SHIFT;
      let alive = false;
      for (const s of shards) {
        const ts = Math.max(0, tf - s.delay) / 1000;
        const ox = s.jx + s.vx * ts;
        const oy = s.jy + s.vy * ts + 0.5 * g * ts * ts;
        const alpha = 1 - Math.min(1, Math.max(0, (ts - 0.45) / 0.3));
        if (alpha <= 0 || s.box[1] + oy > H + 60) continue;
        alive = true;
        const grow = Math.max(0.2, 1 + s.vz * ts);
        const fx = Math.cos(s.sy * ts); // turning about the vertical axis narrows the piece
        const fy = Math.cos(s.sx * ts); // and about the horizontal axis flattens it
        const facing = fx * fy;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.cx + ox, s.cy + oy);
        ctx.rotate(s.jr + s.vr * ts);
        ctx.scale(fx * grow, fy * grow);
        ctx.translate(-s.cx, -s.cy);
        path(s);
        ctx.save();
        ctx.clip();
        piece(s);
        // light on the glass as it turns; the back of a piece is darker
        ctx.fillStyle =
          facing >= 0
            ? `rgba(255,255,255,${(0.04 + 0.22 * (1 - facing) + Math.max(0, s.tint)).toFixed(3)})`
            : `rgba(8,6,30,${(0.25 + 0.35 * -facing).toFixed(3)})`;
        ctx.fill();
        ctx.restore();
        ctx.lineWidth = 1 / Math.max(0.3, Math.abs(grow));
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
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
    const near = 1 - k;
    shards.push({
      pts,
      cx,
      cy,
      box: [bx, by, bw, bh],
      delay: k * 230 + rnd(0, 60),
      vx: Math.cos(dir) * speed * rnd(0.6, 1.2),
      vy: Math.sin(dir) * speed * 0.6 - rnd(0, 140),
      vr: rnd(-2.4, 2.4) * (1.2 - k * 0.6),
      sx: rnd(-5, 5) * (0.5 + near),
      sy: rnd(-5, 5) * (0.5 + near),
      vz: near > 0.5 ? rnd(0.3, 1.1) : rnd(-0.35, 0.25),
      jx: Math.cos(dir) * rnd(0.5, 2.5) * near,
      jy: Math.sin(dir) * rnd(0.5, 2.5) * near,
      jr: rnd(-0.012, 0.012),
      tint: rnd(-0.1, 0.12),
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
  paintBackground(ctx, W, H);
  for (const el of root.querySelectorAll<HTMLElement>('[data-snap-photo]')) drawPhoto(ctx, el);
  for (const el of root.querySelectorAll<HTMLElement>('[data-snap-text]')) drawText(ctx, el, dpr);
  return c;
}

/** A founder in the round frame: glow, floor shadow, lit disc, ring, then the photo standing out of it */
function drawPhoto(ctx: CanvasRenderingContext2D, el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const d = r.width;
  const cx = r.left + d / 2;
  const cy = r.top + d / 2;
  const stops = (g: CanvasGradient, s: [number, string][]) => s.forEach(([p, c]) => g.addColorStop(p, c));

  // glow behind
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, DISC.glow.r * d);
  stops(glow, DISC.glow.stops);
  ctx.fillStyle = glow;
  ctx.fillRect(cx - DISC.glow.r * d, cy - DISC.glow.r * d, 2 * DISC.glow.r * d, 2 * DISC.glow.r * d);

  // shadow on the floor
  ctx.save();
  ctx.translate(cx, r.top + DISC.floor.y * d);
  ctx.scale((DISC.floor.w * d) / 2, (DISC.floor.h * d) / 2);
  const floor = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  stops(floor, DISC.floor.stops);
  ctx.fillStyle = floor;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();

  // the disc, lit from the top left (farthest-corner radius, as in the CSS)
  const lx = r.left + DISC.fill.x * d;
  const ly = r.top + DISC.fill.y * d;
  const far = Math.hypot(Math.max(DISC.fill.x, 1 - DISC.fill.x), Math.max(DISC.fill.y, 1 - DISC.fill.y)) * d;
  const fill = ctx.createRadialGradient(lx, ly, 0, lx, ly, far);
  stops(fill, DISC.fill.stops);
  ctx.beginPath();
  ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();

  // the ring
  ctx.beginPath();
  ctx.arc(cx, cy, d / 2 + DISC.ring / 2, 0, Math.PI * 2);
  ctx.lineWidth = DISC.ring;
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--orange-on-night').trim() || '#ff9a62';
  ctx.stroke();

  // the photo: the circle, plus everything above its middle (the head stands out of the frame)
  const img = el.querySelector('img');
  if (!img || !img.naturalWidth) return;
  const ir = img.getBoundingClientRect();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
  ctx.rect(ir.left, ir.top, ir.width, cy - ir.top);
  ctx.clip();
  if ('filter' in ctx) ctx.filter = DISC.photoFilter;
  ctx.drawImage(img, ir.left, ir.top, ir.width, ir.height);
  ctx.restore();
}

/** Words, each drawn exactly where the page put it (so line breaks match), with the text shadow */
function drawText(ctx: CanvasRenderingContext2D, el: HTMLElement, dpr: number) {
  const cs = getComputedStyle(el);
  ctx.save();
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  ctx.fillStyle = cs.color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const sh = cs.textShadow.match(/(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/);
  if (sh) {
    // shadows ignore the canvas scale, so they are given in device pixels
    ctx.shadowColor = sh[1];
    ctx.shadowOffsetX = +sh[2] * dpr;
    ctx.shadowOffsetY = +sh[3] * dpr;
    ctx.shadowBlur = +sh[4] * dpr;
  }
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
