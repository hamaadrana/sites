import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447572133999';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Michael, I found Leicestershire Roofing Services on Google. I've got ${job}${pc ? ` (postcode ${pc})` : ''}. Could you come and take a look?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { a: .7, r: 26, y: 10, tx: 0, ty: -1.5 }, layers: { a: .8, r: 32, y: 10, tx: 0, ty: 5.5 }, jobs: { a: -.6, r: 24, y: 12, tx: 0, ty: -1 }, reviews: { a: 2.2, r: 26, y: 4, tx: 0, ty: -1 }, quote: { a: .2, r: 26, y: 14, tx: 0, ty: -2 }
  } : {
    hero: { a: .7, r: 23, y: 8, tx: -5.5, ty: -.8 }, layers: { a: .8, r: 27, y: 9, tx: 5, ty: 2.6 }, jobs: { a: -.6, r: 19, y: 9, tx: -5, ty: 0 }, reviews: { a: 2.2, r: 20, y: 4, tx: 5, ty: 0 }, quote: { a: .2, r: 20, y: 11, tx: -5.5, ty: 0 }
  },
  studio: { bg: 0x121614, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xc6f432, .8, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0x121614); scene.fog = new T.Fog(0x121614, 26, 60);
  scene.add(new T.HemisphereLight(0xdfe8dc, 0x1a1f1c, 1.1));
  const key = new T.DirectionalLight(0xffffff, 2.4); key.position.set(-6, 12, 8); scene.add(key);
  const rim = new T.DirectionalLight(0xc6f432, 1.2); rim.position.set(8, 4, -8); scene.add(rim);

  // a cut-away chunk of pitched roof, layers stacked along its normal
  const roof = new T.Group(); roof.rotation.x = .5; scene.add(roof);
  const Wd = 7, Ln = 6.4;
  const layers = [];
  const mk = (mat) => { const g = new T.Group(); roof.add(g); layers.push({ g, mat }); return g; };
  // 0 tiles
  const tileM = std(0x9b4a33, { roughness: .7 }); const tilesG = mk(tileM);
  const tg = new T.BoxGeometry(.48, .06, .62); tg.translate(0, 0, .2);
  const rows = 11, cols = 14, tiles = new T.InstancedMesh(tg, tileM, rows * cols); tilesG.add(tiles);
  const M = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(1, 1, 1), c = new T.Color(), e = new T.Euler();
  const slipped = new Set([3 * cols + 6, 3 * cols + 7, 6 * cols + 3]);
  let k = 0; for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { v.set(-Wd / 2 + .25 + i * .5 + (r % 2) * .25 - .12, .32, Ln / 2 - .4 - r * .56); e.set(-.08, 0, slipped.has(k) ? .25 : rr(-.015, .015)); if (slipped.has(k)) v.y += .1; q.setFromEuler(e); M.compose(v, q, sc); tiles.setMatrixAt(k, M); tiles.setColorAt(k, c.set(slipped.has(k) ? '#c1663f' : '#9b4a33').offsetHSL(0, rr(-.05, .05), rr(-.06, .04))); k++; }
  // 1 battens
  const batM = std(0xc49a62, { roughness: .85 }); const batG = mk(batM);
  for (let r = 0; r < rows; r++) { const b = new T.Mesh(new T.BoxGeometry(Wd, .08, .12), batM); b.position.set(0, .2, Ln / 2 - .35 - r * .56); batG.add(b); }
  for (let i = 0; i < 6; i++) { const cb = new T.Mesh(new T.BoxGeometry(.1, .06, Ln), batM); cb.position.set(-Wd / 2 + .4 + i * (Wd - .8) / 5, .12, 0); batG.add(cb); }
  // 2 membrane
  const memM = std(0x3a6f8c, { roughness: .55, side: T.DoubleSide, transparent: true, opacity: .95 }); const memG = mk(memM);
  const mg = new T.PlaneGeometry(Wd, Ln, 40, 30); mg.rotateX(-PI / 2); const mp = mg.attributes.position; for (let i = 0; i < mp.count; i++) mp.setY(i, Math.sin(mp.getX(i) * 2.2) * .02 + Math.sin(mp.getZ(i) * 3) * .015); mg.computeVertexNormals();
  memG.add(new T.Mesh(mg, memM));
  // 3 insulation
  const insM = std(0xe3c55a, { roughness: 1 }); const insG = mk(insM);
  const ig = new T.BoxGeometry(Wd - .2, .35, Ln - .2, 30, 2, 26); const ip = ig.attributes.position; for (let i = 0; i < ip.count; i++) if (ip.getY(i) > 0) ip.setY(i, ip.getY(i) + Math.sin(ip.getX(i) * 5) * Math.sin(ip.getZ(i) * 4) * .05); ig.computeVertexNormals();
  const ins = new T.Mesh(ig, insM); ins.position.y = -.25; insG.add(ins);
  // 4 rafters
  const rafM = std(0xb98856, { roughness: .8 }); const rafG = mk(rafM);
  for (let i = 0; i < 6; i++) { const r = new T.Mesh(new T.BoxGeometry(.22, .5, Ln + .6), rafM); r.position.set(-Wd / 2 + .35 + i * (Wd - .7) / 5, -.55, 0); rafG.add(r); }
  const plate = new T.Mesh(new T.BoxGeometry(Wd + .4, .25, .3), rafM); plate.position.set(0, -.75, Ln / 2 + .1); rafG.add(plate);

  // drip from the slipped tiles (where the leak starts)
  const DN = 40, dp = new Float32Array(DN * 3), dd = []; for (let i = 0; i < DN; i++) dd.push({ y: rr(-6, 0), s: rr(2, 4) });
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  const drips = new T.Points(dg, new T.PointsMaterial({ color: 0x8fd3ff, size: .12, transparent: true, opacity: .9 })); roof.add(drips);

  // a faint grid floor for the "inspection" feel
  const grid = new T.GridHelper(60, 60, 0x2b332e, 0x1f2622); grid.position.y = -6; scene.add(grid);

  const items = [...document.querySelectorAll('#list li')]; let on = -1;
  const glow = new T.Color(0xc6f432);
  const base = layers.map(l => l.mat.emissive ? l.mat.emissive.clone() : null);
  S.run(dt => {
    const f = S.progress('layers'), x = ease(clamp(f * 3)) * (1 - ease(clamp((f - .85) * 6)));
    const idx = f < 0 || f > .95 ? -1 : Math.min(4, Math.floor(clamp((f - .08) / .8) * 5));
    layers.forEach((l, i) => { l.g.position.y = (4 - i) * x * 1.35 - i * 0; l.mat.emissive.copy(base[i]).lerp(glow, i === idx ? .1 + (still ? 0 : Math.sin(S.t * 4) * .03) : 0); });
    if (idx !== on) { items.forEach((li, i) => li.classList.toggle('on', i === idx)); on = idx; }
    if (!still) roof.rotation.y = Math.sin(S.t * .25) * .18 + (1 - S.w('hero')) * 0;
    // drips fall through the layers from the slipped tile
    for (let i = 0; i < DN; i++) { const d = dd[i]; if (!still) d.y -= d.s * dt; if (d.y < -6) d.y = 0; dp.set([.6 + Math.sin(i) * .1, .3 + d.y + 4 * 1.35 * x * clamp(-d.y / 6 + 1), Ln / 2 - .4 - 3 * .56 + Math.cos(i) * .1], i * 3); }
    dg.attributes.position.needsUpdate = true; drips.visible = S.w('hero') > .3 || S.w('layers') > .3;
    const a = S.p.a + S.eye.x * .15;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y, Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, 0);
  });
}
