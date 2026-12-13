import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, join, std, tex, wa } from '../vendor/kit.js';

const form = document.getElementById('form');
function write() { const f = new FormData(form); document.getElementById('send').href = wa('962798820522', `Hi Afanin, I'd like to book a session to ${f.get('what')}, ${f.get('when')}. It's for ${f.get('who')}. What times do you have?`); }
form.addEventListener('change', write); form.addEventListener('submit', e => e.preventDefault()); write();
let paint = '#2342c4'; const pots = [...document.querySelectorAll('.pots button')];
pots.forEach(b => { b.style.setProperty('--c', b.dataset.c); b.addEventListener('click', () => { paint = b.dataset.c; pots.forEach(x => x.setAttribute('aria-pressed', x === b)); }); });

const S = stage({
  fov: 28,
  poses: phone ? {
    hero: { x: 0, y: -1.2, z: 18, shelf: 0, fired: 0, tilt: .2 }, paint: { x: 0, y: -.85, z: 15.5, shelf: 0, fired: 1, tilt: .12 }, say: { x: 0, y: -1.3, z: 19, shelf: 1, fired: 1, tilt: .1 },
    book: { x: 0, y: -4.9, z: 29, shelf: 1, fired: 1, tilt: .1 }, visit: { x: 0, y: -1.1, z: 17, shelf: 0, fired: 1, tilt: .2 }
  } : {
    hero: { x: -2, y: .75, z: 10, shelf: 0, fired: 0, tilt: .2 }, paint: { x: 2.1, y: .9, z: 9.9, shelf: 0, fired: 1, tilt: .1 }, say: { x: -2.3, y: 1, z: 12.5, shelf: 1, fired: 1, tilt: .08 },
    book: { x: 2.6, y: 1, z: 12.5, shelf: 1, fired: 1, tilt: .08 }, visit: { x: -2.1, y: .8, z: 10.5, shelf: 0, fired: 1, tilt: .2 }
  },
  studio: { bg: 0xdfe6ee, lights: [[0xffffff, 6, [-5, 4, 4], 3, 6], [0xffffff, 3, [0, 7, 0], 6, 6], [0xffe2c4, 2, [6, 1, 2], 2, 5], [0x70808f, .5, [0, -5, 0], 10, 10]] }, shadows: true
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#eef1f4');
  scene.add(new T.HemisphereLight(0xffffff, 0xb9c2cf, 1.25));
  const sun = new T.DirectionalLight(0xfff3e0, 2.5); sun.position.set(-5, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4 }); sun.shadow.radius = 6; sun.shadow.bias = -.002; scene.add(sun);

  // The pot is a list of widths from foot to rim. Dragging changes the width where you touch.
  const ROWS = 44, SEG = phone ? 56 : 80, WALL = .085;
  const lump = i => .95 * Math.sqrt(Math.max(.02, 1 - Math.pow(i * .96, 2.6))), vase = i => .56 + .62 * Math.sin(Math.pow(i, .82) * PI * .95) ** 1.3 * (1 - i * .2) - .1 * i + .34 * Math.max(0, i - .83) * 3;
  const want = [...Array(ROWS + 1)].map((_, i) => vase(i / ROWS)), now = want.map((_, i) => lump(i / ROWS)); let tall = 1.05, tallGoal = 2.45, hollow = 0;
  const PTS = ROWS * 2 + 3, pos = new Float32Array((PTS) * (SEG + 1) * 3), nor = new Float32Array(pos.length), uv = new Float32Array((PTS) * (SEG + 1) * 2), idx = [];
  for (let r = 0; r < PTS - 1; r++) for (let s = 0; s < SEG; s++) { const a = r * (SEG + 1) + s, b = a + SEG + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (let r = 0; r < PTS; r++) for (let s = 0; s <= SEG; s++) { const k = (r * (SEG + 1) + s) * 2; uv[k] = s / SEG; uv[k + 1] = r === 0 ? .001 : r <= ROWS + 1 ? clamp((r - 1) / ROWS, .002, .998) : .999; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.boundingSphere = new T.Sphere(new T.Vector3(0, 1.5, 0), 5); geo.boundingBox = new T.Box3(new T.Vector3(-3, -1, -3), new T.Vector3(3, 5, 3));
  const cs = [...Array(SEG + 1)].map((_, s) => [Math.cos(s / SEG * 2 * PI), Math.sin(s / SEG * 2 * PI)]), X = new Float32Array(PTS), Y = new Float32Array(PTS);
  function shape() {
    X[0] = 0; Y[0] = 0;
    for (let i = 0; i <= ROWS; i++) { const ring = Math.sin(i * 1.55) * .011 * (1 - fired * .75); X[i + 1] = now[i] + ring; Y[i + 1] = i / ROWS * tall; }
    for (let i = 0; i <= ROWS; i++) { const j = ROWS - i, deep = Math.max(.1, tall * (1 - hollow)); X[ROWS + 2 + i] = i === ROWS ? 0 : Math.max(0, now[j] - WALL); Y[ROWS + 2 + i] = Math.max(deep, j / ROWS * tall) + (i === 0 ? .012 : 0); }
    for (let r = 0; r < PTS; r++) {
      const a = Math.max(0, r - 1), b = Math.min(PTS - 1, r + 1); let nx = Y[b] - Y[a], ny = X[a] - X[b]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      for (let s = 0; s <= SEG; s++) { const k = (r * (SEG + 1) + s) * 3, [c, n] = cs[s]; pos[k] = c * X[r]; pos[k + 1] = Y[r]; pos[k + 2] = n * X[r]; nor[k] = c * nx; nor[k + 1] = ny; nor[k + 2] = n * nx; }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  }
  let fired = 0;
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const g = cv.getContext('2d'), map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.wrapS = T.RepeatWrapping; map.anisotropy = 8;
  const CLAY = new T.Color('#9a6a50'), GLAZE = new T.Color('#f7f5ee');
  const clean = () => { g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(0, 0, 2048, 1024); map.needsUpdate = true; };
  function brush(u, v, size, color = paint) { const x = ((u % 1) + 1) % 1 * 2048, y = (1 - v) * 1024; g.fillStyle = color; g.globalAlpha = .92; for (const o of [-2048, 0, 2048]) { g.beginPath(); g.ellipse(x + o, y, size * .82, size, 0, 0, 7); g.fill(); } map.needsUpdate = true; }
  function decorate() { // a first coat, so the pot isn't blank
    for (let i = 0; i <= 220; i++) { const u = i / 220; brush(u, .9, 7, '#2342c4'); brush(u, .62 + Math.sin(u * PI * 16) * .035, 9, '#2342c4'); brush(u, .12, 7, '#2342c4'); }
    for (let i = 0; i < 8; i++) { const u = (i + .5) / 8; for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; for (let m = 2; m < 9; m++) brush(u + Math.cos(a) * m * .0035, .38 + Math.sin(a) * m * .0085, 10 - m * .7, '#2342c4'); } brush(u, .38, 9, '#f0b91e'); }
  }
  clean();
  const skin = new T.MeshPhysicalMaterial({ map, color: CLAY.clone(), roughness: .45, clearcoat: .5, clearcoatRoughness: .25, envMapIntensity: .7, side: T.DoubleSide });
  const turn = new T.Group(); scene.add(turn); const pot = new T.Mesh(geo, skin); pot.castShadow = pot.receiveShadow = true; pot.frustumCulled = false; turn.add(pot);

  // Wheel
  const wheel = new T.Group(); scene.add(wheel);
  const head = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, .12, 64).translate(0, -.07, 0), std(0x8d97a3, { metalness: .85, roughness: .38, envMapIntensity: 1 })); head.receiveShadow = true; turn.add(head);
  for (const r of [.7, 1.05, 1.4]) { const t = new T.Mesh(new T.TorusGeometry(r, .008, 6, 64).rotateX(PI / 2).translate(0, -.008, 0), std(0x5d6670)); turn.add(t); }
  const splat = new T.Mesh(join([...Array(11)].map(() => { const r = rr(.05, .15), a = rr(0, 6.3), d = rr(1.25, 1.62); return new T.SphereGeometry(r, 10, 8).scale(1, .22, 1).translate(Math.cos(a) * d, 0, Math.sin(a) * d); })), std(0x9a6a50, { roughness: .4 })); turn.add(splat);
  const P = (a) => a.map(p => new T.Vector2(...p));
  const pan = new T.Mesh(new T.LatheGeometry(P([[.2, -.55], [2.35, -.55], [2.5, -.45], [2.52, .12], [2.44, .12], [2.4, -.42], [.2, -.45]]), 64), std(0x2342c4, { roughness: .5, clearcoat: .4, side: T.DoubleSide })); pan.receiveShadow = true; wheel.add(pan);
  wheel.add(new T.Mesh(new T.CylinderGeometry(.5, .7, 4, 32).translate(0, -2.5, 0), std(0xcfd6dd)));

  // The shelf of finished pieces
  const shelf = new T.Group(); scene.add(shelf); const board = new T.Mesh(new T.BoxGeometry(26, .16, 2.3), std(0xd9b88f, { roughness: .8 })); board.position.y = -.09; board.receiveShadow = true; shelf.add(board);
  const pieces = [['#1f8a63', [[0, 0], [.5, 0], [.9, .5], [.95, 1], [.7, 1.3], [.62, 1.3], [.85, 1], [.8, .5], [0, .1]]], ['#f7f5ee', [[0, 0], [.4, 0], [.55, .3], [.3, 1.2], [.28, 1.9], [.42, 2.1], [.36, 2.1], [.2, 1.9], [.2, 1.2], [0, .2]]], ['#f0b91e', [[0, 0], [.55, 0], [.62, .1], [.62, 1.05], [.55, 1.05], [.55, .15], [0, .12]]], ['#2342c4', [[0, 0], [.35, 0], [1.15, .55], [1.2, .62], [1.1, .6], [.3, .1], [0, .1]]], ['#d6452f', [[0, 0], [.45, 0], [.8, .6], [.6, 1.3], [.3, 1.6], [.36, 1.8], [.28, 1.8], [.22, 1.6], [.5, 1.3], [0, .2]]], ['#9a6a50', [[0, 0], [.6, 0], [.75, .5], [.7, .9], [.62, .9], [.65, .5], [0, .1]]]];
  const row = [];
  pieces.forEach(([c, pts], i) => { const curve = new T.SplineCurve(P(pts)).getPoints(70); curve.forEach(v => { v.x = Math.max(0, v.x); }); const band = tex(512, 256, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); q.strokeStyle = c === '#f7f5ee' ? '#2342c4' : '#f7f5ee'; q.lineWidth = 9; for (let k = 0; k < 8; k++) { q.beginPath(); for (let x = 0; x <= w; x += 8) q.lineTo(x, h * .36 + Math.sin(x / w * PI * 12 + k) * (i % 2 ? 12 : 4) + (k % 2) * 22); q.stroke(); } });
    const m = new T.Mesh(new T.LatheGeometry(curve, 56), new T.MeshPhysicalMaterial({ map: band, roughness: .28, clearcoat: .8, envMapIntensity: .8, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; shelf.add(m); row.push({ m, x: [-2.4, -4.5, 2.3, 4.6, -6.6, 6.9][i] * (phone ? .86 : 1) }); });

  document.getElementById('again').addEventListener('click', () => { want.forEach((_, i) => { want[i] = lump(i / ROWS); now[i] = lump(i / ROWS) * .9; }); tall = .9; tallGoal = 1.7; hollow = 0; seen = S.t; for (let i = 0; i <= ROWS; i++) want[i] = .78 - .04 * Math.cos(i / ROWS * 6); });
  document.getElementById('wipe').addEventListener('click', clean);
  let seen = 0, dragging = false, lastUV = null, done = false, spin = 0, speed = 3; const inv = new T.Vector3(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0), ray = new T.Raycaster();
  function pull(e) {
    ray.setFromCamera(new T.Vector2(e.x / innerWidth * 2 - 1, 1 - e.y / innerHeight * 2), cam); if (!ray.ray.intersectPlane(plane, inv)) return;
    const y = inv.y / tallGoal; if (y < -.12 || y > 1.2) return; const at = clamp(y) * ROWS, r = clamp(Math.abs(inv.x), .2, 1.62);
    for (let i = 0; i <= ROWS; i++) { const d = (i - at) / 5.2, f = Math.exp(-d * d); want[i] = clamp(lerp(want[i], r, f * .32), .2, 1.62); }
    if (y > .9 && e.dy) tallGoal = clamp(tallGoal - e.dy * .008, 1.2, 3);
  }
  S.drag(e => {
    if (S.w('paint') > .5 || S.w('say') > .5) {
      const h = S.hit(e.x, e.y, pot); if (!h?.uv) { lastUV = null; return; }
      const b = h.uv; if (e.start) lastUV = null; const a = lastUV || b; let du = b.x - a.x; if (du > .5) du -= 1; if (du < -.5) du += 1; const n = Math.max(1, Math.ceil(Math.hypot(du * 300, (b.y - a.y) * 150))); for (let i = 1; i <= n; i++) brush(a.x + du * i / n, a.y + (b.y - a.y) * i / n, 13); lastUV = { x: b.x, y: b.y }; dragging = { x: e.x, y: e.y };
    } else if (S.w('hero') > .5) { pull(e); dragging = { x: e.x, y: e.y, dy: 0 }; }
  });
  S.canvas.style.cursor = 'grab';

  S.run(dt => {
    fired = S.p.fired; const wide = phone ? 1 : clamp(cam.aspect / 1.68, .72, 1.12);
    cam.position.set(S.p.x * wide + S.eye.x * .12, S.p.y + S.p.tilt * S.p.z * .8, S.p.z); cam.rotation.set(-S.p.tilt * .72, 0, 0);
    if (!done && fired > .5) { done = true; decorate(); }
    if (!S.held) { dragging = false; lastUV = null; } else if (dragging && S.w('hero') > .5) pull(dragging);
    else if (dragging && S.w('paint') > .5) { const h = S.hit(dragging.x, dragging.y, pot); if (h?.uv) { if (lastUV) { let du = h.uv.x - lastUV.x; if (du > .5) du -= 1; if (du < -.5) du += 1; const n = Math.max(1, Math.ceil(Math.abs(du) * 300)); for (let i = 1; i <= n; i++) brush(lastUV.x + du * i / n, lerp(lastUV.y, h.uv.y, i / n), 13); } lastUV = { x: h.uv.x, y: h.uv.y }; } }
    const age = S.t - seen, up = still ? 1 : ease(clamp((age - .5) / 2.4)); tall = damp(tall, tallGoal * (still ? 1 : lerp(.45, 1, up)), 4, dt); hollow = damp(hollow, up > .3 ? .93 : 0, 1.6, dt);
    for (let i = 0; i <= ROWS; i++) now[i] = damp(now[i], lerp(lump(i / ROWS), want[i], Math.max(up, S.held ? 1 : 0)), S.held ? 9 : 4, dt);
    const sh = []; for (let i = 0; i <= ROWS; i++) sh[i] = (now[Math.max(0, i - 1)] + now[i] * 2 + now[Math.min(ROWS, i + 1)]) / 4; for (let i = 0; i <= ROWS; i++) now[i] = sh[i];
    shape();
    speed = damp(speed, S.w('hero') > .5 ? 5.2 : S.w('paint') > .5 ? (S.held ? 1 : .45) : .18, 2, dt); spin += still ? 0 : dt * speed; turn.rotation.y = spin; if (!S.held && S.w('hero') > .4) turn.position.x = Math.sin(spin * 1) * .008;
    skin.color.copy(CLAY).lerp(GLAZE, fired); skin.roughness = lerp(.38, .2, fired); skin.clearcoat = lerp(.5, 1, fired);
    const k = ease(S.p.shelf); wheel.position.y = -k * 14; head.position.y = splat.position.y = -k * 14; turn.children.forEach(c => { if (c !== pot && c !== head && c !== splat) c.position.y = -k * 14; }); wheel.visible = k < .99;
    shelf.visible = k > .01; shelf.position.y = -(1 - k) * 4; row.forEach((q, i) => { q.m.position.x = q.x + Math.sign(q.x) * (1 - k) * (6 + i); q.m.rotation.y = S.t * .06 + i; const hide = phone ? 0 : q.x < -3 ? S.w('say') + S.w('hero') + S.w('paint') : q.x > 3 ? S.w('book') + S.w('visit') : 0; q.m.scale.setScalar(Math.max(.001, 1 - ease(clamp(hide * 1.4)))); });
  });
}
