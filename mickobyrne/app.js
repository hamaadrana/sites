import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447807231027';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Mick, I found you on Google. I need ${job}${pc ? ` in ${pc}` : ''}. Could you give me a quote?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 32, shadows: true,
  poses: phone ? {
    hero: { a: .55, r: 30, y: 6, tx: 0, ty: 10 }, ridge: { a: .5, r: 15, y: 17, tx: 0, ty: 11 }, jobs: { a: -.7, r: 26, y: 8, tx: 0, ty: 8 }, reviews: { a: .9, r: 34, y: 10, tx: 0, ty: 9 }, quote: { a: -.25, r: 32, y: 4, tx: 0, ty: 9 }
  } : {
    hero: { a: .55, r: 25, y: 5, tx: -6, ty: 5 }, ridge: { a: .5, r: 12, y: 15, tx: 3.4, ty: 8.6 }, jobs: { a: -.7, r: 32, y: 9, tx: 8, ty: 6 }, reviews: { a: .85, r: 30, y: 8, tx: 7, ty: 7 }, quote: { a: -.25, r: 32, y: 5, tx: 9, ty: 6 }
  },
  studio: { bg: 0x14202b, lights: [[0xbcd0ff, 2, [-5, 6, 4], 5, 5], [0xffb070, 1.5, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0x14202b); scene.fog = new T.Fog(0x14202b, 30, 110);
  scene.add(new T.HemisphereLight(0x9fb6d6, 0x1a222a, 1.1));
  const moon = new T.DirectionalLight(0xcfe0ff, 2.2); moon.position.set(-10, 16, 10); moon.castShadow = true; moon.shadow.mapSize.set(1536, 1536);
  Object.assign(moon.shadow.camera, { left: -14, right: 14, top: 14, bottom: -4 }); moon.shadow.bias = -.0005; scene.add(moon);
  const work = new T.PointLight(0xffa860, 30, 18); work.position.set(4, 11, 5); scene.add(work);

  const snowG = new T.Mesh(new T.PlaneGeometry(160, 160), std(0xe8eef4, { roughness: .9 })); snowG.rotation.x = -PI / 2; snowG.receiveShadow = true; scene.add(snowG);
  const W = 10, D = 7, H = 6, R = 3.3, half = D / 2, slope = Math.atan(R / half), L = Math.hypot(R, half);
  const brick = tex(512, 256, (g, w, h) => { g.fillStyle = '#c8bcb0'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${10 + rr(-4, 4)},${34 + rr(-8, 8)}%,${34 + rr(-6, 6)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 21.3 + 2, 60, 18); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(2.5, 1.5);
  const wallM = std(0xffffff, { map: brick, roughness: .95 });
  const body = new T.Mesh(new T.BoxGeometry(W, H, D), wallM); body.position.y = H / 2; body.castShadow = body.receiveShadow = true; scene.add(body);
  const gs = new T.Shape([new T.Vector2(-half, 0), new T.Vector2(half, 0), new T.Vector2(0, R)]);
  for (const s of [-1, 1]) { const g = new T.Mesh(new T.ShapeGeometry(gs), wallM); g.rotation.y = s * PI / 2; g.position.set(s * W / 2, H, 0); scene.add(g); }
  const warm = new T.MeshStandardMaterial({ color: 0x2a1a0a, emissive: 0xffb45a, emissiveIntensity: 1.3 }), dark = std(0x1d2a35, { roughness: .1, metalness: .4 }), frame = std(0xf2f2f0, { roughness: .4 });
  for (const [x, y, lit] of [[-2.8, 4.3, 1], [2.8, 4.3, 0], [2.8, 1.6, 1], [-2.8, 1.6, 0]]) { const f = new T.Mesh(new T.BoxGeometry(2.2, 1.6, .1), frame); f.position.set(x, y, half + .02); const g = new T.Mesh(new T.BoxGeometry(1.95, 1.35, .12), lit ? warm : dark); g.position.copy(f.position); scene.add(f, g); }
  const tiles = tex(256, 256, (g, w, h) => { g.fillStyle = '#2b2f33'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = `hsl(210,${6 + rr(-3, 3)}%,${30 + rr(-4, 4)}%)`; g.fillRect(x * 43 + (y % 2) * 21, y * 32 + 2, 41, 27); } });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping; tiles.repeat.set(5, 3);
  const roofM = std(0xffffff, { map: tiles, roughness: .6 });
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(W + .6, L + .3), roofM); p.position.set(0, H + R / 2, s * half / 2); p.rotation.set(-(PI / 2 - slope), s > 0 ? 0 : PI, 0, 'YXZ'); p.castShadow = p.receiveShadow = true; scene.add(p); }
  // snow dusting on the far slope
  const sn = new T.Mesh(new T.PlaneGeometry(W + .6, L * .6), std(0xf4f8fb, { roughness: .9 })); sn.position.set(0, H + R * .35 + .02, -half * .68); sn.rotation.set(-(PI / 2 - slope), PI, 0, 'YXZ'); scene.add(sn);

  // ridge: old tiles on mortar vs dry ridge
  const NR = 22, ridgeG = new T.CylinderGeometry(.33, .33, (W + .4) / NR + .02, 14, 1, true, 0, PI); ridgeG.rotateZ(PI / 2);
  const oldM = std(0x9a4f33, { roughness: .9, side: T.DoubleSide }), newM = std(0x353a3f, { roughness: .4, side: T.DoubleSide }), mortarM = std(0xa8a39a, { roughness: 1 });
  const ridgeY = H + R + .06, olds = [], news = [], beds = [], screws = [];
  for (let i = 0; i < NR; i++) {
    const x = -W / 2 - .2 + (i + .5) * (W + .4) / NR;
    const o = new T.Mesh(ridgeG, oldM); o.position.set(x, ridgeY, 0); o.castShadow = true; o.userData = { x, sp: rr(-1, 1), dz: rr(-1, 1) > 0 ? 1 : -1, d: rr(0, .3) }; scene.add(o); olds.push(o);
    for (const s of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry((W + .4) / NR, .16, .25), mortarM); b.position.set(x, ridgeY - .12, s * .2); b.userData = { s, d: rr(0, .3), sp: rr(-2, 2) }; scene.add(b); beds.push(b); }
    const n = new T.Mesh(ridgeG, newM); n.position.set(x, ridgeY, 0); n.castShadow = true; scene.add(n); news.push(n);
    const sc = new T.Mesh(new T.SphereGeometry(.06, 8, 6), new T.MeshBasicMaterial({ color: 0xff7a1a })); sc.position.set(x, ridgeY + .34, 0); scene.add(sc); screws.push(sc);
  }
  const batten = new T.Mesh(new T.BoxGeometry(W + .4, .14, .1), std(0xc49a62)); batten.position.set(0, ridgeY + .02, 0); scene.add(batten);
  const roll = new T.Mesh(new T.CylinderGeometry(.42, .42, W + .4, 16, 1, true, PI * .2, PI * .6), std(0x111417, { roughness: .7, side: T.DoubleSide })); roll.rotation.set(0, 0, PI / 2); roll.rotation.x = -PI / 2; roll.position.set(0, ridgeY - .28, 0); scene.add(roll);

  // the Transporter Bridge on the skyline
  const steel = std(0x3d5568, { roughness: .6, metalness: .5 });
  const bridge = new T.Group(); bridge.position.set(0, 0, -70); scene.add(bridge);
  const beam = (a, b, t = .35) => { const va = new T.Vector3(...a), vb = new T.Vector3(...b), m = new T.Mesh(new T.BoxGeometry(t, t, va.distanceTo(vb)), steel); m.position.copy(va).add(vb).multiplyScalar(.5); m.lookAt(vb); bridge.add(m); };
  for (const x of [-26, 26]) for (const z of [-2, 2]) { beam([x - 4, 0, z], [x, 26, z * .6], .6); beam([x + 4, 0, z], [x, 26, z * .6], .6); for (let y = 4; y < 24; y += 4) beam([x - 4 + y / 26 * 4, y, z], [x + 4 - y / 26 * 4, y, z], .25); }
  for (const z of [-1.2, 1.2]) { beam([-34, 27, z], [34, 27, z], .6); beam([-34, 31, z], [34, 31, z], .5); for (let x = -34; x < 34; x += 4) beam([x, 27, z], [x + 4, 31, z], .2); }
  const gond = new T.Mesh(new T.BoxGeometry(6, 1.4, 4), steel); gond.position.y = 2; bridge.add(gond);
  const cables = new T.Mesh(new T.BoxGeometry(.08, 24, .08), steel); bridge.add(cables);
  const lamps = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 30 }, (_, i) => [-34 + i * 68 / 29, 31.5, 0]).flat(), 3)), new T.PointsMaterial({ color: 0xffb45a, size: .9 })); bridge.add(lamps);

  // snow
  const SN = phone ? 350 : 700, sp = new Float32Array(SN * 3), sd = []; for (let i = 0; i < SN; i++) sd.push({ x: rr(-25, 25), y: rr(0, 22), z: rr(-15, 15), s: rr(.8, 1.6), p: rr(0, 6) });
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: .12, transparent: true, opacity: .85 })));

  const steps = [1, 2, 3].map(i => document.getElementById('s' + i)); let st = -1;
  S.run(dt => {
    const f = clamp(S.progress('ridge') * 1.3 - .05);
    const k1 = clamp(f * 3), k2 = clamp(f * 3 - 1), k3 = clamp(f * 3 - 2);
    olds.forEach(o => { const u = o.userData, k = ease(clamp(k1 * 1.4 - u.d)); o.position.set(u.x - k * k * 2, ridgeY + k * 1.5 - k * k * 14, u.dz * k * 5); o.rotation.set(k * u.sp * 4, 0, k * u.sp * 2); o.visible = k < .97; });
    beds.forEach(b => { const u = b.userData, k = ease(clamp(k1 * 1.4 - u.d - .1)); b.position.y = ridgeY - .12 + k * .6 - k * k * 14; b.position.z = u.s * (.2 + k * 4); b.rotation.x = k * u.sp; b.visible = k < .97; });
    batten.visible = k2 > 0; batten.position.y = ridgeY + .02 + (1 - ease(clamp(k2 * 2))) * 2; roll.visible = k2 > .45; roll.scale.y = Math.max(.001, ease(clamp(k2 * 2 - 1)));
    news.forEach((n, i) => { const k = ease(clamp(k3 * 1.6 - i / NR * .6)); n.visible = k > .01; n.position.y = ridgeY + (1 - k) * 1.6 + (k > .98 ? 0 : 0); n.scale.setScalar(1 + Math.sin(k * PI) * .06); const s = screws[i]; s.visible = k > .97 && f < 1.01; s.scale.setScalar(k > .97 ? 1 + (still ? 0 : Math.sin(S.t * 6 + i) * .3) : 0); });
    const idx = f <= 0 ? -1 : f < .34 ? 0 : f < .67 ? 1 : 2;
    if (idx !== st) { steps.forEach((s, i) => s.classList.toggle('on', i <= idx)); st = idx; }
    if (!still) gond.position.x = Math.sin(S.t * .15) * 20;
    cables.position.set(gond.position.x, 15, 0);
    for (let i = 0; i < SN; i++) { const d = sd[i]; if (!still) { d.y -= d.s * dt; d.x += Math.sin(S.t + d.p) * dt * .3; } if (d.y < 0) d.y += 22; sp.set([d.x, d.y, d.z], i * 3); }
    sg.attributes.position.needsUpdate = true;
    const a = S.p.a + S.eye.x * .12;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * .8, Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, 0);
  });
}
