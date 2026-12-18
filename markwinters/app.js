import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447976845678';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Mark, I found you on Google. Could you come and look at ${job}${pc ? ` (${pc})` : ''}? Happy to send photos.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 30, shadows: true,
  poses: phone ? {
    hero: { a: .45, r: 20, y: 6, tx: 0, ty: 7.5 }, dress: { a: .25, r: 15, y: 9, tx: 0, ty: 6.5 }, dress2: { a: -.35, r: 14, y: 8, tx: 0, ty: 6.2 }, jobs: { a: -.7, r: 22, y: 5, tx: 0, ty: 6 }, reviews: { a: .8, r: 22, y: 3, tx: 0, ty: 6.5 }, quote: { a: -.2, r: 24, y: 4, tx: 0, ty: 7 }
  } : {
    hero: { a: .45, r: 17, y: 5.5, tx: -3.6, ty: 3.4 }, dress: { a: .3, r: 11, y: 7.5, tx: -2.6, ty: 4 }, dress2: { a: -.3, r: 10.5, y: 7, tx: -2.4, ty: 4 }, jobs: { a: -.6, r: 16, y: 4, tx: 3.5, ty: 3.4 }, reviews: { a: .75, r: 18, y: 2.5, tx: 4, ty: 3.6 }, quote: { a: -.25, r: 17, y: 4, tx: 4, ty: 3.4 }
  },
  studio: { bg: 0xefe9dd, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xfff1dc, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0xefe9dd); scene.fog = new T.Fog(0xefe9dd, 30, 70);
  scene.add(new T.HemisphereLight(0xffffff, 0x8f8676, 1.15));
  const sun = new T.DirectionalLight(0xffffff, 2.5); sun.position.set(7, 12, 10); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 12, bottom: -2 }); sun.shadow.bias = -.0005; scene.add(sun);

  // York limestone ashlar
  const ashlar = tex(512, 512, (g, w, h) => { g.fillStyle = '#d6ccb6'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(${38 + rr(-4, 4)},${18 + rr(-5, 5)}%,${79 + rr(-5, 4)}%)`; g.fillRect(x * 128 + (y % 2) * 64 + 2, y * 64 + 2, 124, 60); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(120,100,70,${rr(.02, .08)})`; g.fillRect(x * 128 + (y % 2) * 64 + rr(0, 124), y * 64 + rr(0, 60), rr(1, 6), rr(1, 4)); } } });
  ashlar.wrapS = ashlar.wrapT = T.RepeatWrapping; ashlar.repeat.set(4, 2.5);
  const stoneM = std(0xffffff, { map: ashlar, roughness: .95 });
  const wall = new T.Mesh(new T.BoxGeometry(18, 11, .6), stoneM); wall.position.set(0, 5.5, -.3); wall.receiveShadow = true; scene.add(wall);
  const ground = new T.Mesh(new T.PlaneGeometry(80, 80), std(0xb7ad98, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  const path = new T.Mesh(new T.PlaneGeometry(18, 3.4), std(0x9c9586, { roughness: .9 })); path.rotation.x = -PI / 2; path.position.set(0, .01, 3.2); path.receiveShadow = true; scene.add(path);

  // canted bay window
  const H = 3.2, top = H + 1.05;
  const P = [new T.Vector2(-2.4, 0), new T.Vector2(-1.6, 1.3), new T.Vector2(1.6, 1.3), new T.Vector2(2.4, 0)];
  const frameM = std(0xf7f6f1, { roughness: .35 }), glassM = std(0x26323b, { roughness: .04, metalness: .5 });
  const bay = new T.Group(); scene.add(bay);
  for (let s = 0; s < 3; s++) {
    const a = P[s], b = P[s + 1], len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(.5), ang = Math.atan2(b.y - a.y, b.x - a.x);
    const face = new T.Group(); face.position.set(mid.x, 0, mid.y); face.rotation.y = -ang; bay.add(face);
    const plinth = new T.Mesh(new T.BoxGeometry(len + .1, .8, .35), stoneM); plinth.position.y = .4; plinth.castShadow = true; face.add(plinth);
    const sill = new T.Mesh(new T.BoxGeometry(len + .2, .12, .45), stoneM); sill.position.set(0, .86, .03); face.add(sill);
    const gl = new T.Mesh(new T.BoxGeometry(len - .2, 2.15, .06), glassM); gl.position.set(0, 2.0, 0); face.add(gl);
    const fr = (w, h, x, y) => { const m = new T.Mesh(new T.BoxGeometry(w, h, .14), frameM); m.position.set(x, y, .02); m.castShadow = true; face.add(m); };
    fr(len, .14, 0, .97); fr(len, .16, 0, 3.12); fr(.14, 2.3, -len / 2 + .07, 2.05); fr(.14, 2.3, len / 2 - .07, 2.05); fr(len - .2, .08, 0, 2.05);
    const bars = Math.max(1, Math.round(len / 1.1)); for (let i = 1; i < bars; i++) fr(.05, 2.15, -len / 2 + i * len / bars, 2.0);
    const fill = new T.Mesh(new T.BoxGeometry(len, .2, .3), frameM); fill.position.set(0, 3.25, -.05); face.add(fill);
  }
  // upper sash window and door
  const up = new T.Group(); up.position.set(0, 6.8, .02); scene.add(up);
  { const f = new T.Mesh(new T.BoxGeometry(2.2, 2.8, .12), frameM); const g = new T.Mesh(new T.BoxGeometry(1.9, 2.5, .14), glassM); const m = new T.Mesh(new T.BoxGeometry(1.9, .08, .16), frameM); const l = new T.Mesh(new T.BoxGeometry(2.6, .4, .3), stoneM); l.position.y = 1.6; up.add(f, g, m, l); }
  const door = new T.Mesh(new T.BoxGeometry(1.5, 2.8, .12), std(0x2f4a3a, { roughness: .3, clearcoat: .7 })); door.position.set(5.2, 1.4, .06); scene.add(door);
  const fan = new T.Mesh(new T.CircleGeometry(.75, 24, 0, PI), glassM); fan.position.set(5.2, 2.85, .07); scene.add(fan);
  const knock = new T.Mesh(new T.TorusGeometry(.1, .025, 8, 16), std(0xc9a24a, { metalness: 1, roughness: .2 })); knock.position.set(5.2, 1.7, .15); scene.add(knock);

  // lead sheet: morphs between flat and dressed over the bay roof
  const seg = [0, P[0].distanceTo(P[1]), P[0].distanceTo(P[1]) + P[1].distanceTo(P[2])], total = seg[2] + P[2].distanceTo(P[3]);
  const edge = u => { const d = u * total; let i = d < seg[1] ? 0 : d < seg[2] ? 1 : 2; const t = (d - seg[i]) / P[i].distanceTo(P[i + 1]); return P[i].clone().lerp(P[i + 1], t); };
  const U = phone ? 70 : 110, V = 26, VMAX = 1.16;
  const g = new T.PlaneGeometry(1, 1, U, V), pos = g.attributes.position, N = pos.count;
  const dressed = new Float32Array(N * 3), flat = new Float32Array(N * 3), uv = [];
  for (let i = 0; i < N; i++) {
    const u = i % (U + 1) / U, v = Math.floor(i / (U + 1)) / V * VMAX; uv.push([u, v]);
    const e = edge(u); let x, y, z;
    if (v <= 1) { x = e.x * (.3 + .7 * Math.min(1, v * 3)) + e.x * 0; x = lerp(e.x * .55, e.x, v); x = e.x; y = lerp(top, H + .32, v); z = e.y * v + .02; }
    else { const k = (v - 1) / (VMAX - 1); x = e.x * 1.012; y = H + .32 - k * .3; z = e.y * 1.012 + .03; }
    dressed.set([x, y + .03, z], i * 3);
    flat.set([lerp(-3.1, 3.1, u), top + 2.6, v / VMAX * 2.1 - .1], i * 3);
  }
  const leadM = std(0x9aa39b, { roughness: .9, metalness: .3, side: T.DoubleSide });
  const sheet = new T.Mesh(g, leadM); sheet.castShadow = true; sheet.receiveShadow = true; scene.add(sheet);
  // solid boarding under the lead so the bay reads as closed
  const ug = new T.PlaneGeometry(1, 1, U, V), upos = ug.attributes.position;
  for (let i = 0; i < N; i++) upos.setXYZ(i, dressed[i * 3], dressed[i * 3 + 1] - .05, dressed[i * 3 + 2] - .02);
  ug.computeVertexNormals(); const under = new T.Mesh(ug, std(0x8d6e4f, { roughness: 1, side: T.DoubleSide })); scene.add(under);
  // the split in the old lead
  const split = new T.Mesh(new T.BoxGeometry(.04, .02, 1.05), new T.MeshBasicMaterial({ color: 0x1b1f22 })); split.position.set(.6, (top + H + .3) / 2 + .07, .62); split.rotation.set(-Math.atan2(top - H - .3, 1.3), .2, 0); scene.add(split);
  // lead rolls (wood-cored seams) appear on the new sheet
  const rollM = std(0x8e99a1, { metalness: .75, roughness: .4 });
  const rolls = [-1.6, 1.6].map(x => { const e = new T.Vector3(x, H + .34, 1.32), w = new T.Vector3(x * 1.5, top + .02, .02); const len = e.distanceTo(w); const r = new T.Mesh(new T.CylinderGeometry(.06, .06, len, 10), rollM); r.position.copy(e).add(w).multiplyScalar(.5); r.lookAt(w); r.rotateX(PI / 2); r.castShadow = true; scene.add(r); return r; });

  // rain
  const RN = phone ? 260 : 500, rp = new Float32Array(RN * 3), rd = [];
  for (let i = 0; i < RN; i++) rd.push({ x: rr(-9, 9), y: rr(0, 14), z: rr(-.2, 6), s: rr(9, 14) });
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
  const rain = new T.Points(rg, new T.PointsMaterial({ color: 0x6f8aa0, size: .05, transparent: true, opacity: .55 })); scene.add(rain);

  const oldC = new T.Color(0x9aa39b), newC = new T.Color(0x7f8b94);
  S.run(dt => {
    const f1 = clamp(S.progress('dress') * 1.3), f2 = clamp(S.progress('dress2') * 1.35);
    const fresh = f1 > .62;
    leadM.color.copy(fresh ? newC : oldC); leadM.metalness = fresh ? .72 : .3; leadM.roughness = fresh ? .38 : .9;
    split.visible = f1 < .1; rolls.forEach(r => { r.visible = f2 > .85; r.scale.y = ease(clamp((f2 - .85) * 7)); });
    for (let i = 0; i < N; i++) {
      const [u, v] = uv[i];
      let w;
      if (!fresh) w = 1 - ease(clamp(f1 * 1.9 - Math.abs(u - .5) * .3 - (1 - v / VMAX) * .2));
      else { const d = Math.abs(u - .5) * .55 + v / VMAX * .35; w = ease(clamp(f2 * 1.7 - d)); }
      const lift = !fresh ? (1 - w) * (1 - w) * 2.2 : (f1 < .9 && f2 <= 0 ? (1 - ease(clamp((f1 - .62) * 3.5))) * 2.2 : 0);
      const wob = !still ? Math.sin(u * 30 + S.t * 3) * w * (1 - w) * .25 : 0;
      pos.setXYZ(i, lerp(flat[i * 3], dressed[i * 3], w), lerp(flat[i * 3 + 1] + lift, dressed[i * 3 + 1], w) + wob, lerp(flat[i * 3 + 2], dressed[i * 3 + 2], w));
    }
    pos.needsUpdate = true; g.computeVertexNormals();
    sheet.visible = !(f1 > .55 && f1 < .62);
    for (let i = 0; i < RN; i++) { const d = rd[i]; if (!still) d.y -= d.s * dt; if (d.y < 0) d.y += 14; rp.set([d.x, d.y, d.z], i * 3); }
    rg.attributes.position.needsUpdate = true; rain.visible = S.w('reviews') < .5 && S.w('quote') < .5;
    const a = S.p.a + S.eye.x * .12;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * .7, Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, 0);
  });
}
