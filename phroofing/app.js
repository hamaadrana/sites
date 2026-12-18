import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447921542378';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Nick, I found PH Roofing on Google. I'm after a quote for ${job}${pc ? ` in ${pc}` : ''}.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 30, shadows: true,
  poses: phone ? {
    hero: { a: .7, r: 30, y: 14, tx: 0, ty: 6, tz: 2.3 }, fallsec: { a: 1.4, r: 22, y: 8, tx: 0, ty: 5, tz: 2.3 }, grp: { a: .3, r: 19, y: 14, tx: 0, ty: 3.5, tz: 2.3 }, jobs: { a: -.6, r: 28, y: 10, tx: 0, ty: 5, tz: 2.3 }, reviews: { a: 1.3, r: 34, y: 9, tx: 0, ty: 6, tz: 2.3 }, quote: { a: .1, r: 32, y: 8, tx: 0, ty: 6, tz: 2.3 }
  } : {
    hero: { a: .7, r: 23, y: 11, tx: -5.5, ty: 1.5, tz: 2.3 }, fallsec: { a: 1.4, r: 17, y: 6, tx: 0, ty: 2.6, tz: 5.5 }, grp: { a: .45, r: 18, y: 12, tx: 4.8, ty: 2.4, tz: 2.3 }, jobs: { a: -.6, r: 22, y: 8, tx: 6, ty: 2, tz: 2.3 }, reviews: { a: 1.3, r: 28, y: 7, tx: -7, ty: 4, tz: 2.3 }, quote: { a: .1, r: 24, y: 6, tx: 6, ty: 2.4, tz: 2.3 }
  },
  studio: { bg: 0xeef1f2, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xe6fffb, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0xeef1f2); scene.fog = new T.Fog(0xeef1f2, 40, 140);
  scene.add(new T.HemisphereLight(0xffffff, 0x8c9496, 1.2));
  const sun = new T.DirectionalLight(0xffffff, 2.5); sun.position.set(-8, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -6 }); sun.shadow.bias = -.0005; scene.add(sun);
  const ground = new T.Mesh(new T.PlaneGeometry(200, 200), std(0xbccab0, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  const patio = new T.Mesh(new T.PlaneGeometry(14, 6), std(0xc9c3b6, { roughness: .9 })); patio.rotation.x = -PI / 2; patio.position.set(0, .01, 6.5); patio.receiveShadow = true; scene.add(patio);

  const brick = tex(512, 256, (g, w, h) => { g.fillStyle = '#d3ccc2'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${22 + rr(-4, 4)},${30 + rr(-6, 6)}%,${46 + rr(-6, 6)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 21.3 + 2, 60, 18); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping;
  const wb = brick.clone(); wb.repeat.set(3, 2.4); wb.needsUpdate = true;
  const house = new T.Mesh(new T.BoxGeometry(12, 8, 6), std(0xffffff, { map: wb, roughness: .95 })); house.position.set(0, 4, -3); house.castShadow = house.receiveShadow = true; scene.add(house);
  const frame = std(0xffffff, { roughness: .35 }), glass = std(0x1f2e38, { roughness: .05, metalness: .45 });
  for (const x of [-3, 3]) { const f = new T.Mesh(new T.BoxGeometry(2, 1.5, .1), frame); f.position.set(x, 5.8, .02); const g = new T.Mesh(new T.BoxGeometry(1.75, 1.25, .12), glass); g.position.copy(f.position); scene.add(f, g); }
  // the extension
  const EW = 7, ED = 4.6, EH = 3;
  const eb = brick.clone(); eb.repeat.set(2, 1); eb.needsUpdate = true;
  const ext = new T.Mesh(new T.BoxGeometry(EW, EH, ED), std(0xffffff, { map: eb, roughness: .95 })); ext.position.set(0, EH / 2, ED / 2); ext.castShadow = ext.receiveShadow = true; scene.add(ext);
  const bif = new T.Mesh(new T.BoxGeometry(4.2, 2.2, .1), glass); bif.position.set(0, 1.2, ED + .02); scene.add(bif);
  for (let i = 0; i <= 4; i++) { const m = new T.Mesh(new T.BoxGeometry(.08, 2.3, .14), std(0x30363a)); m.position.set(-2.1 + i * 1.05, 1.2, ED + .04); scene.add(m); }
  // joists, firrings and deck (deck tilts with the fall, hinged at the wall)
  const deckPivot = new T.Group(); deckPivot.position.set(0, EH + .25, 0); scene.add(deckPivot);
  const joistM = std(0xc69c68, { roughness: .85 });
  for (let i = 0; i < 8; i++) { const j = new T.Mesh(new T.BoxGeometry(.12, .25, ED + .3), joistM); j.position.set(-EW / 2 + .2 + i * (EW - .4) / 7, EH + .12, ED / 2); scene.add(j); }
  const fallMax = Math.atan(.28 / ED);
  const firrings = []; for (let i = 0; i < 8; i++) { const sh = new T.Shape([new T.Vector2(0, 0), new T.Vector2(ED + .3, 0), new T.Vector2(0, .3)]); const g = new T.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: false }); g.rotateY(-PI / 2); const m = new T.Mesh(g, std(0xe0bb82, { roughness: .8 })); m.userData.x = -EW / 2 + .15 + i * (EW - .4) / 7; m.position.set(m.userData.x, EH + .25, -.15); m.castShadow = true; scene.add(m); firrings.push(m); }
  const deckG = new T.BoxGeometry(EW + .3, .1, ED + .4); deckG.translate(0, .05, (ED + .4) / 2 - .1);
  const felt = tex(256, 256, (g, w, h) => { g.fillStyle = '#3e4143'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2c2e'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 44 + 20); g.lineTo(w, i * 44 + 22); g.stroke(); } g.strokeStyle = '#1b1c1d'; g.lineWidth = 1.5; for (let i = 0; i < 18; i++) { g.beginPath(); let x = rr(0, w), y = rr(0, h); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rr(-20, 20); y += rr(-20, 20); g.lineTo(x, y); } g.stroke(); } });
  const deck = new T.Mesh(deckG, std(0xffffff, { map: felt, roughness: .9 })); deck.castShadow = deck.receiveShadow = true; deckPivot.add(deck);
  const grpG = new T.BoxGeometry(1, .04, ED + .5); grpG.translate(.5, .12, (ED + .5) / 2 - .15);
  const grp = new T.Mesh(grpG, std(0x34505c, { roughness: .12, clearcoat: 1, clearcoatRoughness: .05, metalness: .1 })); grp.position.x = -EW / 2 - .15; deckPivot.add(grp);
  const trim = new T.Mesh(new T.BoxGeometry(EW + .4, .14, .1), std(0x22272a, { roughness: .3 })); trim.position.set(0, .1, ED + .3); deckPivot.add(trim);
  const roller = new T.Mesh(new T.CylinderGeometry(.14, .14, ED + .3, 16), std(0xf4f4f0, { roughness: .9 })); roller.rotation.x = PI / 2; roller.position.set(0, .3, (ED) / 2); deckPivot.add(roller);
  const handle = new T.Mesh(new T.CylinderGeometry(.03, .03, 2.2, 8), std(0x0fb5ae)); handle.rotation.z = .9; handle.position.set(-.9, 1, ED / 2); roller.add(handle); handle.rotation.set(0, 0, 0); handle.position.set(0, 0, 0);
  // puddle on the flat roof
  const puddle = new T.Mesh(new T.CircleGeometry(1.6, 40), std(0x6aa5c7, { roughness: .05, metalness: .3, transparent: true, opacity: .75 })); puddle.rotation.x = -PI / 2; puddle.scale.set(1.3, .9, 1); puddle.position.set(.5, .13, ED / 2); deckPivot.add(puddle);
  // gutter + runoff
  const gut = new T.Mesh(new T.CylinderGeometry(.16, .16, EW + .4, 12, 1, true, 0, PI), std(0x1e2326, { side: T.DoubleSide, roughness: .3 })); gut.rotation.set(PI, 0, PI / 2); gut.position.set(0, EH + .05, ED + .55); scene.add(gut);
  const RN = 140, rp = new Float32Array(RN * 3), rd = []; for (let i = 0; i < RN; i++) rd.push({ x: rr(-EW / 2, EW / 2), t: rr(0, 1) });
  const rgeo = new T.BufferGeometry(); rgeo.setAttribute('position', new T.BufferAttribute(rp, 3));
  const runoff = new T.Points(rgeo, new T.PointsMaterial({ color: 0x3e9fd6, size: .08 })); scene.add(runoff);
  // Chesterfield's crooked spire on the skyline
  const sp = new T.Group(); sp.position.set(-30, 0, -70); scene.add(sp);
  const tower = new T.Mesh(new T.BoxGeometry(6, 18, 6), std(0xc8bda8, { roughness: .95 })); tower.position.y = 9; sp.add(tower);
  const cone = new T.ConeGeometry(3.6, 22, 8, 24, true); const cp = cone.attributes.position; const v = new T.Vector3();
  for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); const t = (v.y + 11) / 22, a = t * .9, c = Math.cos(a), s = Math.sin(a); cp.setXYZ(i, v.x * c - v.z * s + t * t * 2.2, v.y, v.x * s + v.z * c); }
  cone.computeVertexNormals();
  const herring = tex(128, 256, (g, w, h) => { g.fillStyle = '#4e5a5e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6f7d80'; g.lineWidth = 4; for (let y = -20; y < h + 20; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(w / 2, y + 12); g.lineTo(w, y); g.stroke(); } });
  const spire = new T.Mesh(cone, std(0xffffff, { map: herring, roughness: .7, side: T.DoubleSide })); spire.position.y = 29; sp.add(spire);

  const fallEl = document.getElementById('fall'); let lastF = '';
  S.run(dt => {
    const f1 = clamp(S.progress('fallsec') * 1.4 - .05), f2 = clamp(S.progress('grp') * 1.4 - .05);
    firrings.forEach((m, i) => { const k = ease(clamp(f1 * 1.8 - i * .06 - .1)); m.position.x = m.userData.x - (1 - k) * 12; m.visible = k > .001; });
    const tk = ease(clamp(f1 * 1.6 - .55)), tilt = tk * fallMax; deckPivot.rotation.x = tilt; deckPivot.position.y = EH + .25 + .3 * tk;
    const deg = (tilt * 180 / PI).toFixed(1) + '°'; if (deg !== lastF) { fallEl.textContent = deg; lastF = deg; }
    const pk = 1 - ease(clamp(f1 * 2 - .9)); puddle.scale.set(1.3 * Math.max(.001, pk), .9 * Math.max(.001, pk), 1); puddle.position.z = ED / 2 + (1 - pk) * 1.8; puddle.visible = pk > .01;
    const g = ease(clamp(f2 * 1.3)); grp.scale.x = Math.max(.001, g * (EW + .3)); grp.visible = g > .001;
    roller.visible = g > .001 && g < .999; roller.position.x = -EW / 2 - .15 + g * (EW + .3); if (!still) roller.rotation.y = 0;
    const flowing = tilt > fallMax * .6; runoff.visible = flowing && S.w('quote') < .6;
    for (let i = 0; i < RN; i++) { const d = rd[i]; if (!still) d.t += dt * .55; if (d.t > 1) d.t -= 1; const z = d.t < .7 ? d.t / .7 * (ED + .2) : ED + .5; const y = d.t < .7 ? EH + .4 + .3 * tk - Math.tan(tilt) * z : EH + .1 - (d.t - .7) * 4; rp.set([d.x, y, z], i * 3); }
    rgeo.attributes.position.needsUpdate = true;
    const a = S.p.a + S.eye.x * .12;
    const tz = S.p.tz || 0;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * .8, tz + Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, tz);
  });
}
