import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447940245630';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Christian, I found Roofing on Demand on Google. I need ${job}${pc ? ` in ${pc}` : ''}. When could you take a look?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();
const photos = document.getElementById('photos');
new IntersectionObserver(e => e.forEach(x => x.isIntersecting && photos.classList.add('in')), { threshold: .35 }).observe(photos);

const S = stage({
  fov: 30, shadows: true,
  poses: phone ? {
    hero: { a: .7, r: 32, y: 9, tx: 0, ty: 7 }, hips: { a: .95, r: 17, y: 9, tx: 2, ty: 5 }, photos: { a: -.6, r: 28, y: 10, tx: 0, ty: 6 }, jobs: { a: -1.2, r: 30, y: 7, tx: 0, ty: 6 }, reviews: { a: .3, r: 34, y: 14, tx: 0, ty: 6 }, quote: { a: -.2, r: 32, y: 5, tx: 0, ty: 7 }
  } : {
    hero: { a: .7, r: 31, y: 8, tx: -6.5, ty: 2.2 }, hips: { a: .95, r: 17, y: 9, tx: 5, ty: 3 }, photos: { a: -.6, r: 22, y: 8, tx: -7, ty: 2.5 }, jobs: { a: -1.1, r: 24, y: 5, tx: 5, ty: 2.5 }, reviews: { a: .3, r: 28, y: 11, tx: -6, ty: 2.5 }, quote: { a: -.2, r: 25, y: 4, tx: 6.5, ty: 2.5 }
  },
  studio: { bg: 0xf6f1e7, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xdfe8ff, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0xf6f1e7); scene.fog = new T.Fog(0xf6f1e7, 40, 130);
  scene.add(new T.HemisphereLight(0xffffff, 0x8a8470, 1.2));
  const sun = new T.DirectionalLight(0xfff6e6, 2.5); sun.position.set(-8, 14, 10); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -6 }); sun.shadow.bias = -.0005; scene.add(sun);
  const flash = new T.PointLight(0xffffff, 0, 30); flash.position.set(6, 6, 9); scene.add(flash);

  const ground = new T.Mesh(new T.PlaneGeometry(160, 160), std(0xa9bc8e, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  // bungalow with a hipped roof
  const W = 9, D = 6, H = 2.8, R = 2.5, rx = (W - D) / 2;
  const brick = tex(512, 256, (g, w, h) => { g.fillStyle = '#d7cdbd'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${18 + rr(-5, 5)},${36 + rr(-8, 8)}%,${44 + rr(-7, 6)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 21.3 + 2, 60, 18); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(2, 1);
  const body = new T.Mesh(new T.BoxGeometry(W, H, D), std(0xffffff, { map: brick, roughness: .95 })); body.position.y = H / 2; body.castShadow = body.receiveShadow = true; scene.add(body);
  const frame = std(0xffffff, { roughness: .35 }), glass = std(0x223040, { roughness: .05, metalness: .4 });
  for (const x of [-2.8, 2.8]) { const f = new T.Mesh(new T.BoxGeometry(2.2, 1.3, .1), frame); f.position.set(x, 1.55, D / 2 + .02); const gl = new T.Mesh(new T.BoxGeometry(1.95, 1.08, .12), glass); gl.position.copy(f.position); scene.add(f, gl); }
  const door = new T.Mesh(new T.BoxGeometry(1, 2.1, .1), std(0x1e3f8a, { roughness: .3, clearcoat: .7 })); door.position.set(0, 1.05, D / 2 + .03); scene.add(door);
  const tiles = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a2a20'; g.fillRect(0, 0, w, h); for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${14 + rr(-3, 3)},${38 + rr(-6, 6)}%,${34 + rr(-5, 5)}%)`; g.fillRect(x * 32 + (y % 2) * 16, y * 25.6 + 2, 31, 21); } });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;
  // hipped roof as 4 faces with world-space planar UVs
  const ov = .35, A = [-W / 2 - ov, H, D / 2 + ov], B = [W / 2 + ov, H, D / 2 + ov], C = [W / 2 + ov, H, -D / 2 - ov], Dd = [-W / 2 - ov, H, -D / 2 - ov], R1 = [-rx, H + R, 0], R2 = [rx, H + R, 0];
  const faces = [[A, B, R2, R1], [B, C, R2], [C, Dd, R1, R2], [Dd, A, R1]], verts = [], uvs = [];
  const quad = (p) => { const tris = p.length === 4 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]]; for (const t of tris) for (const k of t) { verts.push(...p[k]); uvs.push((p[k][0] + p[k][2] * .7) * .45, p[k][1] * .8 + Math.abs(p[k][2]) * .25); } };
  faces.forEach(quad);
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(verts, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); rg.computeVertexNormals();
  const roof = new T.Mesh(rg, std(0xffffff, { map: tiles, roughness: .8, side: T.DoubleSide })); roof.castShadow = roof.receiveShadow = true; scene.add(roof);
  // hip and ridge tiles: some loose to start with
  const hipG = new T.CylinderGeometry(.2, .2, .62, 12, 1, false, 0, PI); hipG.rotateZ(PI / 2); hipG.rotateY(PI / 2);
  const hipM = std(0x5a2c1e, { roughness: .6 });
  const lines = [[A, R1], [B, R2], [C, R2], [Dd, R1], [R1, R2]], hips = [];
  const vA = new T.Vector3(), vB = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  lines.forEach(([p, q], li) => { vA.fromArray(p); vB.fromArray(q); const len = vA.distanceTo(vB), n = Math.max(2, Math.round(len / .55)); for (let i = 0; i < n; i++) { const m = new T.Mesh(hipG, hipM); m.castShadow = true; const pos = vA.clone().lerp(vB, (i + .5) / n); pos.y += .06; m.position.copy(pos); m.lookAt(vB.x, vB.y + .06, vB.z); const loose = (li < 4 && (i === 2 || (li === 0 && i === 4))) || (li === 4 && i === 1); m.userData = { home: pos.clone(), q: m.quaternion.clone(), loose, off: new T.Vector3(rr(-.4, .4), rr(.4, 1), rr(.6, 1.5)), spin: rr(-1, 1), d: (li * 10 + i) / 50 }; scene.add(m); hips.push(m); } });
  // lead flashing at a side wall abutment (garage)
  const gar = new T.Mesh(new T.BoxGeometry(3.4, 2.4, 5), std(0xffffff, { map: brick, roughness: .95 })); gar.position.set(W / 2 + 1.7, 1.2, -.3); gar.castShadow = gar.receiveShadow = true; scene.add(gar);
  const groof = new T.Mesh(new T.BoxGeometry(3.7, .18, 5.3), std(0x37393b, { roughness: .8 })); groof.position.set(W / 2 + 1.75, 2.5, -.3); groof.rotation.z = -.06; groof.castShadow = true; scene.add(groof);
  const lead = new T.Mesh(new T.BoxGeometry(.06, .5, 5.3), std(0x8e99a1, { metalness: .75, roughness: .35 })); lead.position.set(W / 2 + .05, 2.75, -.3); scene.add(lead);
  const leadFold = new T.Mesh(new T.BoxGeometry(.4, .05, 5.3), lead.material); leadFold.position.set(W / 2 + .22, 2.56, -.3); scene.add(leadFold);

  // the Potteries: bottle kilns on the skyline, chimneys smoking gently
  const kp = []; for (let i = 0; i <= 20; i++) { const t = i / 20; const r = t < .55 ? 2.2 + Math.sin(t / .55 * PI * .5) * .7 - t * .4 : lerp(2.6, .55, ease((t - .55) / .45)); kp.push(new T.Vector2(t > .92 ? .6 : r, t * 9)); }
  const kilnG = new T.LatheGeometry(kp, 28), kilnM = std(0x9c5a3c, { roughness: .95 });
  const kilns = [[-30, -62, 1.6], [-16, -74, 1.9], [20, -66, 1.5], [36, -80, 1.8]].map(([x, z, s]) => { const k = new T.Mesh(kilnG, kilnM); k.position.set(x, 0, z); k.scale.setScalar(s); scene.add(k); return { x, z, s }; });
  const SN = 120, sp = new Float32Array(SN * 3), sd = []; for (let i = 0; i < SN; i++) sd.push({ k: i % kilns.length, t: rr(0, 1) });
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const smoke = new T.Points(sg, new T.PointsMaterial({ color: 0xcfc7b8, size: 1.6, transparent: true, opacity: .35, depthWrite: false })); scene.add(smoke);

  const q = new T.Quaternion();
  let lastFlash = -1;
  S.run(dt => {
    const f = clamp(S.progress('hips') * 1.4 - .05);
    hips.forEach(m => { const u = m.userData; if (!u.loose) return; const k = ease(clamp(f * 1.8 - u.d * 1.2)); const off = 1 - k; m.position.copy(u.home).addScaledVector(u.off, off); m.quaternion.copy(u.q); m.rotateX(off * u.spin * .8); m.rotateZ(off * u.spin * .5); });
    const fl = clamp(S.progress('photos') * 2.5);
    const shot = Math.floor(fl * 3); if (shot !== lastFlash && fl > 0 && fl < 1) { lastFlash = shot; flash.intensity = 120; }
    flash.intensity *= Math.exp(-dt * 9);
    for (let i = 0; i < SN; i++) { const d = sd[i], k = kilns[d.k]; if (!still) d.t += dt * .05; if (d.t > 1) d.t -= 1; sp.set([k.x + Math.sin(d.t * 9 + i) * d.t * 2, 9 * k.s + d.t * 9, k.z + Math.cos(d.t * 7 + i) * d.t * 1.5], i * 3); }
    sg.attributes.position.needsUpdate = true;
    const a = S.p.a + S.eye.x * .12;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * .8, Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, 0);
  });
}
