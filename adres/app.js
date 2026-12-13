import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, join, std, tex, wa } from '../vendor/kit.js';

const form = document.getElementById('form'); let tool = 'scissors';
function write() {
  const f = new FormData(form), s = f.getAll('s'), list = s.length > 1 ? `${s.slice(0, -1).join(', ')} and ${s.at(-1)}` : s[0] || 'a visit';
  document.getElementById('send').href = wa('971504261841', `Merhaba Adres, I'd like ${list} ${f.get('w')}. What times are free?`);
}
form.addEventListener('change', e => { if (e.target.dataset.o) tool = e.target.dataset.o; write(); }); form.addEventListener('submit', e => e.preventDefault()); write();

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { ox: .1, oy: 1.4, flip: 0 }, shave: { ox: .1, oy: 1.35, flip: 1 }, hammam: { ox: 0, oy: 1.5, flip: 2 }, old: { ox: 0, oy: 1.5, flip: 3 }, plan: { ox: 0, oy: 1.75, flip: 4 }, visit: { ox: 0, oy: 1.5, flip: 5 }
  } : {
    hero: { ox: 2.3, oy: -.2, flip: 0 }, shave: { ox: -2.3, oy: -.1, flip: 1 }, hammam: { ox: 2.3, oy: -.1, flip: 2 }, old: { ox: -2.3, oy: -.2, flip: 3 }, plan: { ox: 2.4, oy: -.1, flip: 4 }, visit: { ox: -2.3, oy: -.2, flip: 5 }
  },
  studio: { bg: 0x9fb6c4, lights: [[0xffffff, 8, [-4, 6, 4], 2, 5], [0xfff0d0, 5, [5, 4, 3], 1.5, 5], [0xffffff, 3, [0, 3, 7], 5, 1], [0x12357e, .6, [0, -6, 0], 10, 10]] }, shadows: !phone
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#b9cdd3'); cam.position.z = 12;
  scene.add(new T.HemisphereLight(0xffffff, 0x8aa3b8, 1)); const sun = new T.DirectionalLight(0xfff2dc, 2.2); sun.position.set(-4, 6, 8); if (!phone) { sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 5, bottom: -5, far: 30 }); sun.shadow.radius = 5; sun.shadow.bias = -.003; } scene.add(sun);
  const lamp = new T.PointLight(0xfff3df, phone ? 9 : 22, 9, 1.8); lamp.position.z = 3; scene.add(lamp);

  // Two tile designs, one on each side: tulips and carnations, and an eight-point star
  const W = '#f7f9f5', C = '#12357e', K = '#159a9c', R = '#d8432b';
  const petal = (g, x, y, a, w, h, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -h * .35, -w * .7, -h * .8, 0, -h); g.bezierCurveTo(w * .7, -h * .8, w, -h * .35, 0, 0); g.fill(); g.restore(); };
  const flower = tex(512, 512, g => {
    g.fillStyle = W; g.fillRect(0, 0, 512, 512); g.translate(256, 256);
    for (let i = 0; i < 4; i++) { // corners make a full rosette with the neighbours
      g.save(); g.rotate(i * PI / 2); g.translate(256, 256); g.fillStyle = C; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill(); for (let k = 0; k < 16; k++) petal(g, 0, 0, k * PI / 8, 22, 104, k % 2 ? W : K); g.fillStyle = R; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.restore();
      g.save(); g.rotate(i * PI / 2); g.strokeStyle = C; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(46, -70, -40, -120, 0, -176); g.stroke(); petal(g, 4, -70, .9, 18, 84, K); petal(g, -2, -92, -1, 18, 84, K);
      petal(g, 0, -160, -.42, 24, 78, R); petal(g, 0, -160, .42, 24, 78, R); petal(g, 0, -160, 0, 22, 92, C); g.restore();
    }
    for (let k = 0; k < 8; k++) petal(g, 0, 0, k * PI / 4, 20, 62, k % 2 ? C : R); g.fillStyle = W; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
  });
  const star = tex(512, 512, g => {
    g.fillStyle = K; g.fillRect(0, 0, 512, 512); g.translate(256, 256); const sq = (r, c, a) => { g.save(); g.rotate(a); g.fillStyle = c; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * PI / 2); g.translate(256, 256); sq(92, W, 0); sq(92, W, PI / 4); sq(72, R, 0); sq(72, R, PI / 4); g.restore(); }
    sq(158, W, 0); sq(158, W, PI / 4); sq(140, C, 0); sq(140, C, PI / 4); sq(98, W, 0); sq(98, W, PI / 4); for (let k = 0; k < 8; k++) petal(g, 0, 0, k * PI / 4 + PI / 8, 30, 108, C); for (let k = 0; k < 8; k++) petal(g, 0, 0, k * PI / 4, 16, 74, K); g.fillStyle = R; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill();
  });
  const glaze = m => std(0xffffff, { map: m, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .55 }), side = std(0xc9a58a, { roughness: .9 });
  const NX = phone ? 7 : 17, NY = phone ? 12 : 10, SZ = phone ? .78 : .92, N = NX * NY, box = new T.BoxGeometry(SZ * .975, SZ * .975, .1), wall = new T.InstancedMesh(box, [side, side, side, side, glaze(flower), glaze(star)], N); wall.receiveShadow = true; wall.frustumCulled = false; scene.add(wall);
  const tiles = [...Array(N)].map((_, i) => { const x = (i % NX - (NX - 1) / 2) * SZ, y = (Math.floor(i / NX) - (NY - 1) / 2) * SZ; return { x, y, d: (x + y * .8) / (NX * SZ + NY * SZ) + .5 + rr(-.04, .04), a: 0, b: 0, z: 0 }; });
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), one = new T.Vector3(1, 1, 1);

  const L = (pts, n = 64) => new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), n), smooth = (pts, n = 60) => new T.SplineCurve(pts.map(a => new T.Vector2(...a))).getPoints(n).map(v => [Math.max(0, v.x), v.y]);
  const steel = std(0xe4e9ec, { metalness: 1, roughness: .16, envMapIntensity: 1.2 }), brass = std(0xd9a441, { metalness: 1, roughness: .26, envMapIntensity: 1.2, side: T.DoubleSide }), wood = std(0x4a2415, { roughness: .35, clearcoat: .8 });
  const things = {}; const add = (n, ...m) => { const g = new T.Group(); m.forEach(x => { x.castShadow = true; g.add(x); }); scene.add(g); things[n] = { g, v: 0 }; return g; };
  { // Tea, in the glass with a waist
    const out = smooth([[.4, -1], [.5, -.82], [.5, -.55], [.36, -.1], [.36, .25], [.5, .72], [.58, 1]]), inn = out.map(([x, y]) => [x - .035, y]).reverse();
    const glass = new T.Mesh(L([[0, -1.02], [.38, -1.02], ...out, ...inn.slice(0, -2), [0, -.9]]), new T.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: .12, roughness: .02, ior: 1.35, envMapIntensity: 1.2 }));
    const tea = new T.Mesh(L([[0, -.9], ...out.filter(p => p[1] > -.88 && p[1] < .76).map(([x, y]) => [x - .05, y]), [0, .74]]), std(0x9a1c06, { roughness: .05, clearcoat: 1, envMapIntensity: .4, emissive: 0x6a0f00, emissiveIntensity: .35 }));
    const rim = new T.Mesh(new T.TorusGeometry(.565, .014, 8, 64).rotateX(PI / 2).translate(0, .99, 0), brass);
    const dish = new T.Mesh(L([[0, -1.12], [.5, -1.12], [.98, -.98], [1.05, -.93], [.98, -.94], [.5, -1.06], [0, -1.06]]), std(0xf7f9f5, { roughness: .12, clearcoat: 1, side: T.DoubleSide })), band = new T.Mesh(new T.TorusGeometry(.84, .03, 8, 64).rotateX(PI / 2).scale(1, .5, 1).translate(0, -1, 0), std(0xd8432b, { roughness: .2 }));
    const sugar = new T.Mesh(join([new T.BoxGeometry(.2, .16, .2).rotateY(.4).translate(.66, -.95, .28), new T.BoxGeometry(.2, .16, .2).rotateY(-.3).translate(.5, -.95, .52)]), std(0xffffff, { roughness: .9 }));
    const spoon = new T.Mesh(join([new T.SphereGeometry(.13, 14, 10).scale(1, .28, 1.4).translate(-.1, -.96, .8), new T.CylinderGeometry(.018, .025, .85, 8).rotateZ(PI / 2 - .1).translate(-.6, -.92, .75)]), steel);
    add('tea', tea, dish, band, rim, sugar, spoon, glass);
  }
  let blade;
  { // Straight razor
    const b = new T.Shape(); b.moveTo(0, .17); b.lineTo(1.75, .2); b.quadraticCurveTo(1.98, .18, 1.96, -.02); b.lineTo(1.92, -.24); b.lineTo(.32, -.24); b.quadraticCurveTo(.2, -.02, 0, -.02); b.closePath();
    const bg = new T.ExtrudeGeometry(b, { depth: .06, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }); const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const t = clamp((p.getY(i) + .24) / .4); p.setZ(i, (p.getZ(i) - .03) * lerp(.12, 1, t)); } bg.computeVertexNormals();
    blade = new T.Group(); blade.add(new T.Mesh(bg, steel), new T.Mesh(new T.BoxGeometry(.75, .09, .06).rotateZ(.35).translate(-.36, -.07, 0), steel)); blade.children.forEach(c => { c.castShadow = true; });
    const h = new T.Shape(); h.moveTo(-.12, .13); h.quadraticCurveTo(1.1, .34, 2.15, .1); h.quadraticCurveTo(2.35, 0, 2.15, -.12); h.quadraticCurveTo(1.1, .06, -.12, -.13); h.quadraticCurveTo(-.26, 0, -.12, .13);
    const hg = z => new T.ExtrudeGeometry(h, { depth: .05, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 24 }).translate(0, 0, z); const pin = new T.Mesh(join([0, 2.1].map(x => new T.CylinderGeometry(.045, .045, .34, 16).rotateX(PI / 2).translate(x, 0, .02))), brass);
    const g = add('razor', new T.Mesh(join([hg(.09), hg(-.12)]), wood), pin); g.add(blade);
  }
  let legs;
  { // Scissors
    const half = s => { const g = new T.Group(), sh = new T.Shape(); sh.moveTo(-.1, 0); sh.lineTo(.02, 1.9); sh.lineTo(.17, .1); sh.lineTo(.1, -.35); sh.lineTo(-.1, -.3); sh.closePath(); const b = new T.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: true, bevelSize: .012, bevelThickness: .012 }); g.add(new T.Mesh(b, steel), new T.Mesh(join([new T.CylinderGeometry(.06, .07, .75, 12).rotateZ(.32).translate(.12, -.62, .02), new T.TorusGeometry(.27, .065, 14, 36).scale(.85, 1.15, 1).translate(.3, -1.2, .02)]), steel)); g.scale.x = s; g.position.z = s * .03; g.children.forEach(c => { c.castShadow = true; }); return g; };
    legs = [half(1), half(-1)]; const g = add('scissors', new T.Mesh(new T.CylinderGeometry(.08, .08, .16, 20).rotateX(PI / 2).translate(0, -.1, .03), brass)); g.add(...legs);
  }
  let drops, water;
  { // Hammam bowl, hammered by hand
    const bg = L(smooth([[0, -.5], [.5, -.48], [1.05, -.1], [1.28, .42], [1.4, .46]], 50).concat([[1.38, .5], [1.24, .46], [1, -.06], [.46, -.42], [0, -.44]]), 96), p = bg.attributes.position, n = bg.attributes.normal; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), k = Math.sin(a * 26 + Math.round(y * 11) * 1.6) * Math.sin(y * 36) * .22; n.setX(i, n.getX(i) + Math.cos(a) * k); n.setY(i, n.getY(i) + k * .7); n.setZ(i, n.getZ(i) + Math.sin(a) * k); }
    water = new T.Mesh(new T.CircleGeometry(1.17, 64).rotateX(-PI / 2).translate(0, .24, 0), std(0x3fb6bd, { roughness: .02, clearcoat: 1, envMapIntensity: 1.6, transparent: true, opacity: .88 }));
    const boss = new T.Mesh(new T.SphereGeometry(.2, 24, 14).scale(1, .5, 1).translate(0, -.42, 0), brass); add('bowl', new T.Mesh(bg, brass), boss, water);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(26 * 3), 3)); drops = new T.Points(g, new T.PointsMaterial({ map: new T.CanvasTexture(cv), size: 1.5, transparent: true, depthWrite: false, opacity: .34, color: 0xffffff })); drops.frustumCulled = false; scene.add(drops);
  }
  const puff = [...Array(26)].map((_, i) => ({ k: i / 26, x: rr(-.5, .5), r: rr(0, 6) }));
  let spin = 0, drag = 0; S.drag(e => { drag += e.dx * .01; }); S.canvas.style.cursor = 'grab'; const wave = { x: 0, y: 0, v: 0 };

  S.run(dt => {
    const H = 2 * cam.position.z * Math.tan(PI / 12), W2 = H * cam.aspect, wide = phone ? 1 : clamp(cam.aspect / 1.68, .7, 1.15); cam.position.x = S.eye.x * .25; cam.position.y = S.eye.y * .15; cam.lookAt(0, 0, 0);
    const mx = S.eye.x * W2 / 2, my = S.eye.y * H / 2; lamp.position.set(mx, my, 2.6); const moving = Math.hypot(S.aim.x - S.eye.x, S.aim.y - S.eye.y); wave.v = damp(wave.v, clamp(moving * 3), 5, dt);
    tiles.forEach((t, i) => {
      const f = S.p.flip, n = Math.floor(f), turn = (n + ease(clamp((f - n) * 2.1 - t.d * 1.1))) * PI, dx = t.x - mx, dy = t.y - my, near = Math.exp(-(dx * dx + dy * dy) * .55), hello = still ? 0 : (1 - ease(clamp(S.t * 1.1 - t.d * 1.3))) * PI;
      t.a = damp(t.a, near * dy * -.5, 8, dt); t.b = damp(t.b, near * dx * .5, 8, dt); t.z = damp(t.z, near * -.28 + Math.sin(S.t * 1.2 + t.x * .7 + t.y) * .025, 8, dt);
      E.set(t.a, turn + t.b - hello, 0); M.compose(P.set(t.x, t.y, -1.3 + t.z + Math.abs(Math.sin(turn - hello)) * .5), Q.setFromEuler(E), one); wall.setMatrixAt(i, M);
    }); wall.instanceMatrix.needsUpdate = true;

    const w = { tea: S.w('hero') + S.w('old') + S.w('visit'), razor: S.w('shave') + (tool === 'razor' ? S.w('plan') : 0), scissors: tool === 'scissors' ? S.w('plan') : 0, bowl: S.w('hammam') + (tool === 'bowl' ? S.w('plan') : 0) };
    if (!S.held) drag = damp(drag, 0, 1.2, dt); spin = Math.sin(S.t * .5) * .3 + drag; const base = phone ? .64 : 1.22;
    for (const n in things) {
      const o = things[n]; o.v = damp(o.v, clamp(w[n]) > .5 ? 1 : 0, 6, dt); o.g.visible = o.v > .01; const s = ease(o.v) * base * (n === 'tea' ? 1.05 : n === 'bowl' ? 1 : .95) * (phone && S.w('plan') > .5 ? .72 : 1); o.g.scale.setScalar(Math.max(.001, s));
      o.g.position.set(S.p.ox * wide, S.p.oy + Math.sin(S.t * .9) * .05 - (1 - ease(o.v)) * .8, 1.3);
    }
    things.tea.g.rotation.set(.22 + S.eye.y * -.06, spin + .3, 0); const q = clamp(S.w('plan') > .5 ? 1 : S.progress('shave') * 1.7 - .15); blade.rotation.z = lerp(.02, 2.5, ease(q)); blade.position.set(0, 0, 0);
    things.razor.g.rotation.set(.15, spin * .6 - .25, -.5); things.razor.g.position.x += phone ? -.3 : -.55; things.razor.g.position.y += .15;
    const cut = .16 + .16 * Math.abs(Math.sin(S.t * 2.4)) * (Math.sin(S.t * .8) > 0 ? 1 : .2); legs[0].rotation.z = cut; legs[1].rotation.z = -cut; things.scissors.g.rotation.set(.1, spin * .8, -.45);
    things.bowl.g.rotation.set(.62 + S.eye.y * -.1, spin, Math.sin(S.t * .8) * .06); water.material.roughness = .02;
    const steam = Math.max(things.tea.v * .75, things.bowl.v); drops.visible = steam > .02; drops.material.opacity = .34 * steam; const from = things.bowl.v > things.tea.v ? things.bowl.g : things.tea.g, dp = drops.geometry.attributes.position, up = things.bowl.v > things.tea.v ? .4 : 1;
    puff.forEach((b, i) => { b.k = (b.k + dt * .16) % 1; dp.setXYZ(i, from.position.x + b.x * (things.bowl.v > .5 ? 1.5 : .5) + Math.sin(b.k * 5 + b.r) * .25, from.position.y + up * base + b.k * 2.2, 1.4 + Math.cos(b.r) * .2 - (b.k > .9 ? 99 : 0)); }); dp.needsUpdate = true;
  });
}
