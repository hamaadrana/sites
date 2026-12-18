import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447375335505';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, where = form.querySelector('input[name=where]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Purefix, I found you on Google. I've got ${job} ${where}${pc ? ` in ${pc}` : ''}. Could you take a look and give me a quote? I'll send some photos.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 32, shadows: true,
  poses: phone ? {
    hero: { a: .75, r: 26, y: 15, ty: 5.5, ox: 0, rain: 1 }, flat: { a: .15, r: 14, y: 19, ty: 5, ox: 0, rain: .6 }, jobs: { a: -.6, r: 22, y: 9, ty: 6, ox: 0, rain: .2 }, reviews: { a: 1.4, r: 22, y: 11, ty: 6, ox: 0, rain: 0 }, quote: { a: .4, r: 24, y: 14, ty: 7, ox: 0, rain: .1 }
  } : {
    hero: { a: .75, r: 21, y: 11, ty: 2.4, ox: -5, rain: 1 }, flat: { a: .12, r: 13, y: 15, ty: 2.6, ox: -4.2, rain: .6 }, jobs: { a: -.6, r: 19, y: 8, ty: 2.5, ox: 5, rain: .2 }, reviews: { a: 1.35, r: 18, y: 7, ty: 2.5, ox: -5, rain: 0 }, quote: { a: .4, r: 18, y: 10, ty: 2.5, ox: 5, rain: .1 }
  },
  studio: { bg: 0x1a2328, lights: [[0x9fe8ff, 2, [-5, 6, 4], 5, 5], [0xffffff, 1.5, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  const bg = new T.Color(0x0f1417); scene.background = bg; scene.fog = new T.Fog(0x0f1417, 25, 60);
  scene.add(new T.HemisphereLight(0x9ab8c8, 0x0a0d10, .9));
  const moon = new T.DirectionalLight(0xcfe6ff, 2.2); moon.position.set(-8, 16, 6); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); scene.add(moon);
  const rim = new T.PointLight(0x21d4bd, 40, 30); rim.position.set(6, 6, -4); scene.add(rim);

  const brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#5b5550'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${18 + rr(-5, 5)},${25 + rr(-8, 8)}%,${30 + rr(-6, 6)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(2.5, 1);
  const wallM = std(0xffffff, { map: brick, roughness: .95 });
  const ext = new T.Mesh(new T.BoxGeometry(9, 3, 6), wallM); ext.position.set(0, 1.5, 0); ext.castShadow = ext.receiveShadow = true; scene.add(ext);
  const b2 = brick.clone(); b2.repeat.set(4, 2.4); b2.needsUpdate = true;
  const main = new T.Mesh(new T.BoxGeometry(14, 8, 6), std(0xffffff, { map: b2, roughness: .95 })); main.position.set(0, 4, -6); main.castShadow = main.receiveShadow = true; scene.add(main);
  const mroof = new T.Mesh(new T.CylinderGeometry(.01, 4.6, 14.4, 4, 1), std(0x2a3035)); mroof.rotation.set(0, 0, PI / 2); mroof.rotation.x = PI / 4; mroof.scale.set(1, 1, .8); mroof.position.set(0, 10, -6); scene.add(mroof);
  // patio doors with warm light
  const glow = std(0xffc98a, { emissive: 0xffa040, emissiveIntensity: 1.4 });
  const door = new T.Mesh(new T.BoxGeometry(3.6, 2.1, .1), glow); door.position.set(-1.5, 1.1, 3.01); scene.add(door);
  const win = new T.Mesh(new T.BoxGeometry(1.6, 1.2, .1), glow); win.position.set(3, 1.6, 3.01); scene.add(win);
  const warm = new T.PointLight(0xffa860, 25, 10); warm.position.set(-1, 1.5, 4.5); scene.add(warm);
  const ground = new T.Mesh(new T.PlaneGeometry(80, 80), std(0x14191c, { roughness: .4, metalness: .3 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);

  // old felt: cracked, patchy
  const felt = tex(512, 512, (g, w, h) => { g.fillStyle = '#2c2a28'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${rr(60, 110)},${rr(55, 95)},${rr(45, 80)},${rr(.1, .35)})`; g.beginPath(); g.arc(rr(0, w), rr(0, h), rr(4, 40), 0, 7); g.fill(); } g.strokeStyle = '#11100f'; for (let i = 0; i < 50; i++) { g.lineWidth = rr(1, 3); g.beginPath(); let x = rr(0, w), y = rr(0, h); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += rr(-30, 30); y += rr(-30, 30); g.lineTo(x, y); } g.stroke(); } });
  const RW = 9.2, RD = 6.2, top = 3.02;
  const old = new T.Mesh(new T.PlaneGeometry(RW, RD), std(0xffffff, { map: felt, roughness: .9 })); old.rotation.x = -PI / 2; old.position.y = top; old.receiveShadow = true; scene.add(old);
  // new membrane grows behind the roll
  const memG = new T.PlaneGeometry(1, RD); memG.translate(.5, 0, 0);
  const mem = new T.Mesh(memG, std(0x3b4449, { roughness: .35, clearcoat: .8, clearcoatRoughness: .3 })); mem.rotation.x = -PI / 2; mem.position.set(-RW / 2, top + .02, 0); mem.receiveShadow = true; scene.add(mem);
  const roll = new T.Mesh(new T.CylinderGeometry(.38, .38, RD + .2, 24), std(0x3b4449, { roughness: .4, clearcoat: .6 })); roll.rotation.x = PI / 2; roll.castShadow = true; scene.add(roll);
  const core = new T.Mesh(new T.CylinderGeometry(.12, .12, RD + .5, 12), std(0x21d4bd, { emissive: 0x21d4bd, emissiveIntensity: .6 })); core.rotation.x = PI / 2; scene.add(core);
  // edge trims
  const trimM = std(0x5a646a, { metalness: .6, roughness: .3 });
  for (const s of [-1, 1]) { const t = new T.Mesh(new T.BoxGeometry(RW + .3, .25, .15), trimM); t.position.set(0, top + .05, s * (RD / 2 + .05)); scene.add(t); }
  const tE = new T.Mesh(new T.BoxGeometry(.15, .25, RD + .3), trimM); tE.position.set(RW / 2 + .05, top + .05, 0); scene.add(tE);

  // puddles + ripples
  const pudM = new T.MeshPhysicalMaterial({ color: 0x0b1a22, roughness: .02, metalness: .9, transparent: true, opacity: .85 });
  const puddles = [];
  for (let i = 0; i < 6; i++) { const p = new T.Mesh(new T.CircleGeometry(1, 28), pudM.clone()); p.scale.set(rr(.7, 1.4), rr(.5, .9), 1); p.rotation.x = -PI / 2; p.position.set(rr(-3.6, 3.4), top + .03, rr(-1.8, 1.8)); scene.add(p); puddles.push(p); }
  const ringG = new T.RingGeometry(.9, 1, 32), rings = [];
  for (let i = 0; i < 18; i++) { const r = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0, depthWrite: false })); r.rotation.x = -PI / 2; r.userData = { t: rr(0, 1), p: puddles[i % 6] }; scene.add(r); rings.push(r); }
  // drip inside: a single drop falling from the ceiling, through the glass
  // rain
  const RN = phone ? 700 : 1400, rp = new Float32Array(RN * 6), drops = [];
  for (let i = 0; i < RN; i++) drops.push({ x: rr(-14, 14), y: rr(0, 20), z: rr(-12, 12), v: rr(14, 20) });
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
  const rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xa8d8ea, transparent: true, opacity: .5 })); scene.add(rain);

  const pct = document.getElementById('pct');
  S.run(dt => {
    const k = clamp(S.progress('flat') * 1.35 - .1), lay = ease(k), x = -RW / 2 + lay * RW;
    mem.scale.x = Math.max(.001, lay * RW); mem.visible = lay > .002;
    const rr0 = .38 * (1 - lay * .7); roll.scale.set(rr0 / .38, 1, rr0 / .38); roll.position.set(x, top + rr0, 0); roll.rotation.y = 0; roll.rotation.z = -lay * 40;
    core.position.copy(roll.position); roll.visible = core.visible = lay < .995;
    pct.textContent = Math.round(lay * 100);
    for (const p of puddles) p.visible = p.position.x - p.scale.x * .6 > x;
    const rk = S.p.rain;
    for (const r of rings) { const d = r.userData; if (!still) d.t += dt * 1.2; if (d.t > 1) { d.t = 0; const p = d.p; r.position.set(p.position.x + rr(-.5, .5) * p.scale.x, top + .05, p.position.z + rr(-.4, .4) * p.scale.y); } const s = .05 + d.t * .4; r.scale.set(s, s, s); r.material.opacity = (1 - d.t) * .7 * rk * (d.p.visible ? 1 : 0); }
    rain.visible = rk > .02; rain.material.opacity = .5 * rk;
    if (rain.visible) for (let i = 0; i < RN; i++) { const d = drops[i]; if (!still) d.y -= d.v * dt; const floor = (Math.abs(d.x) < RW / 2 && Math.abs(d.z) < RD / 2) ? top : 0; if (d.y < floor) { d.y = rr(16, 22); d.x = rr(-14, 14); d.z = rr(-12, 12); } rp.set([d.x, d.y, d.z, d.x + .03, d.y + .5, d.z], i * 6); }
    rg.attributes.position.needsUpdate = true;
    const a = S.p.a + S.eye.x * .15, ox = S.p.ox;
    cam.position.set(Math.sin(a) * S.p.r + ox * Math.cos(a), S.p.y + S.eye.y, Math.cos(a) * S.p.r - ox * Math.sin(a));
    cam.lookAt(ox * Math.cos(a), S.p.ty, -ox * Math.sin(a));
  });
}
