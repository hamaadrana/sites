import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447402926246';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Peter, I found Taylor Roofing on Google. I'm looking for a quote for ${job}${pc ? ` in ${pc}` : ''}. When could you come and have a look?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 32, shadows: true,
  poses: phone ? {
    hero: { a: .55, r: 36, y: 6, tx: 0, ty: 13 }, d1: { a: .25, r: 24, y: 10, tx: 0, ty: 6.5 }, d2: { a: .1, r: 22, y: 11, tx: 0, ty: 6.5 }, d3: { a: -.25, r: 24, y: 10, tx: 1, ty: 6.5 }, jobs: { a: -.9, r: 30, y: 8, tx: 2, ty: 8 }, reviews: { a: .9, r: 36, y: 16, tx: 0, ty: 9 }, quote: { a: -.4, r: 32, y: 4, tx: 1, ty: 8 }
  } : {
    hero: { a: .5, r: 30, y: 6, tx: -6, ty: 3.5 }, d1: { a: .3, r: 19, y: 9, tx: -4.5, ty: 6 }, d2: { a: .12, r: 18, y: 10, tx: -4.5, ty: 6 }, d3: { a: -.2, r: 19, y: 9, tx: -4, ty: 6 }, jobs: { a: -.75, r: 26, y: 5, tx: 7, ty: 4 }, reviews: { a: .8, r: 38, y: 18, tx: 0, ty: -2 }, quote: { a: -.45, r: 26, y: 2, tx: 7, ty: 4 }
  },
  studio: { bg: 0xf3efe7, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xffe2c4, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  const sky = new T.Color(0xf3efe7); scene.background = sky; scene.fog = new T.Fog(0xf3efe7, 40, 90);
  const hemi = new T.HemisphereLight(0xffffff, 0x7f7266, 1.1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff0dc, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -6 }); sun.shadow.bias = -.0006; scene.add(sun, sun.target);

  const W = 10, D = 8, H = 6, R = 3.4, half = D / 2, a = Math.atan(R / half), L = Math.hypot(R, half);
  // Liverpool red-brown brick
  const brick = tex(512, 512, (g, w, h) => { g.fillStyle = '#d8cfc4'; g.fillRect(0, 0, w, h); for (let y = 0; y < 24; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${10 + rr(-4, 6)},${40 + rr(-8, 8)}%,${33 + rr(-6, 6)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 21.3 + 2, 60, 18); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(2.4, 1.6);
  const wallM = std(0xffffff, { map: brick, roughness: .95 });
  const house = new T.Group(); scene.add(house);
  const body = new T.Mesh(new T.BoxGeometry(W, H, D), wallM); body.position.y = H / 2; body.castShadow = body.receiveShadow = true; house.add(body);
  const gab = new T.Shape([new T.Vector2(-half, 0), new T.Vector2(half, 0), new T.Vector2(0, R)]);
  for (const s of [-1, 1]) { const g = new T.Mesh(new T.ExtrudeGeometry(gab, { depth: .01, bevelEnabled: false }), wallM); g.rotation.y = PI / 2; g.position.set(s * W / 2, H, 0); house.add(g); }
  // windows + door
  const frame = std(0xf7f7f4, { roughness: .3 }), glass = std(0x1f2d3d, { roughness: .05, metalness: .4 }), door = std(0x14213d, { roughness: .3, clearcoat: .6 });
  for (const [x, y] of [[-2.6, 4.3], [2.6, 4.3], [2.6, 1.5]]) { const f = new T.Mesh(new T.BoxGeometry(2.2, 1.6, .12), frame); f.position.set(x, y, half + .03); const gl = new T.Mesh(new T.BoxGeometry(1.9, 1.3, .14), glass); gl.position.copy(f.position); house.add(f, gl); }
  const dr = new T.Mesh(new T.BoxGeometry(1.2, 2.3, .14), door); dr.position.set(-2.6, 1.15, half + .04); house.add(dr);
  const ground = new T.Mesh(new T.PlaneGeometry(120, 120), std(0xcfc6b8, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  const lawn = new T.Mesh(new T.PlaneGeometry(W + 10, 6), std(0x93a873, { roughness: 1 })); lawn.rotation.x = -PI / 2; lawn.position.set(2, .01, half + 3); lawn.receiveShadow = true; scene.add(lawn);

  // roof deck layers
  const slopeAt = (s, side = 1) => ({ y: H + s * R, z: side * half * (1 - s) });
  const deckG = new T.PlaneGeometry(W + .5, L + .3); deckG.translate(0, (L + .3) / 2 - .15, 0);
  const mkDeck = (mat, side, off = 0) => { const m = new T.Mesh(deckG, mat); m.rotation.x = side * (-PI / 2 + a); if (side < 0) m.rotation.y = PI; m.position.set(0, H + off, side * half); m.castShadow = true; m.receiveShadow = true; house.add(m); return m; };
  const timberM = std(0xb88d5c, { roughness: .9 }), feltM = std(0x2f3a44, { roughness: .8, side: T.DoubleSide }), backM = std(0x6e4a3a, { roughness: .8 });
  mkDeck(timberM, 1, -.02); const back = mkDeck(backM, -1, .03);
  const felt = mkDeck(feltM, 1, .01); felt.scale.y = .001;
  // rafters visible once old roof is off
  const rafters = new T.Group(); house.add(rafters);
  for (let i = 0; i <= 14; i++) { const r = new T.Mesh(new T.BoxGeometry(.12, .22, L + .3), timberM); const x = -W / 2 + .1 + i * (W - .2) / 14; r.position.set(x, H + R / 2 - .1, half / 2); r.rotation.x = a; r.castShadow = true; rafters.add(r); }
  // battens
  const NB = 15, battens = [];
  for (let i = 0; i < NB; i++) { const s = (i + .4) / NB, p = slopeAt(s), b = new T.Mesh(new T.BoxGeometry(W + .3, .07, .1), std(0xd9b27c, { roughness: .8 })); b.position.set(0, p.y + .06, p.z); b.userData.y = p.y + .06; b.castShadow = true; house.add(b); battens.push(b); }

  // tiles: old (weathered, mossy) and new (smooth dark grey)
  const ROWS = 16, COLS = 34, tg = new T.BoxGeometry(.31, .045, .42); tg.translate(0, 0, -.06);
  const mkTiles = mat => { const m = new T.InstancedMesh(tg, mat, ROWS * COLS); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; house.add(m); return m; };
  const oldT = mkTiles(std(0xffffff, { roughness: .95 })), newT = mkTiles(std(0xffffff, { roughness: .45, clearcoat: .3 }));
  const tiles = []; const c = new T.Color();
  for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) {
    const s = (r + .5) / ROWS, p = slopeAt(s), k = tiles.length;
    tiles.push({ x: -W / 2 + .15 + i * (W / COLS) + (r % 2) * .14, y: p.y + .12, z: p.z, r, i, rx: rr(-.03, .03), rz: rr(-.02, .02), sp: rr(-1, 1), dz: rr(1.5, 4) });
    oldT.setColorAt(k, c.set(rnd3() < .18 ? '#6c7a4a' : '#7a5a48').offsetHSL(0, rr(-.06, .04), rr(-.06, .05)));
    newT.setColorAt(k, c.set('#3a3f46').offsetHSL(0, 0, rr(-.025, .025)));
  }
  function rnd3() { return rr(0, 1); }
  // ridge
  const ridgeG = new T.CylinderGeometry(.28, .28, .55, 12, 1, false, 0, PI); ridgeG.rotateZ(PI / 2);
  const ridge = new T.InstancedMesh(ridgeG, std(0x3a3f46, { roughness: .45 }), 19); ridge.castShadow = true; house.add(ridge);
  // chimney with lead flashing
  const chim = new T.Mesh(new T.BoxGeometry(1.1, 2.6, 1.1), wallM); chim.position.set(3, H + R + .4, -.3); chim.castShadow = true; house.add(chim);
  const pots = new T.Mesh(new T.CylinderGeometry(.2, .24, .7, 12), std(0xa9553a)); pots.position.set(3, H + R + 2, -.3); house.add(pots);
  const lead = new T.Mesh(new T.BoxGeometry(1.35, .3, 1.35), std(0x8f979e, { roughness: .35, metalness: .6 })); lead.position.set(3, H + R - .4, -.3); house.add(lead);

  // scaffold
  const scaf = new T.Group(), poleM = std(0x9aa2aa, { metalness: .7, roughness: .3 }), boardM = std(0xc9a36a, { roughness: .9 });
  for (let i = 0; i < 5; i++) { const x = -W / 2 - .5 + i * (W + 1) / 4; for (const z of [half + .5, half + 1.6]) { const p = new T.Mesh(new T.CylinderGeometry(.06, .06, H + 1.6, 8), poleM); p.position.set(x, (H + 1.6) / 2, z); scaf.add(p); } }
  for (const y of [2.2, H - .2]) { const b = new T.Mesh(new T.BoxGeometry(W + 1.2, .08, 1.2), boardM); b.position.set(0, y, half + 1.05); b.castShadow = true; scaf.add(b); const rail = new T.Mesh(new T.CylinderGeometry(.05, .05, W + 1.2, 8), poleM); rail.rotation.z = PI / 2; rail.position.set(0, y + 1, half + 1.6); scaf.add(rail); }
  house.add(scaf);

  // garage next door, roof gets redone on Thursday too
  const gar = new T.Group(); gar.position.set(W / 2 + 2.6, 0, 1); scene.add(gar);
  const gb = new T.Mesh(new T.BoxGeometry(4.4, 3, 6), wallM); gb.position.y = 1.5; gb.castShadow = gb.receiveShadow = true; gar.add(gb);
  const gd = new T.Mesh(new T.BoxGeometry(3.2, 2.3, .1), std(0xe9e6df, { roughness: .4 })); gd.position.set(0, 1.15, 3.02); gar.add(gd);
  const gRoofM = std(0x7a5a48, { roughness: .9 }); const grs = new T.Shape([new T.Vector2(-2.4, 0), new T.Vector2(2.4, 0), new T.Vector2(0, 1.6)]);
  const gr = new T.Mesh(new T.ExtrudeGeometry(grs, { depth: 6.4, bevelEnabled: false }), gRoofM); gr.position.set(0, 3, -3.2); gr.castShadow = true; gar.add(gr);

  // a skip on the drive for the old tiles
  const skip = new T.Mesh(new T.BoxGeometry(3, 1.3, 1.8), std(0xf2b705, { roughness: .5, metalness: .2 })); skip.position.set(-W / 2 - 3.5, .65, half + 2.5); skip.castShadow = true; scene.add(skip);

  const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
  const dayEl = document.getElementById('day'), timeEl = document.getElementById('time');
  const morn = new T.Color(0xf7dcc0), noon = new T.Color(0xe4edf2), eve = new T.Color(0xf1c3a0), base = new T.Color(0xf3efe7);
  let lastLabel = '';

  S.run(dt => {
    const f1 = clamp(S.progress('d1') * 1.25), f2 = clamp(S.progress('d2') * 1.25), f3 = clamp(S.progress('d3') * 1.25);
    const done = S.progress('jobs') > -.2 && f3 >= 1;
    // scaffold rises in on Tuesday, goes after Thursday
    const sUp = ease(clamp(f1 * 5)) * (1 - ease(clamp((S.progress('jobs') + .1) * 3)));
    scaf.position.y = -(1 - sUp) * (H + 3); scaf.visible = sUp > .01;
    // old tiles: ridge rows first, tumble into the skip direction
    for (let k = 0; k < tiles.length; k++) {
      const t = tiles[k], o = ease(clamp(f1 * 2.1 - (ROWS - 1 - t.r) / ROWS * .9 - t.i / COLS * .15));
      e.set(a + t.rx + o * t.sp * 3, o * t.sp * 2, t.rz); q.setFromEuler(e);
      v.set(t.x - o * o * 6, t.y + o * 1.2 - o * o * (t.y + 1), t.z + o * t.dz); sc.setScalar(o > .8 ? 0 : 1); M.compose(v, q, sc); oldT.setMatrixAt(k, M);
      const n = ease(clamp(f3 * 2 - t.r / ROWS * .8 - (t.i / COLS) * .1));
      e.set(a + t.rx * .3, 0, 0); q.setFromEuler(e); v.set(t.x, t.y + (1 - n) * 1.4, t.z + (1 - n) * .6); sc.setScalar(n < .02 ? 0 : 1); M.compose(v, q, sc); newT.setMatrixAt(k, M);
    }
    oldT.instanceMatrix.needsUpdate = true; newT.instanceMatrix.needsUpdate = true;
    rafters.visible = f1 > .3 && f2 < .9;
    felt.scale.y = Math.max(.001, ease(clamp(f2 * 2))); felt.visible = f2 > .001;
    battens.forEach((b, i) => { const k = ease(clamp(f2 * 2.2 - 1 - i / NB * .9)); b.position.y = b.userData.y + (1 - k) * 2; b.visible = k > .01 && f3 < .9; });
    back.material.color.set(f3 > .5 ? 0x3a3f46 : 0x6e4a3a); gRoofM.color.set(f3 > .7 ? 0x3a3f46 : 0x7a5a48);
    for (let i = 0; i < 19; i++) { const k = ease(clamp(f3 * 2.2 - 1.1 - i / 19 * .3)); v.set(-W / 2 + .3 + i * (W - .6) / 18, H + R + .05 + (1 - k) * 1.2, 0); q.identity(); sc.setScalar(k < .02 ? 0 : 1); M.compose(v, q, sc); ridge.setMatrixAt(i, M); }
    ridge.instanceMatrix.needsUpdate = true;
    lead.visible = f3 > .85; lead.scale.y = ease(clamp((f3 - .85) * 7));

    // the week: sky and clock follow the day you're on
    let label = 'MON', frac = .9;
    if (S.progress('d1') > -.3) { label = 'TUE'; frac = clamp(S.progress('d1') + .3); }
    if (S.progress('d2') > -.3) { label = 'WED'; frac = clamp(S.progress('d2') + .3); }
    if (S.progress('d3') > -.3) { label = 'THU'; frac = clamp((S.progress('d3') + .3) * .7); }
    if (done) { label = 'THU'; frac = .55; }
    const mins = 7.5 * 60 + frac * 9.5 * 60, hh = Math.floor(mins / 60), mm = Math.floor(mins % 60 / 15) * 15;
    const txt = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    if (label + txt !== lastLabel) { dayEl.textContent = label; timeEl.textContent = txt; lastLabel = label + txt; }
    const tint = frac < .5 ? morn.clone().lerp(noon, frac * 2) : noon.clone().lerp(eve, (frac - .5) * 2);
    sky.copy(base).lerp(tint, .55); scene.fog.color.copy(sky);
    const sa = lerp(-1.2, 1.2, frac); sun.position.set(Math.sin(sa) * 18, 6 + Math.cos(sa) * 14, 12); sun.intensity = 1.6 + Math.cos(sa) * 1.2;

    const ang = S.p.a + S.eye.x * .12;
    cam.position.set(S.p.tx + Math.sin(ang) * S.p.r, S.p.y + S.eye.y * .8, Math.cos(ang) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, 0);
  });
}
