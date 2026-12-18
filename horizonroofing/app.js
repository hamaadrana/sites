import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447921852062';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, when = form.querySelector('input[name=when]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Mark, I found you on Google. I need someone to look at ${job}${pc ? ` in ${pc}` : ''}. ${when} Can you give me a quote? I'll send some photos.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 32, shadows: true,
  poses: phone ? {
    hero: { a: .6, r: 34, y: 10, ty: 10, gap: 0, rain: 1 }, jobs: { a: -.5, r: 26, y: 15, ty: 5, gap: 1, rain: .3 }, reviews: { a: .3, r: 30, y: 8, ty: 8, gap: 0, rain: 0 }, quote: { a: 1.2, r: 18, y: 11, ty: 8, gap: 0, rain: .5 }
  } : {
    hero: { a: .55, r: 26, y: 8, ty: 3.4, gap: 0, rain: 1, ox: -5 }, jobs: { a: -.6, r: 24, y: 12, ty: 3.5, gap: 1, rain: .3, ox: 5 }, reviews: { a: .25, r: 24, y: 6, ty: 4, gap: 0, rain: 0, ox: -6 }, quote: { a: 1.0, r: 23, y: 10, ty: 5, gap: 0, rain: .5, ox: 4.5 }
  },
  studio: { bg: 0x9fb0c2, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xdfe8ff, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S, ca = new T.Color(), cb = new T.Color();
  const wet = new T.Color('#8e9fb2'), dry = new T.Color('#bcd3e6');
  scene.background = new T.Color(); scene.fog = new T.Fog(0x9fb0c2, 40, 110);
  const hemi = new T.HemisphereLight(0xe8f0ff, 0x4a5560, 1.1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff2d8, 2.2); sun.position.set(-12, 20, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15 }); scene.add(sun);

  const ground = new T.Mesh(new T.CircleGeometry(60, 48), std(0x6f8a5a, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  const path = new T.Mesh(new T.PlaneGeometry(2, 10), std(0x9a9a94)); path.rotation.x = -PI / 2; path.position.set(1.5, .01, 8); scene.add(path);

  // Sheffield stone/brick terrace end house
  const brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#d8cfc0'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${25 + rr(-6, 6)},${30 + rr(-8, 8)}%,${44 + rr(-7, 7)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(2, 1.4);
  const wallM = std(0xffffff, { map: brick, roughness: .95 });
  const house = new T.Group(); scene.add(house);
  const body = new T.Mesh(new T.BoxGeometry(8, 4, 6), wallM); body.position.y = 2; body.castShadow = body.receiveShadow = true; house.add(body);
  const gable = new T.Shape([new T.Vector2(-3, 0), new T.Vector2(3, 0), new T.Vector2(0, 3)]);
  for (const s of [-1, 1]) { const gm = new T.Mesh(new T.ExtrudeGeometry(gable, { depth: .01, bevelEnabled: false }), wallM); gm.rotation.y = PI / 2; gm.position.set(s * 4, 4, 0); house.add(gm); }
  const winM = std(0x223344, { roughness: .1, metalness: .2 }), frameM = std(0xf4f4f0);
  [[-2.2, 1.4], [2.2, 1.4], [-2.2, 3.1], [2.2, 3.1]].forEach(([x, y]) => { const f = new T.Mesh(new T.BoxGeometry(1.4, 1.1, .1), frameM); f.position.set(x, y, 3.02); house.add(f); const g = new T.Mesh(new T.BoxGeometry(1.2, .9, .12), winM); g.position.set(x, y, 3.03); house.add(g); });
  const door = new T.Mesh(new T.BoxGeometry(1, 2, .1), std(0x1b2a3a)); door.position.set(0, 1, 3.03); house.add(door);

  // rafters and battens show when the roof opens up
  const timber = std(0xc49a6c, { roughness: .8 }), frame = new T.Group(); house.add(frame);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const r = new T.Mesh(new T.BoxGeometry(.12, .2, 4.7), timber); r.position.set(-3.8 + i * .95, 5.45, s * 1.6); r.rotation.x = s * .74; frame.add(r); }
  for (let j = 0; j < 7; j++) for (const s of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(8.6, .06, .1), timber); const t = j / 6; b.position.set(0, lerp(3.95, 6.9, t) + .12, s * lerp(3.3, .15, t)); frame.add(b); }
  const ridgeB = new T.Mesh(new T.BoxGeometry(8.8, .25, .25), timber); ridgeB.position.y = 7; frame.add(ridgeB);

  // tiles: one instanced mesh, each with a home spot and a lifted spot
  const ROWS = 11, COLS = 20, N = ROWS * COLS * 2, tileG = new T.BoxGeometry(.46, .035, .52);
  const tiles = new T.InstancedMesh(tileG, std(0xffffff, { roughness: .6 }), N); tiles.castShadow = true; house.add(tiles);
  const home = [], lift = [], M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  let k = 0;
  for (const s of [-1, 1]) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = r / (ROWS - 1), y = lerp(3.98, 6.95, t) + .2, z = s * lerp(3.4, .2, t), x = -4.4 + c * .46 + (r % 2) * .23;
    const rot = new T.Euler(s * .74 + rr(-.02, .02), 0, rr(-.015, .015));
    home.push({ p: new T.Vector3(x, y, z), r: rot }); lift.push({ p: new T.Vector3(x * 1.15 + rr(-.3, .3), y + 3 + rr(0, 4) + (1 - t) * 2, z * 1.8 + rr(-.5, .5)), r: new T.Euler(rr(-1, 1), rr(-1, 1), rr(-1, 1)), d: rr(0, .35) });
    tiles.setColorAt(k++, ca.set('#3c4652').offsetHSL(0, 0, rr(-.05, .04)));
  }
  const under = new T.Group(); house.add(under);
  for (const s of [-1, 1]) { const u = new T.Mesh(new T.PlaneGeometry(8.9, 4.5), std(0x2c343d, { side: T.DoubleSide })); u.position.set(0, 5.5, s * 1.72); u.rotation.x = s * -.82; under.add(u); }
  const ridge = new T.Mesh(new T.CylinderGeometry(.22, .22, 9, 12, 1, false, 0, PI), std(0x4a3a34)); ridge.rotation.z = PI / 2; ridge.position.y = 7.15; house.add(ridge);
  const chim = new T.Mesh(new T.BoxGeometry(1, 2.4, 1), wallM); chim.position.set(2.6, 7.2, -1); chim.castShadow = true; house.add(chim);
  for (let i = 0; i < 2; i++) { const pot = new T.Mesh(new T.CylinderGeometry(.16, .2, .55, 12), std(0xa0522d)); pot.position.set(2.4 + i * .4, 8.65, -1); house.add(pot); }
  const flash = new T.Mesh(new T.BoxGeometry(1.15, .12, 1.15), std(0x9aa4ad, { metalness: .7, roughness: .3 })); flash.position.set(2.6, 6.15, -1); house.add(flash);
  const gutM = std(0x1b1b1b, { roughness: .4 });
  for (const s of [-1, 1]) { const gut = new T.Mesh(new T.CylinderGeometry(.16, .16, 8.8, 10, 1, true, 0, PI), gutM); gut.rotation.set(0, 0, PI / 2); gut.rotation.x = PI; gut.position.set(0, 3.95, s * 3.55); house.add(gut); }
  const pipe = new T.Mesh(new T.CylinderGeometry(.09, .09, 3.9, 8), gutM); pipe.position.set(4.25, 1.95, 3.55); house.add(pipe);

  // rain
  const RN = phone ? 900 : 1600, rp = new Float32Array(RN * 6), drops = [];
  for (let i = 0; i < RN; i++) drops.push({ x: rr(-16, 16), y: rr(0, 22), z: rr(-16, 16), v: rr(16, 22) });
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
  const rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xdfe8f2, transparent: true, opacity: .6 })); scene.add(rain);
  const roofY = (x, z) => (Math.abs(x) < 4.4 && Math.abs(z) < 3.4) ? 7.2 - Math.abs(z) * .9 : 0;

  // a dripping ceiling in the hero: drops falling from the gutter corner
  S.run(dt => {
    const gap = S.p.gap, rainK = S.p.rain;
    scene.background.copy(wet).lerp(dry, 1 - rainK); scene.fog.color.copy(scene.background);
    document.body.style.background = '#' + scene.background.getHexString();
    sun.intensity = lerp(.6, 2.4, 1 - rainK); hemi.intensity = lerp(.9, 1.2, 1 - rainK);
    for (let i = 0; i < N; i++) {
      const h = home[i], l = lift[i], t = ease(clamp((gap - l.d) / (1 - l.d * .9)));
      v.lerpVectors(h.p, l.p, t); e.set(lerp(h.r.x, l.r.x, t), lerp(h.r.y, l.r.y, t), lerp(h.r.z, l.r.z, t)); q.setFromEuler(e);
      M.compose(v, q, one); tiles.setMatrixAt(i, M);
    }
    tiles.instanceMatrix.needsUpdate = true; frame.visible = gap > .02; under.visible = gap < .3;
    rain.material.opacity = .55 * rainK; rain.visible = rainK > .02;
    if (rain.visible) for (let i = 0; i < RN; i++) {
      const d = drops[i]; if (!still) d.y -= d.v * dt;
      if (d.y < roofY(d.x, d.z) * (1 - gap)) { d.y = rr(18, 24); d.x = rr(-16, 16); d.z = rr(-16, 16); }
      rp.set([d.x, d.y, d.z, d.x + .02, d.y + .45, d.z], i * 6);
    }
    rg.attributes.position.needsUpdate = true;
    const a = S.p.a + S.eye.x * .25;
    cam.position.set(Math.sin(a) * S.p.r + (S.p.ox ?? 0) * Math.cos(a), S.p.y + S.eye.y * 1.5, Math.cos(a) * S.p.r - (S.p.ox ?? 0) * Math.sin(a));
    cam.lookAt((S.p.ox ?? 0) * Math.cos(a), S.p.ty, -(S.p.ox ?? 0) * Math.sin(a));
  });
}
