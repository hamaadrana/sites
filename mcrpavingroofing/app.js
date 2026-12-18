import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447405171517';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Richard, I found Manchester Paving & Roofing on Google. I'd like a priced quote for ${job}${pc ? ` in ${pc}` : ''}. When could you come and look?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 32, shadows: true,
  poses: phone ? {
    hero: { a: .55, r: 36, y: 14, ty: 7, ox: 0 }, build: { a: .35, r: 34, y: 18, ty: 7, ox: 0 }, jobs: { a: -.5, r: 34, y: 12, ty: 7, ox: 0 }, reviews: { a: 1, r: 32, y: 9, ty: 6, ox: 0 }, quote: { a: .2, r: 34, y: 20, ty: 8, ox: 0 }
  } : {
    hero: { a: .55, r: 30, y: 10, ty: 3, ox: -7 }, build: { a: .3, r: 27, y: 15, ty: 2, ox: -7 }, jobs: { a: -.5, r: 28, y: 9, ty: 3, ox: 7 }, reviews: { a: 1, r: 26, y: 6, ty: 3, ox: -7 }, quote: { a: .2, r: 26, y: 14, ty: 2, ox: 7 }
  },
  studio: { bg: 0xf5f0e4, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xfff0d0, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0xf5f0e4); scene.fog = new T.Fog(0xf5f0e4, 40, 90);
  scene.add(new T.HemisphereLight(0xffffff, 0x77806f, 1.1));
  const sun = new T.DirectionalLight(0xfff0d6, 2.6); sun.position.set(-10, 18, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 }); sun.shadow.bias = -.0004; scene.add(sun);
  const brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#d5cabb'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${10 + rr(-5, 5)},${50 + rr(-8, 8)}%,${34 + rr(-6, 6)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(3, 1.8);
  const wallM = std(0xffffff, { map: brick, roughness: .95 });
  const HW = 12, HD = 7, HH = 5.6;
  const body = new T.Mesh(new T.BoxGeometry(HW, HH, HD), wallM); body.position.y = HH / 2; body.castShadow = body.receiveShadow = true; scene.add(body);
  const gs = new T.Shape([new T.Vector2(-HD / 2, 0), new T.Vector2(HD / 2, 0), new T.Vector2(0, 3.4)]);
  const gab = new T.ExtrudeGeometry(gs, { depth: HW - .02, bevelEnabled: false }); gab.translate(0, 0, -(HW - .02) / 2); gab.rotateY(PI / 2);
  const attic = new T.Mesh(gab, std(0x3a2a22)); attic.position.y = HH; scene.add(attic);
  // windows, doors, a white party line between the two halves
  const white = std(0xf7f7f2), glass = std(0x26323e, { roughness: .1, metalness: .3 });
  for (const s of [-1, 1]) {
    for (const [x, y, w, h] of [[s * 4, 1.5, 2.2, 1.6], [s * 4, 4, 2, 1.4], [s * 1.6, 4, 1, 1.4]]) { const f = new T.Mesh(new T.BoxGeometry(w + .2, h + .2, .12), white); f.position.set(x, y, HD / 2 + .02); scene.add(f); const g = new T.Mesh(new T.BoxGeometry(w, h, .14), glass); g.position.copy(f.position); scene.add(g); }
    const d = new T.Mesh(new T.BoxGeometry(1.1, 2.2, .12), std(s < 0 ? 0x0e3b2e : 0x1d1d1d)); d.position.set(s * 1.6, 1.1, HD / 2 + .02); scene.add(d);
    const canopy = new T.Mesh(new T.BoxGeometry(1.6, .12, .7), white); canopy.position.set(s * 1.6, 2.4, HD / 2 + .35); scene.add(canopy);
  }
  // roof tiles drop in row by row
  const slope = Math.atan2(3.4, HD / 2), run = Math.hypot(3.4, HD / 2), ROWS = 13, COLS = 30, N = ROWS * COLS * 2;
  const tiles = new T.InstancedMesh(new T.BoxGeometry(.42, .05, .5), std(0xffffff, { roughness: .7 }), N); tiles.castShadow = true; scene.add(tiles);
  const home = [], M = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), c = new T.Color(); let k = 0;
  for (const s of [1, -1]) for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) {
    const d = r * (run + .4) / ROWS - .2; const p = new T.Vector3(-HW / 2 - .3 + i * .43 + (r % 2) * .21, HH + d * Math.sin(slope) + .1, s * (HD / 2 + .2 - d * Math.cos(slope)));
    home.push({ p, e: new T.Euler(s * slope, 0, rr(-.01, .01)), d: r / ROWS * .6 + i / COLS * .4 * (s > 0 ? 1 : .8) + (s < 0 ? .05 : 0) });
    tiles.setColorAt(k++, c.set('#3d4148').offsetHSL(0, 0, rr(-.04, .04)));
  }
  const batM = std(0xb89463);
  for (const s of [1, -1]) for (let j = 0; j < 9; j++) { const t = j / 8, b = new T.Mesh(new T.BoxGeometry(HW + .6, .05, .07), batM); b.position.set(0, HH + t * 3.3 + .04, s * (HD / 2 - t * HD / 2 + .05)); scene.add(b); }
  // driveway: herringbone block paving
  const cell = .24, X0 = -5.5, X1 = 5.5, Z0 = HD / 2 + .6, Z1 = HD / 2 + 9;
  const pav = [];
  for (let s = -12; s < 40; s++) for (let t = -4; t < 40; t++) {
    const H = [t + 4 * s + 1, t + .5, 0], V = [t + 4 * s + .5, t + 2, 1];
    for (const [cx, cy, rot] of [H, V]) { const x = X0 + cx * cell, z = Z0 + cy * cell; if (x > X0 + .25 && x < X1 - .25 && z > Z0 + .25 && z < Z1 - .25) pav.push({ x, z, rot }); }
  }
  const pavers = new T.InstancedMesh(new T.BoxGeometry(cell * 2 - .025, .12, cell - .025), std(0xffffff, { roughness: .85 }), pav.length); pavers.receiveShadow = true; scene.add(pavers);
  pav.forEach((p, i) => pavers.setColorAt(i, c.set(['#7d3a2a', '#5c2f25', '#8f4a33', '#4a4440'][(i * 7) % 4]).offsetHSL(0, rr(-.05, .05), rr(-.04, .04))));
  const sand = new T.Mesh(new T.PlaneGeometry(X1 - X0, Z1 - Z0), std(0xcdb48a, { roughness: 1 })); sand.rotation.x = -PI / 2; sand.position.set(0, .02, (Z0 + Z1) / 2); sand.receiveShadow = true; scene.add(sand);
  const kerbM = std(0x9a958c);
  for (const x of [X0, X1]) { const kb = new T.Mesh(new T.BoxGeometry(.25, .2, Z1 - Z0), kerbM); kb.position.set(x, .1, (Z0 + Z1) / 2); scene.add(kb); }
  const lawn = new T.Mesh(new T.PlaneGeometry(300, 300), std(0x7d9a5e, { roughness: 1 })); lawn.rotation.x = -PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  const pave2 = new T.Mesh(new T.BoxGeometry(90, .1, 3), std(0xb5b0a6)); pave2.position.set(0, .05, Z1 + 1.5); scene.add(pave2);
  // inspection scan line
  const scan = new T.Mesh(new T.PlaneGeometry(HW + 2, .08), new T.MeshBasicMaterial({ color: 0xe8c15a, transparent: true, opacity: .9, side: T.DoubleSide })); scene.add(scan);

  const steps = [
    [0, 'Step 1 · Inspection', 'We look first, then price it line by line.', 'Richard gets on the roof, checks the drive, and sends you a breakdown: materials, labour, skip, scaffold. No surprises later.'],
    [.25, 'Step 2 · The roof', 'New felt, battens and tiles, row by row.', 'Old roof stripped, timbers checked, breathable membrane down, new battens and tiles. Ridge and verges bedded and pointed.'],
    [.6, 'Step 3 · The drive', 'Dug out, levelled, laid in herringbone.', 'Proper sub-base, drainage, kerbs, then the blocks. Herringbone locks together, so it doesn\'t creep under the car.'],
    [.92, 'Done', 'Top to bottom, one team.', 'You deal with one person from quote to clean-up.']
  ];
  const lbl = document.getElementById('lbl'), ttl = document.getElementById('ttl'), txt = document.getElementById('txt'); let cur = -1;
  S.run(dt => {
    const p = clamp(S.progress('build') * 1.2 - .05);
    const st = steps.reduce((a, s, i) => p >= s[0] ? i : a, 0); if (st !== cur) { cur = st; [, lbl.textContent, ttl.textContent, txt.textContent] = steps[st]; }
    const rp = clamp((p - .22) / .38), dp = clamp((p - .58) / .34);
    const roofDone = scrollY > 50 && S.progress('build') < -0.4 ? 0 : rp;
    for (let i = 0; i < N; i++) { const h = home[i], t = ease(clamp((roofDone - h.d) / .25)); v.copy(h.p); v.y += (1 - t) * 6; q.setFromEuler(h.e); M.compose(v, q, t < .01 ? new T.Vector3(0, 0, 0) : one); tiles.setMatrixAt(i, M); }
    tiles.instanceMatrix.needsUpdate = true;
    pav.forEach((pp, i) => { const w = ((pp.x - X0) / (X1 - X0) + (pp.z - Z0) / (Z1 - Z0)) / 2; const t = ease(clamp((dp - w * .8) / .2)); v.set(pp.x, .08 + (1 - t) * 3, pp.z); q.setFromEuler(new T.Euler(0, pp.rot ? PI / 2 : 0, 0)); M.compose(v, q, t < .01 ? new T.Vector3(0, 0, 0) : one); pavers.setMatrixAt(i, M); });
    pavers.instanceMatrix.needsUpdate = true;
    const sp = clamp(p / .22); scan.visible = p > 0 && p < .24; scan.position.set(0, HH + sp * 3.6, HD / 2 * (1 - sp) + .4); scan.rotation.x = -slope;
    const a = S.p.a + S.eye.x * .12, ox = S.p.ox;
    cam.position.set(Math.sin(a) * S.p.r + ox * Math.cos(a), S.p.y + S.eye.y, Math.cos(a) * S.p.r - ox * Math.sin(a) + 4);
    cam.lookAt(ox * Math.cos(a), S.p.ty, -ox * Math.sin(a) + 4);
  });
}
