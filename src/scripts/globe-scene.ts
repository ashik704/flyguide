// 3D globe for the home page hero. Loaded on demand by Globe.astro.
import {
  AdditiveBlending,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineLoop,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  Quaternion,
  RingGeometry,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import landPoints from '../data/land-points.json';

export interface GlobePlace {
  code: string;
  name: string;
  lat: number;
  lng: number;
  label?: boolean;
  /** Put the label under the marker instead of above it */
  below?: boolean;
}

export interface GlobeOptions {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  labelLayer: HTMLElement;
  home: GlobePlace;
  places: GlobePlace[];
  reducedMotion: boolean;
}

const DEG = Math.PI / 180;
const ORANGE = new Color('#ec6427');
const CENTER = { lat: 17, lng: 70 };

function toVec(lat: number, lng: number, r = 1) {
  const phi = (90 - lat) * DEG;
  const theta = (lng + 180) * DEG;
  return new Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function slerp(a: Vector3, b: Vector3, t: number) {
  const omega = a.angleTo(b);
  if (omega < 1e-6) return a.clone();
  const s = Math.sin(omega);
  return a
    .clone()
    .multiplyScalar(Math.sin((1 - t) * omega) / s)
    .add(b.clone().multiplyScalar(Math.sin(t * omega) / s));
}

function planeGeometry() {
  // Top-down airliner silhouette, nose pointing +Y, then laid flat facing +Z.
  const s = new Shape();
  s.moveTo(0, 1);
  s.quadraticCurveTo(0.13, 0.86, 0.13, 0.52);
  s.lineTo(0.13, 0.22);
  s.lineTo(1, -0.18);
  s.lineTo(1, -0.32);
  s.lineTo(0.13, -0.1);
  s.lineTo(0.1, -0.64);
  s.lineTo(0.42, -0.86);
  s.lineTo(0.42, -0.98);
  s.lineTo(0, -0.88);
  s.lineTo(-0.42, -0.98);
  s.lineTo(-0.42, -0.86);
  s.lineTo(-0.1, -0.64);
  s.lineTo(-0.13, -0.1);
  s.lineTo(-1, -0.32);
  s.lineTo(-1, -0.18);
  s.lineTo(-0.13, 0.22);
  s.lineTo(-0.13, 0.52);
  s.quadraticCurveTo(-0.13, 0.86, 0, 1);
  const g = new ShapeGeometry(s);
  g.rotateX(Math.PI / 2);
  g.scale(0.056, 0.056, 0.056);
  return g;
}

interface Flight {
  curve: CatmullRomCurve3;
  material: ShaderMaterial;
  plane: Mesh;
  duration: number;
  offset: number;
}

export function createGlobe(opts: GlobeOptions) {
  const { container, canvas, labelLayer, home, places, reducedMotion } = opts;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const CAMERA_Z = 4.1;
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, CAMERA_Z);

  const tilt = new Group();
  const spin = new Group();
  tilt.add(spin);
  scene.add(tilt);

  const baseYaw = -Math.PI / 2 - CENTER.lng * DEG;
  tilt.rotation.x = CENTER.lat * DEG;
  spin.rotation.y = baseYaw;

  // Core sphere with a soft rim
  const core = new Mesh(
    new SphereGeometry(1, 72, 54),
    new ShaderMaterial({
      uniforms: {
        uDeep: { value: new Color('#1d2470') },
        uRim: { value: new Color('#6c5ce7') },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uDeep;
        uniform vec3 uRim;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float fres = 1.0 - max(dot(vNormal, vView), 0.0);
          float light = 0.55 + 0.45 * max(dot(vNormal, normalize(vec3(-0.45, 0.6, 0.65))), 0.0);
          vec3 col = mix(uDeep * light, uRim, pow(fres, 2.6));
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  spin.add(core);

  // Thin atmosphere rim (the wider soft halo is drawn in CSS behind the canvas)
  const atmosphere = new Mesh(
    new SphereGeometry(1.035, 64, 48),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uColor: { value: new Color('#8fa8ff') } },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float fres = 1.0 - max(dot(vNormal, vView), 0.0);
          float i = pow(fres, 3.0);
          gl_FragColor = vec4(uColor * i * 1.25, i);
        }`,
    }),
  );
  tilt.add(atmosphere);

  // Graticule, a nod to the grid lines on the Fly Guide logo globe
  const gridMat = new LineBasicMaterial({ color: 0xc9c8ff, transparent: true, opacity: 0.09, depthWrite: false });
  for (let lat = -60; lat <= 60; lat += 30) {
    const pts: number[] = [];
    for (let lng = 0; lng < 360; lng += 4) {
      const v = toVec(lat, lng, 1.002);
      pts.push(v.x, v.y, v.z);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pts, 3));
    spin.add(new LineLoop(g, gridMat));
  }
  for (let lng = 0; lng < 180; lng += 30) {
    const pts: number[] = [];
    for (let a = 0; a < 360; a += 4) {
      // great circle through both poles at this longitude
      const lat = a <= 180 ? 90 - a : a - 270;
      const l = a <= 180 ? lng : lng + 180;
      const v = toVec(lat, l, 1.002);
      pts.push(v.x, v.y, v.z);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pts, 3));
    spin.add(new LineLoop(g, gridMat));
  }

  // Land dots
  const raw = landPoints as number[];
  const count = raw.length / 2;
  const positions = new Float32Array(count * 3);
  const rand = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const v = toVec(raw[i * 2], raw[i * 2 + 1], 1.004);
    positions.set([v.x, v.y, v.z], i * 3);
    rand[i] = Math.random();
  }
  const dotGeo = new BufferGeometry();
  dotGeo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  dotGeo.setAttribute('aRand', new Float32BufferAttribute(rand, 1));
  const dotMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uSize: { value: 2.2 },
      uPixelRatio: { value: 1 },
      uTime: { value: 0 },
      uColor: { value: new Color('#ecebff') },
    },
    vertexShader: /* glsl */ `
      uniform float uSize;
      uniform float uPixelRatio;
      attribute float aRand;
      varying float vFacing;
      varying float vRand;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * position);
        vFacing = dot(n, normalize(-mv.xyz));
        vRand = aRand;
        gl_PointSize = uSize * uPixelRatio * (0.55 + 0.45 * clamp(vFacing, 0.0, 1.0));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      varying float vFacing;
      varying float vRand;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = 1.0 - smoothstep(0.32, 0.5, d);
        float edge = smoothstep(0.0, 0.45, vFacing);
        float twinkle = 0.72 + 0.28 * sin(uTime * 1.3 + vRand * 6.2831);
        gl_FragColor = vec4(uColor, a * edge * twinkle * 0.9);
      }`,
  });
  spin.add(new Points(dotGeo, dotMat));

  // Markers
  const zAxis = new Vector3(0, 0, 1);
  const pulses: { mesh: Mesh; delay: number }[] = [];
  const labelTargets: { el: HTMLElement; anchor: Mesh; below: boolean }[] = [];

  function addMarker(place: GlobePlace, isHome: boolean) {
    const normal = toVec(place.lat, place.lng).normalize();
    const q = new Quaternion().setFromUnitVectors(zAxis, normal);
    const dot = new Mesh(
      new CircleGeometry(isHome ? 0.02 : 0.012, 24),
      new MeshBasicMaterial({ color: isHome ? ORANGE : 0xffffff, side: DoubleSide }),
    );
    dot.position.copy(normal.clone().multiplyScalar(1.006));
    dot.quaternion.copy(q);
    spin.add(dot);

    const ring = new Mesh(
      new RingGeometry(isHome ? 0.026 : 0.016, isHome ? 0.034 : 0.022, 40),
      new MeshBasicMaterial({ color: isHome ? ORANGE : 0xffffff, transparent: true, depthWrite: false, side: DoubleSide }),
    );
    ring.position.copy(normal.clone().multiplyScalar(1.007));
    ring.quaternion.copy(q);
    spin.add(ring);
    pulses.push({ mesh: ring, delay: Math.random() * 2 });

    if (place.label || isHome) {
      const el = document.createElement('span');
      el.className = ['globe-label', isHome ? 'is-home' : '', place.below ? 'is-below' : ''].filter(Boolean).join(' ');
      el.innerHTML = `<b>${place.code}</b> ${place.name}`;
      labelLayer.appendChild(el);
      labelTargets.push({ el, anchor: dot, below: Boolean(place.below) });
    }
  }

  addMarker(home, true);
  places.forEach((p) => addMarker(p, false));

  // Flight paths
  const homeVec = toVec(home.lat, home.lng);
  const planeGeo = planeGeometry();
  const planeMat = new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide });
  const flights: Flight[] = places.map((p, i) => {
    const target = toVec(p.lat, p.lng);
    const angle = homeVec.angleTo(target);
    const lift = 0.06 + angle * 0.34;
    const pts: Vector3[] = [];
    const N = 48;
    for (let k = 0; k <= N; k++) {
      const t = k / N;
      pts.push(slerp(homeVec, target, t).multiplyScalar(1.006 + lift * Math.sin(Math.PI * t)));
    }
    const curve = new CatmullRomCurve3(pts);
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uHead: { value: reducedMotion ? 1 : 0 },
        uTail: { value: reducedMotion ? 1 : 0.42 },
        uColor: { value: new Color('#ff8a3d') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uHead;
        uniform float uTail;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float d = uHead - vUv.x;
          float trail = d >= 0.0 ? 1.0 - smoothstep(0.0, uTail, d) : 0.0;
          float a = 0.34 + trail * 0.9;
          gl_FragColor = vec4(uColor * (0.75 + trail * 0.6), a);
        }`,
    });
    const tube = new Mesh(new TubeGeometry(curve, 96, 0.0062, 6, false), material);
    spin.add(tube);

    const plane = new Mesh(planeGeo, planeMat);
    plane.visible = false;
    spin.add(plane);

    return { curve, material, plane, duration: 3.2 + angle * 7, offset: i * 1.35 };
  });

  // Plane orientation helpers
  const m4 = new Matrix4();
  const vx = new Vector3();
  const vy = new Vector3();
  const vz = new Vector3();
  function placePlane(f: Flight, t: number) {
    const pos = f.curve.getPointAt(t);
    const tan = f.curve.getTangentAt(t);
    vy.copy(pos).normalize();
    vz.copy(tan).normalize();
    vx.crossVectors(vy, vz).normalize();
    vz.crossVectors(vx, vy).normalize();
    m4.makeBasis(vx, vy, vz);
    f.plane.quaternion.setFromRotationMatrix(m4);
    f.plane.position.copy(pos).multiplyScalar(1.004);
    f.plane.visible = true;
  }


  // Sizing
  let width = 0;
  let height = 0;
  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    const pr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // keep the whole globe in view on tall, narrow containers
    camera.position.z = camera.aspect < 1 ? CAMERA_Z / Math.max(camera.aspect, 0.6) : CAMERA_Z;
    camera.updateProjectionMatrix();
    dotMat.uniforms.uPixelRatio.value = pr;
    dotMat.uniforms.uSize.value = Math.min(3, Math.max(1.5, (Math.min(width, height) / 560) * 2.4));
    container.classList.toggle('is-compact', width < 480);
    if (!running) render(performance.now());
  }

  // Interaction: drag to turn the globe
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velYaw = 0;
  let userYaw = 0;
  let userPitch = 0;
  let lastInteract = -1e9;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velYaw = 0;
    canvas.setPointerCapture(e.pointerId);
    container.classList.add('is-dragging');
    kick();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velYaw = dx * 0.006;
    userYaw += velYaw;
    userPitch = Math.max(-0.55, Math.min(0.55, userPitch + dy * 0.004));
    lastInteract = performance.now();
    kick();
  });
  const endDrag = () => {
    dragging = false;
    container.classList.remove('is-dragging');
    lastInteract = performance.now();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Render loop: runs only while visible
  let running = false;
  let visible = true;
  let raf = 0;
  const start = performance.now();
  const projected = new Vector3();
  const worldNormal = new Vector3();
  const toCam = new Vector3();

  function updateLabels() {
    for (const { el, anchor, below } of labelTargets) {
      anchor.getWorldPosition(projected);
      worldNormal.copy(projected).normalize();
      toCam.copy(camera.position).sub(projected).normalize();
      const facing = worldNormal.dot(toCam);
      projected.project(camera);
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, ${below ? '55%' : '-150%'})`;
      el.style.opacity = facing > 0.25 ? '1' : '0';
    }
  }

  function render(now: number) {
    const t = (now - start) / 1000;
    dotMat.uniforms.uTime.value = reducedMotion ? 0 : t;

    if (!dragging) {
      userYaw += velYaw;
      velYaw *= 0.93;
      if (now - lastInteract > 3500) {
        userYaw *= 0.975;
        userPitch *= 0.975;
      }
    }
    const sway = reducedMotion ? 0 : Math.sin(t * 0.16) * 0.3;
    // The globe also turns as the page scrolls
    spin.rotation.y = baseYaw + sway + userYaw + (reducedMotion ? 0 : window.scrollY * 0.0016);
    tilt.rotation.x = CENTER.lat * DEG + userPitch;

    if (!reducedMotion) {
      for (const f of flights) {
        const cycle = f.duration * 1.55;
        const local = (t - 0.6 - f.offset) % cycle;
        if (t - 0.6 - f.offset < 0) {
          f.material.uniforms.uHead.value = -1;
          f.plane.visible = false;
          continue;
        }
        const head = local / f.duration; // 0..1.55
        f.material.uniforms.uHead.value = head;
        if (head <= 1) {
          const eased = head < 0.5 ? 2 * head * head : 1 - Math.pow(-2 * head + 2, 2) / 2;
          placePlane(f, Math.min(0.999, Math.max(0.001, eased)));
          f.material.uniforms.uHead.value = eased;
        } else {
          f.plane.visible = false;
        }
      }

      for (const p of pulses) {
        const k = ((t + p.delay) % 2.4) / 2.4;
        p.mesh.scale.setScalar(1 + k * 1.8);
        (p.mesh.material as MeshBasicMaterial).opacity = 1 - k;
      }
    }

    renderer.render(scene, camera);
    updateLabels();
  }

  function loop(now: number) {
    render(now);
    const settling = Math.abs(velYaw) > 0.0001 || Math.abs(userYaw) > 0.001 || Math.abs(userPitch) > 0.001;
    if (visible && !document.hidden && (!reducedMotion || dragging || settling)) {
      raf = requestAnimationFrame(loop);
    } else {
      running = false;
    }
  }

  function kick() {
    if (running) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }

  // Re-render on scroll so the scroll-linked turn stays smooth (also with reduced motion off)
  window.addEventListener('scroll', () => visible && kick(), { passive: true });

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    },
    { rootMargin: '80px' },
  );
  io.observe(container);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) kick();
  });

  const ro = new ResizeObserver(() => resize());
  ro.observe(container);
  resize();
  render(performance.now());
  kick();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      renderer.dispose();
    },
  };
}
