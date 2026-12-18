import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447523829279';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim(), nm = document.getElementById('nm').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Dave and Samantha${nm ? `, it's ${nm}` : ''}. I found you on Google. Could you take a look at ${job} for me${pc ? ` in ${pc}` : ''}?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 30, shadows: true,
  poses: phone ? {
    hero: { r: 40, y: 12, ty: 10, ox: 0, day: 0 }, us: { r: 32, y: 9, ty: 6.5, ox: 0, day: .25 }, jobs: { r: 36, y: 15, ty: 7, ox: 0, day: .5 }, reviews: { r: 32, y: 8, ty: 6.5, ox: 0, day: .75 }, quote: { r: 38, y: 14, ty: 8, ox: 0, day: 1 }
  } : {
    hero: { r: 30, y: 9, ty: 1.6, ox: -7.5, day: 0 }, us: { r: 27, y: 7, ty: 1.8, ox: 7, day: .25 }, jobs: { r: 29, y: 12, ty: 1.2, ox: -7.5, day: .5 }, reviews: { r: 27, y: 6, ty: 1.8, ox: 7, day: .75 }, quote: { r: 28, y: 10, ty: 1.4, ox: -7.5, day: 1 }
  },
  studio: { bg: 0x20302a, lights: [[0xffffff, 2.5, [-5, 6, 4], 5, 5], [0xffd9a0, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  const sky = new T.Color(); scene.background = sky; scene.fog = new T.Fog(0x20302a, 40, 80);
  const hemi = new T.HemisphereLight(0xbcd0ff, 0x20302a, .6); scene.add(hemi);
  const moon = new T.DirectionalLight(0xbcd0ff, 1.2); moon.position.set(-8, 14, 8); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(moon);
  const spin = new T.Group(); scene.add(spin);
  // snowy island
  const isle = new T.Mesh(new T.CylinderGeometry(7, 6.2, 1.4, 48, 1), std(0xf7f7ff, { roughness: .9 })); isle.position.y = -.7; isle.receiveShadow = true; spin.add(isle);
  const soil = new T.Mesh(new T.CylinderGeometry(6.2, 3, 3, 48, 1), std(0x4a3b30, { roughness: 1 })); soil.position.y = -2.9; spin.add(soil);
  // cottage: stone walls, slate roof, chimney
  const stone = tex(256, 256, (g, w, h) => { g.fillStyle = '#9a8c78'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `hsl(${30 + rr(-8, 8)},${18 + rr(-6, 6)}%,${58 + rr(-10, 8)}%)`; g.beginPath(); g.roundRect(rr(0, w), rr(0, h), rr(24, 50), rr(14, 26), 6); g.fill(); } });
  const wallM = std(0xffffff, { map: stone, roughness: .95 });
  const house = new T.Group(); spin.add(house);
  const body = new T.Mesh(new T.BoxGeometry(5.4, 3, 3.6), wallM); body.position.y = 1.5; body.castShadow = body.receiveShadow = true; house.add(body);
  const sh = new T.Shape([new T.Vector2(-2.2, 0), new T.Vector2(2.2, 0), new T.Vector2(0, 2.3)]);
  const gab = new T.ExtrudeGeometry(sh, { depth: 5.4, bevelEnabled: false }); gab.translate(0, 0, -2.7); gab.rotateY(PI / 2);
  const g2 = new T.Mesh(gab, wallM); g2.position.y = 3; house.add(g2);
  const roofM = std(0x3c4450, { roughness: .6 }), snowM = std(0xffffff, { roughness: .8 });
  const slope = Math.atan2(2.3, 2.2), len = Math.hypot(2.3, 2.2) + .35;
  const roofs = [], snows = [];
  for (const s of [-1, 1]) {
    const r = new T.Mesh(new T.BoxGeometry(6, .14, len), roofM); r.position.set(0, 3 + 1.15, s * 1.05); r.rotation.x = s * slope; r.castShadow = true; house.add(r); roofs.push(r);
    const sn = new T.Mesh(new T.BoxGeometry(6.05, .22, len), snowM); sn.position.set(0, 3 + 1.15 + .14, s * 1.12); sn.rotation.x = s * slope; house.add(sn); snows.push(sn);
  }
  const chim = new T.Mesh(new T.BoxGeometry(.8, 2, .8), wallM); chim.position.set(1.8, 5, -.6); chim.castShadow = true; house.add(chim);
  const pot = new T.Mesh(new T.CylinderGeometry(.2, .24, .5, 12), std(0xa0522d)); pot.position.set(1.8, 6.2, -.6); house.add(pot);
  // gutters + fascia (white)
  for (const s of [-1, 1]) { const f = new T.Mesh(new T.BoxGeometry(6, .25, .08), std(0xf5f5f0)); f.position.set(0, 3.02, s * 2.25); house.add(f); const gt = new T.Mesh(new T.CylinderGeometry(.1, .1, 6, 10, 1, true, 0, PI), std(0x222222)); gt.rotation.z = PI / 2; gt.rotation.x = PI; gt.position.set(0, 2.95, s * 2.35); house.add(gt); }
  // warm windows + door
  const winM = new T.MeshStandardMaterial({ color: 0x332211, emissive: 0xffb347, emissiveIntensity: 1.6 });
  for (const [x, y] of [[-1.6, 1.6], [1.6, 1.6]]) { const w = new T.Mesh(new T.BoxGeometry(1, 1, .08), winM); w.position.set(x, y, 1.81); house.add(w); const fr = new T.Mesh(new T.BoxGeometry(1.15, .1, .2), std(0xf3eadb)); fr.position.set(x, y - .55, 1.85); house.add(fr); }
  const door = new T.Mesh(new T.BoxGeometry(.9, 1.8, .08), std(0x2f4a3f)); door.position.set(0, .9, 1.81); house.add(door);
  const glow = new T.PointLight(0xffa040, 12, 7); glow.position.set(0, 1.5, 3); house.add(glow);
  // fir trees
  for (const [x, z, s] of [[-4.6, -1.5, 1.2], [-4, 2.5, .9], [4.4, 2.2, 1], [3.8, -3.2, 1.3], [-1.5, -4.6, 1]]) {
    const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); spin.add(t);
    for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.ConeGeometry(1 - i * .25, 1.3, 8), std(0x2e5a44, { flatShading: true })); c.position.y = .9 + i * .7; c.castShadow = true; t.add(c); const cap = new T.Mesh(new T.ConeGeometry((1 - i * .25) * .55, .5, 8), snowM); cap.position.y = 1.35 + i * .7; t.add(cap); }
  }
  // path
  const path = new T.Mesh(new T.PlaneGeometry(1.2, 4.5), std(0xcfc6b8)); path.rotation.x = -PI / 2; path.position.set(0, .01, 4); spin.add(path);
  // snow + chimney smoke
  const SN = phone ? 500 : 900, sp = new Float32Array(SN * 3), flakes = [];
  for (let i = 0; i < SN; i++) flakes.push({ x: rr(-12, 12), y: rr(0, 16), z: rr(-12, 12), v: rr(.6, 1.4), w: rr(0, 6) });
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const snow = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: .09, transparent: true })); scene.add(snow);
  const puffs = []; for (let i = 0; i < 8; i++) { const p = new T.Mesh(new T.SphereGeometry(.3, 10, 8), new T.MeshStandardMaterial({ color: 0xdddddd, transparent: true, opacity: .5 })); p.userData.t = i / 8; house.add(p); puffs.push(p); }

  let rotY = -.5, vel = 0;
  S.drag(e => { if (!e.start) { vel = e.dx * .01; rotY += e.dx * .01; } });
  const night = new T.Color('#20302a'), morn = new T.Color('#c9d6d0');
  S.run(dt => {
    const d = S.p.day;
    sky.copy(night).lerp(morn, ease(d)); scene.fog.color.copy(sky); document.body.style.background = '#' + sky.getHexString();
    moon.intensity = lerp(1.1, 2.4, d); moon.color.copy(new T.Color(0xbcd0ff).lerp(new T.Color(0xfff2dc), d)); hemi.intensity = lerp(.55, 1.2, d);
    winM.emissiveIntensity = lerp(1.6, .25, d); glow.intensity = lerp(12, 0, d);
    // snow on the roof thins as the day warms up
    for (const s of snows) { s.scale.y = Math.max(.01, 1 - d * .95); s.visible = d < .98; }
    if (!S.held) { vel *= .95; rotY += vel + (still ? 0 : dt * .06); }
    spin.rotation.y = rotY;
    const fall = lerp(1, .15, d);
    for (let i = 0; i < SN; i++) { const f = flakes[i]; if (!still) { f.y -= f.v * dt * 1.4; f.w += dt; } if (f.y < 0) { f.y = 16; f.x = rr(-12, 12); f.z = rr(-12, 12); } sp.set([f.x + Math.sin(f.w) * .3, f.y, f.z], i * 3); }
    sg.attributes.position.needsUpdate = true; snow.material.opacity = fall;
    for (const p of puffs) { if (!still) p.userData.t = (p.userData.t + dt * .18) % 1; const t = p.userData.t; p.position.set(1.8 + t * 1.2, 6.5 + t * 3, -.6 - t * .5); p.scale.setScalar(.6 + t * 1.6); p.material.opacity = (1 - t) * .45; }
    const a = .15 + S.eye.x * .1, ox = S.p.ox;
    cam.position.set(Math.sin(a) * S.p.r + ox * Math.cos(a), S.p.y + S.eye.y, Math.cos(a) * S.p.r - ox * Math.sin(a));
    cam.lookAt(ox * Math.cos(a), S.p.ty, -ox * Math.sin(a));
  });
}
