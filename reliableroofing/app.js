import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447827547095';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Bill, I found Reliable Roofing on Google. I'd like a quote for ${job}${pc ? ` (${pc})` : ''}.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 30, shadows: true,
  poses: phone ? {
    hero: { a: .35, r: 44, y: 8, tx: 2, ty: 13, tz: 2 }, slates: { a: .55, r: 18, y: 16, tx: 5.6, ty: 15, tz: 3.8 }, jobs: { a: -.6, r: 38, y: 10, tx: 2, ty: 10, tz: 2 }, reviews: { a: 1.1, r: 40, y: 6, tx: 2, ty: 10, tz: 2 }, quote: { a: -.1, r: 40, y: 5, tx: 2, ty: 11, tz: 2 }
  } : {
    hero: { a: .35, r: 36, y: 9, tx: -3.4, ty: 7, tz: 4 }, slates: { a: .55, r: 21, y: 17, tx: 9.5, ty: 11.6, tz: 1.5 }, jobs: { a: -.6, r: 32, y: 9, tx: 9, ty: 7, tz: 0 }, reviews: { a: 1.0, r: 34, y: 6, tx: -2, ty: 7, tz: 6 }, quote: { a: -.1, r: 34, y: 5, tx: 9, ty: 7, tz: 2 }
  },
  studio: { bg: 0xf4efe4, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xfff0d8, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0xf4efe4); scene.fog = new T.Fog(0xf4efe4, 40, 100);
  scene.add(new T.HemisphereLight(0xffffff, 0x8d8a7a, 1.15));
  const sun = new T.DirectionalLight(0xfff4e2, 2.6); sun.position.set(10, 18, 12); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 18, bottom: -4 }); sun.shadow.bias = -.0005; scene.add(sun);
  const ground = new T.Mesh(new T.PlaneGeometry(160, 160), std(0x9db589, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);

  // Harrogate gritstone
  const stoneT = tex(512, 512, (g, w, h) => { g.fillStyle = '#b9ab90'; g.fillRect(0, 0, w, h); for (let y = 0; y < 14; y++) { let x = -rr(0, 60); while (x < w) { const bw = rr(60, 120); g.fillStyle = `hsl(${38 + rr(-5, 5)},${22 + rr(-6, 6)}%,${66 + rr(-7, 6)}%)`; g.fillRect(x + 2, y * 36.6 + 2, bw - 4, 33); x += bw; } } });
  stoneT.wrapS = stoneT.wrapT = T.RepeatWrapping; stoneT.repeat.set(3, 2);
  const stoneM = std(0xffffff, { map: stoneT, roughness: .95 });
  const slateT = tex(256, 256, (g, w, h) => { g.fillStyle = '#2f3740'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(212,${10 + rr(-4, 4)}%,${30 + rr(-4, 4)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 21.3 + 1, 30, 19); } });
  slateT.wrapS = slateT.wrapT = T.RepeatWrapping; slateT.repeat.set(5, 3);
  const W = 12, D = 8, H = 8, R = 4.2, half = D / 2, slope = Math.atan(R / half), L = Math.hypot(R, half);
  const body = new T.Mesh(new T.BoxGeometry(W, H, D), stoneM); body.position.y = H / 2; body.castShadow = body.receiveShadow = true; scene.add(body);
  const gs = new T.Shape([new T.Vector2(-half, 0), new T.Vector2(half, 0), new T.Vector2(0, R)]);
  for (const s of [-1, 1]) { const g = new T.Mesh(new T.ShapeGeometry(gs), stoneM); g.rotation.y = s * PI / 2; g.position.set(s * W / 2, H, 0); scene.add(g); }
  const roofM = std(0xffffff, { map: slateT, roughness: .55 });
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(W + .6, L + .3), roofM); p.position.set(0, H + R / 2, s * half / 2); p.rotation.set(-(PI / 2 - slope), s > 0 ? 0 : PI, 0, 'YXZ'); p.castShadow = p.receiveShadow = true; scene.add(p); }
  const frame = std(0xf6f4ee, { roughness: .35 }), glass = std(0x1f2c34, { roughness: .05, metalness: .45 }), green = std(0x1f3b2d, { roughness: .3, clearcoat: .6 });
  for (const [x, y] of [[-1.5, 2.4], [-1.5, 6], [3.2, 6], [3.2, 2.4]]) { const f = new T.Mesh(new T.BoxGeometry(1.6, 2.4, .12), frame); f.position.set(x, y, half + .03); const g = new T.Mesh(new T.BoxGeometry(1.35, 2.15, .14), glass); g.position.copy(f.position); const l = new T.Mesh(new T.BoxGeometry(2, .3, .3), stoneM); l.position.set(x, y + 1.4, half + .1); scene.add(f, g, l); }
  const door = new T.Mesh(new T.BoxGeometry(1.4, 2.8, .12), green); door.position.set(-4.6, 1.4, half + .04); scene.add(door);
  // the turret: round tower at the front corner with a slate cone
  const TR = 2.3, TH = 10.5, tx = W / 2 - .4, tz = half - .2;
  const tw = new T.Mesh(new T.CylinderGeometry(TR, TR, TH, 40), stoneM); tw.position.set(tx, TH / 2, tz); tw.castShadow = tw.receiveShadow = true; scene.add(tw);
  for (const a of [.6, 1.6]) for (const y of [3, 7.2]) { const g = new T.Mesh(new T.BoxGeometry(.9, 1.9, .12), glass); g.position.set(tx + Math.sin(a) * (TR + .02), y, tz + Math.cos(a) * (TR + .02)); g.rotation.y = a; scene.add(g); }
  const band = new T.Mesh(new T.CylinderGeometry(TR + .12, TR + .12, .28, 40), stoneM); band.position.set(tx, TH, tz); scene.add(band);
  const CR = TR + .25, CH = 4.6, coneY = TH + .1;
  const battens = new T.Mesh(new T.ConeGeometry(CR - .08, CH - .1, 40, 12, true), std(0xc49a62, { roughness: .8, wireframe: true })); battens.position.set(tx, coneY + CH / 2 - .05, tz); scene.add(battens);
  const coreM = std(0x7b6a55, { roughness: .9 }); const core = new T.Mesh(new T.ConeGeometry(CR - .12, CH - .15, 40, 1, true), coreM); core.position.copy(battens.position); scene.add(core);
  // slates, ring by ring
  const slG = new T.BoxGeometry(.34, .5, .03); slG.translate(0, -.08, 0);
  const rings = 15, list = [];
  for (let r = 0; r < rings; r++) { const t = r / rings, rad = CR * (1 - t) + .02, n = Math.max(5, Math.round(2 * PI * rad / .3)); for (let i = 0; i < n; i++) list.push({ r, t, rad, th: (i + (r % 2) * .5) / n * 2 * PI }); }
  const slates = new T.InstancedMesh(slG, std(0xffffff, { roughness: .5 }), list.length); slates.castShadow = true; slates.receiveShadow = true; scene.add(slates);
  const c = new T.Color(); list.forEach((s, k) => slates.setColorAt(k, c.set('#3a434c').offsetHSL(rr(-.01, .01), rr(-.03, .03), rr(-.05, .05))));
  const M = new T.Matrix4(), tang = new T.Vector3(), up = new T.Vector3(), nrm = new T.Vector3(), p = new T.Vector3(), out = new T.Vector3();
  const finial = new T.Mesh(new T.CylinderGeometry(.02, .1, 1.2, 10), std(0xb08d57, { metalness: .9, roughness: .25 })); scene.add(finial);
  const ball = new T.Mesh(new T.SphereGeometry(.14, 14, 10), finial.material); finial.add(ball); ball.position.y = .2;

  const ticks = [...document.querySelectorAll('#ticks li')]; let lastT = -1;
  S.run(dt => {
    const f = clamp(S.progress('slates') * 1.25 - .02), done = S.progress('slates') > .95 || S.progress('jobs') > -.4;
    const pre = S.progress('slates') < -.2 ? .38 : 0; // hero shows the turret part-stripped
    list.forEach((s, k) => {
      const tt = (s.r / rings) * .85 + (s.th / (2 * PI)) * .12;
      const kk = done ? 1 : ease(clamp(Math.max(pre > 0 ? (s.r < rings * .45 ? 1 : 0) : 0, f * 1.3 - tt)));
      const ang = s.th + (1 - kk) * 2.4;
      tang.set(-Math.sin(ang), 0, Math.cos(ang)); up.set(-Math.cos(ang) * CR, CH, -Math.sin(ang) * CR).normalize(); nrm.crossVectors(tang, up);
      const rad = s.rad + (1 - kk) * 3.5, y = coneY + s.t * CH + (1 - kk) * 2.5;
      p.set(tx + Math.cos(ang) * rad, y, tz + Math.sin(ang) * rad); out.copy(nrm).multiplyScalar(.04);
      M.makeBasis(tang, up, nrm); M.setPosition(p.add(out)); if (kk < .01) M.scale(new T.Vector3(0, 0, 0)); slates.setMatrixAt(k, M);
    });
    slates.instanceMatrix.needsUpdate = true;
    const fk = done ? 1 : ease(clamp(f * 1.3 - 1)); finial.position.set(tx, coneY + CH + .4 + (1 - fk) * 3, tz); finial.visible = fk > .01;
    const nt = done ? 5 : Math.floor(clamp(f * 1.15) * 5.01);
    if (nt !== lastT) { ticks.forEach((li, i) => li.classList.toggle('on', i < nt)); lastT = nt; }
    const a = S.p.a + S.eye.x * .12;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * .8, S.p.tz + Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, S.p.tz);
  });
}
