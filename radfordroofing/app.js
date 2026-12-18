import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447792688227';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Craig, I found C.Radford Roofing on Google. Could I get a quote for ${job}${pc ? ` in ${pc}` : ''}?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

// camera: orbit angle a, distance r, height y, target (tx, ty, tz)
const S = stage({
  fov: 30, shadows: true,
  poses: phone ? {
    hero: { a: .6, r: 30, y: 70, tx: 0, ty: 0, tz: 14 }, street: { a: .9, r: 30, y: 34, tx: 0, ty: 0, tz: 0 }, velux: { a: 1.25, r: 10, y: 9, tx: -5, ty: 3, tz: -30.8 }, jobs: { a: -.5, r: 40, y: 50, tx: 4, ty: 0, tz: -10 }, reviews: { a: .3, r: 50, y: 60, tx: 0, ty: 0, tz: 0 }, quote: { a: 1.6, r: 30, y: 30, tx: 0, ty: 0, tz: 0 }
  } : {
    hero: { a: .6, r: 30, y: 55, tx: -14, ty: 0, tz: 4 }, street: { a: 1.0, r: 30, y: 26, tx: -8, ty: 0, tz: 0 }, velux: { a: .55, r: 11, y: 7, tx: -2.4, ty: 3.6, tz: -30.8 }, jobs: { a: -.5, r: 34, y: 38, tx: -12, ty: 0, tz: -14 }, reviews: { a: .3, r: 40, y: 45, tx: 14, ty: 0, tz: 0 }, quote: { a: 1.6, r: 40, y: 34, tx: 8, ty: 0, tz: -16 }
  },
  studio: { bg: 0xf1ede2, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xfff0dd, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0xf1ede2); scene.fog = new T.Fog(0xf1ede2, 60, 140);
  scene.add(new T.HemisphereLight(0xffffff, 0x9c9480, 1.3));
  const sun = new T.DirectionalLight(0xfff3e0, 2.3); sun.position.set(20, 30, 14); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, far: 120 }); sun.shadow.bias = -.0008; scene.add(sun);

  // map ground: paper with faint contour lines
  const paper = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#e7e2d2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c0a8'; g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, 120 * i + 40 * Math.sin(x / 140 + i) + 20 * Math.sin(x / 47)); g.stroke(); } });
  const ground = new T.Mesh(new T.PlaneGeometry(200, 200), std(0xffffff, { map: paper, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  const roadM = std(0x55605a, { roughness: .9 }), lineM = new T.MeshBasicMaterial({ color: 0xf6f1e4 });
  const road = (x, z, w, l, rot = 0) => { const r = new T.Mesh(new T.PlaneGeometry(w, l), roadM); r.rotation.set(-PI / 2, 0, rot); r.position.set(x, .02, z); r.receiveShadow = true; scene.add(r); for (let k = -l / 2 + 2; k < l / 2; k += 4) { const d = new T.Mesh(new T.PlaneGeometry(.18, 1.6), lineM); d.rotation.set(-PI / 2, 0, rot); rot ? d.position.set(x + k, .03, z) : d.position.set(x, .03, z + k); scene.add(d); } };
  road(0, 0, 4, 96); road(-26, 0, 4, 96); road(26, 0, 4, 96); road(0, -46, 4, 56, PI / 2); road(0, 46, 4, 56, PI / 2);

  // houses on both sides of three avenues
  const spots = [];
  for (const ax of [-26, 0, 26]) for (const side of [-1, 1]) for (let z = -40; z <= 40; z += 4.6) spots.push({ x: ax + side * 6.2, z, side, ax });
  const N = spots.length;
  const bodyG = new T.BoxGeometry(3.6, 3, 3.8); bodyG.translate(0, 1.5, 0);
  const rs = new T.Shape([new T.Vector2(-2.1, 0), new T.Vector2(2.1, 0), new T.Vector2(0, 1.9)]);
  const roofG = new T.ExtrudeGeometry(rs, { depth: 4.1, bevelEnabled: false }); roofG.translate(0, 0, -2.05);
  const gardenG = new T.PlaneGeometry(5.5, 4.2); gardenG.rotateX(-PI / 2);
  const bodies = new T.InstancedMesh(bodyG, std(0xffffff, { roughness: .9 }), N), roofs = new T.InstancedMesh(roofG, std(0xffffff, { roughness: .7 }), N), gardens = new T.InstancedMesh(gardenG, std(0xffffff, { roughness: 1 }), N);
  for (const m of [bodies, roofs]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); } gardens.receiveShadow = true; scene.add(gardens);
  const M = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(1, 1, 1), c = new T.Color();
  const oldCols = ['#8a6a55', '#7e5f4c', '#94735a', '#6f5d52', '#8c7b6b'];
  spots.forEach((s, i) => {
    q.identity(); v.set(s.x, 0, s.z); M.compose(v, q, sc); bodies.setMatrixAt(i, M); bodies.setColorAt(i, c.set(rr(0, 1) < .5 ? '#c98a6a' : '#e3d8c4').offsetHSL(0, rr(-.05, .05), rr(-.05, .03)));
    v.set(s.x, 3, s.z); M.compose(v, q, sc); roofs.setMatrixAt(i, M); s.old = new T.Color(oldCols[i % 5]).offsetHSL(0, 0, rr(-.04, .04)); roofs.setColorAt(i, s.old);
    v.set(s.x + s.side * 1.2, .03, s.z); M.compose(v, q, sc); gardens.setMatrixAt(i, M); gardens.setColorAt(i, c.set('#a9b98a').offsetHSL(0, 0, rr(-.05, .05)));
  });
  // Craig's jobs: mostly along the middle avenue, spreading out
  const done = []; const want = phone ? 18 : 24;
  const order = spots.map((s, i) => ({ i, k: (s.ax === 0 ? 0 : 1) * 50 + (40 - s.z) + rr(0, 14) })).sort((a, b) => a.k - b.k);
  for (let j = 0; j < want; j++) done.push({ i: order[j * (j < 14 ? 1 : 2)].i, at: j / want });
  const newCol = new T.Color('#2f3439');
  const pinM = std(0x1f5f4a, { roughness: .35, clearcoat: .6 }), pinHead = new T.SphereGeometry(.55, 20, 14), pinStem = new T.ConeGeometry(.3, 1.4, 14); pinStem.rotateX(PI); pinStem.translate(0, -.7, 0);
  const pins = done.map(d => { const g = new T.Group(); const h = new T.Mesh(pinHead, pinM); h.castShadow = true; const st = new T.Mesh(pinStem, pinM); st.position.y = -.35; g.add(h, st); const s = spots[d.i]; g.position.set(s.x, 7.4, s.z); g.userData.y = 7.4; g.visible = false; scene.add(g); return g; });

  // the Velux house at the end of the street, close-up
  const vs = spots.find(s => s.ax === 0 && s.side === -1 && Math.abs(s.z + 30) < 2.4);
  const vg = new T.Group(); vg.position.set(vs.x, 3, vs.z); scene.add(vg);
  const a = Math.atan(1.9 / 2.1);
  const fr = new T.Group(); fr.position.set(1.05, .95 + .06, 0); fr.rotation.z = -a; vg.add(fr);
  const frM = std(0x3b3f43, { roughness: .4, metalness: .5 }), glassM = std(0x9fc3d6, { roughness: .05, metalness: .2, transmission: 0, opacity: .85, transparent: true });
  const frame = new T.Mesh(new T.BoxGeometry(1.5, .12, 1.7), frM); fr.add(frame); const hole = new T.Mesh(new T.BoxGeometry(1.3, .02, 1.5), new T.MeshBasicMaterial({ color: 0x15191c })); hole.position.y = .065; fr.add(hole);
  const hinge = new T.Group(); hinge.position.set(-.75, .08, 0); fr.add(hinge);
  const paneG = new T.BoxGeometry(1.46, .06, 1.62); paneG.translate(.73, 0, 0);
  const pane = new T.Mesh(paneG, glassM); hinge.add(pane);
  const strutM = std(0xd0d4d8, { metalness: .8, roughness: .25 });
  const struts = [-.72, .72].map(z => { const m = new T.Mesh(new T.CylinderGeometry(.025, .025, 1, 8), strutM); fr.add(m); return { m, z }; });

  const countEl = document.getElementById('count'); let shown = -1;
  const tmp = new T.Vector3(), tmp2 = new T.Vector3();
  S.run(dt => {
    const f = clamp(S.progress('street') * 1.25 + .05), heroDone = S.progress('velux') > -.2 ? 1 : 0;
    let n = 0;
    done.forEach((d, j) => {
      const k = clamp((Math.max(f, heroDone) - d.at) * 6), s = spots[d.i];
      if (k > 0) n++;
      roofs.setColorAt(d.i, c.copy(s.old).lerp(newCol, ease(k)));
      const pop = k > 0 && k < 1 ? Math.sin(k * PI) * .25 : 0;
      q.identity(); v.set(s.x, 3 + pop, s.z); sc.set(1, 1 + pop, 1); M.compose(v, q, sc); roofs.setMatrixAt(d.i, M);
      const p = pins[j]; p.visible = k > 0; const drop = ease(clamp(k * 1.4)); p.position.y = p.userData.y + (1 - drop) * 8 + (still ? 0 : Math.sin(S.t * 2 + j) * .12); p.rotation.y = S.t * .8 + j;
    });
    roofs.instanceColor.needsUpdate = true; roofs.instanceMatrix.needsUpdate = true;
    if (n !== shown) { countEl.textContent = n; shown = n; }
    // velux opens as you scroll through the repair section
    const o = ease(clamp(S.progress('velux') * 1.8 + .1)) * .55 + (still ? 0 : Math.sin(S.t * 1.3) * .02);
    hinge.rotation.z = o;
    for (const s of struts) { tmp.set(-.3, .06, s.z); tmp2.set(-.75 + Math.cos(o) * .9, .08 + Math.sin(o) * .9, s.z); s.m.position.copy(tmp).add(tmp2).multiplyScalar(.5); const d = tmp2.clone().sub(tmp); s.m.scale.y = d.length(); s.m.rotation.z = Math.atan2(d.y, d.x) - PI / 2; }

    const w = S.w('street'), travel = lerp(30, -30, clamp(S.progress('street') * 1.1)) * w;
    const tz = S.p.tz + travel;
    const ang = S.p.a + S.eye.x * .1;
    cam.position.set(S.p.tx + Math.sin(ang) * S.p.r, S.p.y + S.eye.y * 1.2, tz + Math.cos(ang) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, tz);
  });
}
