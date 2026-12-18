import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447963440450';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Paul, I found McCann & Sons on Google. Could you give me a price for ${job}${pc ? `? I'm in ${pc}` : ''}?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 32, shadows: true,
  poses: phone ? {
    hero: { a: .5, r: 30, y: 6, tx: 0, ty: 9.5 }, porch: { a: .6, r: 20, y: 6, tx: -1.8, ty: 5.2 }, birds: { a: -.4, r: 20, y: 9, tx: .5, ty: 8.5 }, jobs: { a: -.8, r: 28, y: 9, tx: 0, ty: 7.5 }, reviews: { a: .9, r: 30, y: 4, tx: 0, ty: 8 }, quote: { a: -.3, r: 32, y: 3, tx: 0, ty: 8.5 }
  } : {
    hero: { a: .5, r: 24, y: 5, tx: -5, ty: 4.2 }, porch: { a: .6, r: 17, y: 4.5, tx: -5.6, ty: 2.6 }, birds: { a: -.4, r: 17, y: 7, tx: 3.6, ty: 5.4 }, jobs: { a: -.7, r: 22, y: 7, tx: -6, ty: 4.5 }, reviews: { a: .85, r: 24, y: 3, tx: 4.5, ty: 4.5 }, quote: { a: -.3, r: 23, y: 3, tx: -6.5, ty: 4.2 }
  },
  studio: { bg: 0xdff1ee, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xfff3d6, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0xdff1ee); scene.fog = new T.Fog(0xdff1ee, 35, 80);
  scene.add(new T.HemisphereLight(0xffffff, 0x88907a, 1.2));
  const sun = new T.DirectionalLight(0xfff5e0, 2.5); sun.position.set(9, 14, 12); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -4 }); sun.shadow.bias = -.0005; scene.add(sun);

  const render = tex(256, 256, (g, w, h) => { g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,130,100,${rr(.03, .09)})`; g.fillRect(rr(0, w), rr(0, h), 2, 2); } });
  const brick = tex(512, 256, (g, w, h) => { g.fillStyle = '#d9cfc2'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${14 + rr(-4, 4)},${45 + rr(-8, 8)}%,${40 + rr(-6, 6)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 21.3 + 2, 60, 18); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(1, 1);
  const tiles = tex(256, 256, (g, w, h) => { g.fillStyle = '#5b2a1d'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = `hsl(${12 + rr(-3, 3)},${48 + rr(-6, 6)}%,${36 + rr(-5, 5)}%)`; g.fillRect(x * 43 + (y % 2) * 21, y * 32 + 2, 41, 27); g.fillStyle = '#0003'; g.fillRect(x * 43 + (y % 2) * 21, y * 32 + 25, 41, 4); } });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;

  const W = 8, D = 6, H = 6.4, R = 2.8;
  const house = new T.Group(); scene.add(house);
  const lower = new T.Mesh(new T.BoxGeometry(W, 3, D), std(0xffffff, { map: brick, roughness: .95 })); lower.position.y = 1.5; brick.repeat.set(2, 1);
  const upper = new T.Mesh(new T.BoxGeometry(W, H - 3, D), std(0xffffff, { map: render, roughness: .95 })); upper.position.y = 3 + (H - 3) / 2;
  for (const m of [lower, upper]) { m.castShadow = m.receiveShadow = true; house.add(m); }
  const gs = new T.Shape([new T.Vector2(-D / 2, 0), new T.Vector2(D / 2, 0), new T.Vector2(0, R)]);
  for (const s of [-1, 1]) { const gm = new T.Mesh(new T.ShapeGeometry(gs), std(0xefe6d6, { roughness: .95, side: T.DoubleSide })); gm.rotation.y = PI / 2; gm.position.set(s * W / 2, H, 0); house.add(gm); }
  const slope = Math.atan(R / (D / 2)), L = Math.hypot(R, D / 2);
  const rt = tiles.clone(); rt.repeat.set(4.5, 2.6); rt.needsUpdate = true;
  const roofM = std(0xffffff, { map: rt, roughness: .8 });
  for (const s of [-1, 1]) { const rp = new T.Mesh(new T.PlaneGeometry(W + .7, L + .45), roofM); rp.position.set(0, H + R / 2 - .1, s * (D / 4 + .1)); rp.rotation.set(s > 0 ? -(PI / 2 - slope) : (PI / 2 - slope), s > 0 ? 0 : PI, 0); rp.rotation.order = 'YXZ'; rp.rotation.set(-(PI / 2 - slope), s > 0 ? 0 : PI, 0); rp.castShadow = true; rp.receiveShadow = true; house.add(rp); }
  // windows + door
  const frame = std(0xffffff, { roughness: .35 }), glass = std(0x22323c, { roughness: .05, metalness: .4 });
  for (const [x, y] of [[-2, 4.8], [2, 4.8], [2.1, 1.6]]) { const f = new T.Mesh(new T.BoxGeometry(2.2, 1.5, .1), frame); f.position.set(x, y, D / 2 + .02); const gl = new T.Mesh(new T.BoxGeometry(1.95, 1.25, .12), glass); gl.position.copy(f.position); house.add(f, gl); }

  // the porch, whose roof turns from flat felt to pitched tiles
  const PW = 3.4, PD = 1.9, PH = 2.7, px = -1.8;
  const porch = new T.Group(); porch.position.set(px, 0, D / 2); house.add(porch);
  const pb = new T.Mesh(new T.BoxGeometry(PW, PH, PD), std(0xffffff, { map: brick.clone(), roughness: .95 })); pb.position.set(0, PH / 2, PD / 2); pb.castShadow = pb.receiveShadow = true; porch.add(pb);
  const pdoor = new T.Mesh(new T.BoxGeometry(1.05, 2.1, .1), std(0x0d4d4d, { roughness: .3, clearcoat: .7 })); pdoor.position.set(0, 1.05, PD + .02); porch.add(pdoor);
  const NX = 24, NZ = 10, rg = new T.PlaneGeometry(PW + .5, PD + .35, NX, NZ); rg.rotateX(-PI / 2); rg.translate(0, 0, (PD + .35) / 2 - .02);
  const rpos = rg.attributes.position, base = Float32Array.from(rpos.array);
  const ptiles = tiles.clone(); ptiles.repeat.set(2.2, 1.6); ptiles.needsUpdate = true;
  const felt = tex(128, 128, (g, w, h) => { g.fillStyle = '#3a3c3e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${rr(.02, .06)})`; g.fillRect(rr(0, w), rr(0, h), 2, 2); } g.fillStyle = '#5b7f99aa'; g.beginPath(); g.ellipse(64, 70, 34, 22, .3, 0, PI * 2); g.fill(); });
  const feltM = std(0xffffff, { map: felt, roughness: .7, side: T.DoubleSide }), tileM = std(0xffffff, { map: ptiles, roughness: .8, side: T.DoubleSide });
  const pr = new T.Mesh(rg, feltM); pr.position.y = PH; pr.castShadow = true; porch.add(pr);
  const gable = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-PW / 2, 0), new T.Vector2(PW / 2, 0), new T.Vector2(0, 1.25)])), std(0xffffff, { map: brick.clone(), roughness: .95, side: T.DoubleSide }));
  gable.position.set(0, PH, PD); porch.add(gable);
  const bargeM = std(0xffffff, { roughness: .3 }); const barges = [-1, 1].map(s => { const b = new T.Mesh(new T.BoxGeometry(Math.hypot(PW / 2 + .25, 1.35), .18, .06), bargeM); b.position.set(s * (PW / 4 + .1), PH + .66, PD + .2); b.rotation.z = -s * Math.atan(1.35 / (PW / 2 + .25)); porch.add(b); return b; });
  const flatTrim = new T.Mesh(new T.BoxGeometry(PW + .55, .22, .08), std(0x2d2f31)); flatTrim.position.set(0, PH + .06, PD + .33); porch.add(flatTrim);

  // eaves: old gap where birds get in, new fascia + soffit + bird comb
  const gap = new T.Mesh(new T.BoxGeometry(W + .2, .32, .5), std(0x15181a, { roughness: 1 })); gap.position.set(0, H - .05, D / 2 + .2); house.add(gap);
  const oldG = new T.Mesh(new T.CylinderGeometry(.16, .16, W + .4, 10, 1, true, 0, PI), std(0x8a8f8a, { roughness: .9, side: T.DoubleSide })); oldG.rotation.set(PI, 0, PI / 2); oldG.position.set(0, H - .35, D / 2 + .55); house.add(oldG);
  const fascia = new T.Mesh(new T.BoxGeometry(W + .7, .4, .07), std(0xfdfdfb, { roughness: .25, clearcoat: .5 })); house.add(fascia);
  const soffit = new T.Mesh(new T.BoxGeometry(W + .7, .05, .55), std(0xfdfdfb, { roughness: .3 })); house.add(soffit);
  const comb = new T.Mesh(new T.BoxGeometry(W + .6, .08, .04), std(0x111111)); house.add(comb);
  const newG = new T.Mesh(new T.CylinderGeometry(.17, .17, W + .6, 14, 1, true, 0, PI), std(0x161616, { roughness: .3, clearcoat: .5, side: T.DoubleSide })); newG.rotation.set(PI, 0, PI / 2); house.add(newG);

  // birds in the eaves
  const birdM = std(0x3d3a36, { roughness: .8 }), wingG = new T.BufferGeometry(); wingG.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.12, 0, 0, .12, .42, 0, 0], 3)); wingG.computeVertexNormals();
  const birds = []; for (let i = 0; i < 7; i++) { const b = new T.Group(); const body = new T.Mesh(new T.SphereGeometry(.16, 10, 8), birdM); body.scale.set(1.5, .9, .9); const head = new T.Mesh(new T.SphereGeometry(.1, 8, 6), birdM); head.position.set(.2, .08, 0); const wl = new T.Mesh(wingG, std(0x2b2926, { side: T.DoubleSide })), wr = wl.clone(); wl.rotation.y = PI / 2; wr.rotation.y = -PI / 2; b.add(body, head, wl, wr); b.userData = { wl, wr, home: new T.Vector3(-3.4 + i * 1.1 + rr(-.2, .2), H - .2, D / 2 + .45), dir: new T.Vector3(rr(-1, 1), rr(.6, 1.2), rr(.6, 1.4)).normalize(), ph: rr(0, 6) }; b.scale.setScalar(1.3); scene.add(b); birds.push(b); }

  // the van
  const van = new T.Group(); van.position.set(7.8, 0, 6.5); van.rotation.y = -.35; scene.add(van);
  const vside = tex(512, 192, (g, w, h) => { g.fillStyle = '#f6f7f5'; g.fillRect(0, 0, w, h); g.fillStyle = '#0d4d4d'; g.fillRect(0, h - 40, w, 40); g.fillStyle = '#ffcf3f'; g.fillRect(0, h - 48, w, 8); g.fillStyle = '#0d4d4d'; g.font = '800 44px Outfit, Arial'; g.fillText('McCANN & SONS', 24, 70); g.font = '600 26px Outfit, Arial'; g.fillText('ROOFING & GUTTERING · WIDNES', 26, 108); });
  const vb = new T.Mesh(new T.BoxGeometry(4.6, 2.1, 2), [std(0xf6f7f5), std(0xf6f7f5), std(0xf6f7f5), std(0xf6f7f5), std(0xffffff, { map: vside }), std(0xffffff, { map: vside })]); vb.position.y = 1.45; vb.castShadow = true; van.add(vb);
  const cab = new T.Mesh(new T.BoxGeometry(1.3, 1.5, 2), std(0xf6f7f5)); cab.position.set(2.9, 1.15, 0); van.add(cab);
  const ws = new T.Mesh(new T.BoxGeometry(.05, .8, 1.8), glass); ws.position.set(3.56, 1.5, 0); ws.rotation.z = -.25; van.add(ws);
  for (const [x, z] of [[-1.5, 1], [-1.5, -1], [2.6, 1], [2.6, -1]]) { const wh = new T.Mesh(new T.CylinderGeometry(.42, .42, .3, 16), std(0x1b1b1b)); wh.rotation.x = PI / 2; wh.position.set(x, .42, z); van.add(wh); }
  const ladder = new T.Mesh(new T.BoxGeometry(4.8, .08, .5), std(0xbfc5c9, { metalness: .8, roughness: .3 })); ladder.position.set(0, 2.6, 0); van.add(ladder);

  const ground = new T.Mesh(new T.PlaneGeometry(120, 120), std(0x9fbf88, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  const drive = new T.Mesh(new T.PlaneGeometry(6, 14), std(0xb9b2a6, { roughness: .95 })); drive.rotation.x = -PI / 2; drive.position.set(7.5, .01, 6); drive.receiveShadow = true; scene.add(drive);

  const v3 = new T.Vector3();
  S.run(dt => {
    const fp = ease(clamp(S.progress('porch') * 1.6 - .1)), fb = clamp(S.progress('birds') * 1.5 - .05);
    // porch roof morph
    for (let i = 0; i < rpos.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; const flatY = .14 - Math.exp(-((x + .2) ** 2 + (z - .9) ** 2) * 2) * .07; const pitchY = 1.32 * (1 - Math.min(1, Math.abs(x) / (PW / 2 + .25))) + .05; rpos.setY(i, lerp(flatY, pitchY, fp) + (still ? 0 : Math.sin(fp * PI) * Math.sin(x * 4 + S.t * 5) * .04)); }
    rpos.needsUpdate = true; rg.computeVertexNormals();
    pr.material = fp > .5 ? tileM : feltM;
    gable.scale.y = Math.max(.001, fp); barges.forEach(b => { b.visible = fp > .92; }); flatTrim.visible = fp < .5;
    // eaves
    const fe = ease(clamp(fb * 1.7 - .75));
    gap.visible = fe < .99; oldG.visible = fe < .3;
    fascia.position.set(0, H - .12 - (1 - fe) * 3, D / 2 + .5 + (1 - fe) * 2); soffit.position.set(0, H - .3, D / 2 + .25 + (1 - fe) * 3); soffit.visible = fe > .01; fascia.visible = fe > .01;
    comb.position.set(0, H + .02, D / 2 + .45); comb.visible = fe > .95;
    newG.position.set(0, H - .42 - (1 - fe) * 4, D / 2 + .72); newG.visible = fe > .3;
    // birds: peek in the gap, then fly off
    const fly = clamp(fb * 1.7 - .35);
    birds.forEach((b, i) => {
      const u = b.userData, k = ease(clamp(fly * 1.3 - i * .05)); const t = S.t * (12 + i) + u.ph;
      v3.copy(u.dir).multiplyScalar(k * 22); b.position.copy(u.home).add(v3); b.position.y += Math.sin(k * PI) * 2 + (k < .02 && !still ? Math.abs(Math.sin(S.t * 2 + u.ph)) * .08 : 0);
      b.rotation.y = k > .02 ? -Math.atan2(u.dir.z, u.dir.x) : -PI / 2 + Math.sin(S.t + u.ph) * .4;
      const flap = k > .02 && !still ? Math.sin(t) * .9 : .15; u.wl.rotation.x = flap; u.wr.rotation.x = -flap; b.visible = k < .98;
    });
    const a = S.p.a + S.eye.x * .12;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * .8, Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, 0);
  });
}
