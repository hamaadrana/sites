import * as T from 'three';
import { mergeGeometries } from './BufferGeometryUtils.js';
export { T };
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const phone = matchMedia('(max-width:760px)').matches;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = t => t * t * (3 - 2 * t);
export const damp = (a, b, k, dt) => lerp(a, b, still ? 1 : 1 - Math.exp(-dt * k));
export const PI = Math.PI;
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const rr = (a, b) => a + rnd() * (b - a);
export const join = l => { const g = mergeGeometries(l.map(g => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; })); return g; };
export const std = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .6, envMapIntensity: .6, ...o });
export function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export const wa = (phoneNo, text) => `https://wa.me/${phoneNo}?text=${encodeURIComponent(text)}`;

// One fixed canvas behind the page. `poses` gives each section (data-key) its numbers, blended as you scroll.
export function stage({ poses, fov = 30, studio, alpha = false, onFrame, shadows = false }) {
  const canvas = document.getElementById('scene'), sections = [...document.querySelectorAll('section[data-key]')];
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('flat'); return null; }
  renderer.toneMapping = T.NeutralToneMapping; if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, .1, 200);
  if (studio) {
    const s = new T.Scene(); s.background = new T.Color(studio.bg);
    for (const [c, i, p, w, h] of studio.lights) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); }
    const p = new T.PMREMGenerator(renderer); scene.environment = p.fromScene(s, .02).texture; p.dispose();
  }
  let stops = [];
  const measure = () => { stops = sections.map(s => ({ k: s.dataset.key, a: s.offsetTop, h: s.offsetHeight })); };
  const S = { scene, cam, renderer, canvas, aim: { x: 0, y: 0 }, eye: { x: 0, y: 0 }, t: 0, p: {}, px: { x: innerWidth / 2, y: innerHeight / 2 }, stops: () => stops, moved: 0 };
  function size() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.6)); renderer.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); measure(); S.onSize?.();
  }
  let lw = innerWidth; addEventListener('resize', () => { if (phone && innerWidth === lw) return measure(); lw = innerWidth; size(); });
  document.fonts?.ready.then(measure); addEventListener('load', measure);
  addEventListener('pointermove', e => { S.aim.x = e.clientX / innerWidth * 2 - 1; S.aim.y = 1 - e.clientY / innerHeight * 2; S.px = { x: e.clientX, y: e.clientY }; S.moved = performance.now(); }, { passive: true });
  let pos = scrollY, last = performance.now();
  const find = y => {
    const c = y + innerHeight * .5;
    for (let i = 0; i < stops.length - 1; i++) { const e = stops[i + 1].a, b = innerHeight * .36; if (c < e + b) return [stops[i].k, stops[i + 1].k, ease(clamp((c - e + b) / (2 * b)))]; }
    const k = stops.at(-1).k; return [k, k, 0];
  };
  S.w = n => (S.a === n ? 1 - S.k : 0) + (S.b === n && S.a !== n ? S.k : 0);
  S.progress = n => { const s = stops.find(s => s.k === n); return clamp((pos + innerHeight * .5 - s.a) / s.h, -1, 2); };
  // Drag on the canvas. Vertical swipes still scroll the page on touch screens.
  S.drag = fn => {
    let held = null; canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', e => { held = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); S.held = true; fn({ dx: 0, dy: 0, x: e.clientX, y: e.clientY, start: true }); });
    canvas.addEventListener('pointermove', e => { if (!held) return; fn({ dx: e.clientX - held.x, dy: e.clientY - held.y, x: e.clientX, y: e.clientY }); held = { x: e.clientX, y: e.clientY }; });
    const up = () => { held = null; S.held = false; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  };
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  S.hit = (x, y, obj) => { v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(v2, cam); return ray.intersectObject(obj, true)[0]; };
  S.run = fn => {
    size();
    const loop = now => {
      requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000); last = now; if (document.hidden) return; if (!still) S.t += dt;
      pos = damp(pos, scrollY, 7, dt); [S.a, S.b, S.k] = find(pos);
      const A = poses[S.a], B = poses[S.b]; for (const n in A) S.p[n] = lerp(A[n], B[n] ?? A[n], S.k);
      S.eye.x = damp(S.eye.x, S.aim.x, 5, dt); S.eye.y = damp(S.eye.y, S.aim.y, 5, dt);
      fn(dt); renderer.render(scene, cam);
      if (!document.body.classList.contains('ready')) document.body.classList.add('ready');
    };
    requestAnimationFrame(loop);
  };
  return S;
}
