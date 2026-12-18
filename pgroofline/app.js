import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447929842617';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Gerry, I found P&G Roofline on Google. I need someone to look at ${job}${pc ? ` (${pc})` : ''}. Can I send you a photo?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 32, shadows: true,
  poses: phone ? {
    hero: { a: .45, r: 40, y: 9, tx: 0, ty: 11, tz: 0 }, stack: { a: .5, r: 13, y: 13, tx: 0, ty: 11.5, tz: 0 }, gutter: { a: -.5, r: 16, y: 7, tx: -4, ty: 7, tz: 3 }, jobs: { a: -.3, r: 36, y: 12, tx: 0, ty: 10, tz: 0 }, reviews: { a: .9, r: 40, y: 8, tx: 0, ty: 10, tz: 0 }, quote: { a: -.2, r: 42, y: 6, tx: 0, ty: 11, tz: 0 }
  } : {
    hero: { a: .45, r: 34, y: 8, tx: -8, ty: 6.5, tz: 2 }, stack: { a: .55, r: 14, y: 13.5, tx: -3.4, ty: 10.4, tz: 1.6 }, gutter: { a: -.45, r: 16, y: 8, tx: -2.4, ty: 5.4, tz: 5 }, jobs: { a: -.3, r: 30, y: 10, tx: 8, ty: 6, tz: 0 }, reviews: { a: .9, r: 34, y: 7, tx: -8, ty: 6.5, tz: 4 }, quote: { a: -.2, r: 32, y: 5, tx: 9, ty: 6, tz: 0 }
  },
  studio: { bg: 0x1f2a33, lights: [[0xcfdbe6, 2.4, [-5, 6, 4], 5, 5], [0xffe3a0, 1.4, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0x2a3843); scene.fog = new T.Fog(0x2a3843, 30, 95);
  scene.add(new T.HemisphereLight(0xbfcdd9, 0x2a2f33, 1.25));
  const sun = new T.DirectionalLight(0xdfe7ee, 1.8); sun.position.set(-8, 16, 12); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 16, bottom: -4 }); sun.shadow.bias = -.0005; scene.add(sun);
  const ground = new T.Mesh(new T.PlaneGeometry(200, 200), std(0x4a5157, { roughness: .35, metalness: .1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
  // Pennine hills behind
  for (let i = 0; i < 5; i++) { const h = new T.Mesh(new T.SphereGeometry(rr(25, 40), 24, 12, 0, PI * 2, 0, PI / 2), std(0x55665a, { roughness: 1 })); h.scale.y = rr(.25, .4); h.position.set(-80 + i * 40 + rr(-10, 10), 0, -90 - rr(0, 20)); scene.add(h); }

  // millstone grit terrace
  const grit = tex(512, 256, (g, w, h) => { g.fillStyle = '#4a443c'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) { let x = -rr(0, 50); while (x < w) { const bw = rr(50, 100); g.fillStyle = `hsl(${32 + rr(-5, 5)},${12 + rr(-4, 4)}%,${36 + rr(-7, 6)}%)`; g.fillRect(x + 2, y * 32 + 2, bw - 4, 29); x += bw; } } });
  grit.wrapS = grit.wrapT = T.RepeatWrapping; grit.repeat.set(1.2, 1.3);
  const wallM = std(0xffffff, { map: grit, roughness: .9 });
  const slate = tex(256, 256, (g, w, h) => { g.fillStyle = '#252b30'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(210,${8 + rr(-3, 3)}%,${24 + rr(-4, 4)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 21.3 + 1, 30, 19); } });
  slate.wrapS = slate.wrapT = T.RepeatWrapping; slate.repeat.set(1.2, 2);
  const roofM = std(0xffffff, { map: slate, roughness: .25, metalness: .2 });
  const HW = 5, N = 6, D = 7, H = 6.5, R = 2.6, half = D / 2, slope = Math.atan(R / half), L = Math.hypot(R, half);
  const frame = std(0xe9e6dc, { roughness: .4 }), glass = std(0x1a242c, { roughness: .05, metalness: .5 }), lit = new T.MeshStandardMaterial({ color: 0x2a1a0a, emissive: 0xffc46b, emissiveIntensity: 1 });
  const doors = [0x7a1f24, 0x1f4b6e, 0x2f5a3a, 0x3a3a3a, 0x6e4a1f, 0x1f4b6e];
  const X0 = -(N * HW) / 2;
  for (let i = 0; i < N; i++) {
    const x = X0 + HW * (i + .5);
    const b = new T.Mesh(new T.BoxGeometry(HW, H, D), wallM); b.position.set(x, H / 2, 0); b.castShadow = b.receiveShadow = true; scene.add(b);
    for (const [wx, wy] of [[-1, 4.8], [1.1, 4.8], [-1, 1.8]]) { const f = new T.Mesh(new T.BoxGeometry(1.5, 1.7, .1), frame); f.position.set(x + wx, wy, half + .02); const g = new T.Mesh(new T.BoxGeometry(1.25, 1.45, .12), (i + wy) % 3 < 1 ? lit : glass); g.position.copy(f.position); const sill = new T.Mesh(new T.BoxGeometry(1.8, .18, .3), wallM); sill.position.set(x + wx, wy - .95, half + .1); scene.add(f, g, sill); }
    const d = new T.Mesh(new T.BoxGeometry(1, 2.2, .1), std(doors[i], { roughness: .3, clearcoat: .6 })); d.position.set(x + 1.1, 1.1, half + .03); scene.add(d);
  }
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(N * HW + .4, L + .3), roofM); p.position.set(0, H + R / 2, s * half / 2); p.rotation.set(-(PI / 2 - slope), s > 0 ? 0 : PI, 0, 'YXZ'); p.castShadow = p.receiveShadow = true; scene.add(p); }
  const gs = new T.Shape([new T.Vector2(-half, 0), new T.Vector2(half, 0), new T.Vector2(0, R)]);
  for (const s of [-1, 1]) { const g = new T.Mesh(new T.ShapeGeometry(gs), wallM); g.rotation.y = s * PI / 2; g.position.set(s * N * HW / 2, H, 0); scene.add(g); }
  // chimney stacks on the ridge; the middle one needs work
  const brickOld = tex(256, 256, (g, w, h) => { g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(${14 + rr(-4, 4)},${30 + rr(-6, 6)}%,${26 + rr(-6, 4)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 4, y * 21.3 + 4, 56, 14); } });
  const brickNew = tex(256, 256, (g, w, h) => { g.fillStyle = '#c9c1b2'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(${14 + rr(-4, 4)},${36 + rr(-6, 6)}%,${36 + rr(-5, 5)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 21.3 + 2, 60, 18); } });
  const SX = X0 + HW * 3, SW = 2.2, SH = 3, SD = 1.1, sy = H + R - .3;
  for (const x of [X0 + HW, X0 + HW * 5]) { const s = new T.Mesh(new T.BoxGeometry(SW, SH, SD), std(0xffffff, { map: brickNew, roughness: .9 })); s.position.set(x, sy + SH / 2, 0); s.castShadow = true; scene.add(s); for (let k = 0; k < 3; k++) { const p = new T.Mesh(new T.CylinderGeometry(.18, .22, .8, 12), std(0xa4563a)); p.position.set(x - .6 + k * .6, sy + SH + .4, 0); scene.add(p); } }
  const oldStack = new T.Mesh(new T.BoxGeometry(SW, SH, SD), std(0xffffff, { map: brickOld, roughness: 1 })); oldStack.position.set(SX, sy + SH / 2, 0); oldStack.castShadow = true; scene.add(oldStack);
  const newStackG = new T.BoxGeometry(SW + .03, SH, SD + .03); newStackG.translate(0, SH / 2, 0);
  const newStack = new T.Mesh(newStackG, std(0xffffff, { map: brickNew, roughness: .9 })); newStack.position.set(SX, sy, 0); scene.add(newStack);
  const loose = []; for (let k = 0; k < 7; k++) { const b = new T.Mesh(new T.BoxGeometry(.5, .2, .25), std(0x6e3a2a, { roughness: .9 })); const hx = SX - .8 + (k % 4) * .5, hy = sy + 1.4 + Math.floor(k / 4) * .9 + (k % 2) * .2; b.userData = { home: new T.Vector3(hx, hy, SD / 2 + .1), off: new T.Vector3(rr(-.3, .3), rr(-.3, .1), rr(.25, .6)), r: rr(-.6, .6) }; b.castShadow = true; scene.add(b); loose.push(b); }
  const pots = [0, 1, 2].map(k => { const p = new T.Mesh(new T.CylinderGeometry(.18, .22, .8, 12), std(0xa4563a)); p.position.set(SX - .6 + k * .6, sy + SH + .4, 0); scene.add(p); return p; });
  const flash = new T.Mesh(new T.BoxGeometry(SW + .3, .25, SD + .3), std(0x8e99a1, { metalness: .75, roughness: .35 })); flash.position.set(SX, sy + .12, 0); scene.add(flash);
  const crown = new T.Mesh(new T.BoxGeometry(SW + .2, .2, SD + .2), std(0xbab3a4, { roughness: .8 })); crown.position.set(SX, sy + SH + .05, 0); scene.add(crown);

  // gutter along the terrace, downpipe at the left end
  const GX0 = X0, GL = N * HW, gy = H - .1, gz = half + .45;
  const gut = new T.Mesh(new T.CylinderGeometry(.18, .18, GL + .4, 12, 1, true, 0, PI), std(0x15191c, { roughness: .35, side: T.DoubleSide })); gut.rotation.set(PI, 0, PI / 2); gut.position.set(0, gy, gz); scene.add(gut);
  const pipe = new T.Mesh(new T.CylinderGeometry(.1, .1, gy, 10), gut.material); pipe.position.set(GX0 + .4, gy / 2, gz - .05); scene.add(pipe);
  const gully = new T.Mesh(new T.BoxGeometry(.7, .1, .7), std(0x222)); gully.position.set(GX0 + .4, .05, gz + .2); scene.add(gully);
  const joints = [-10, -2.5, 6.5];
  const WN = 220, wp = new Float32Array(WN * 3), wd = []; for (let i = 0; i < WN; i++) wd.push({ t: rr(0, 1), j: i % 3, y: rr(0, gy) });
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wp, 3));
  const water = new T.Points(wg, new T.PointsMaterial({ color: 0x8fc8ee, size: .1, transparent: true, opacity: .9 })); scene.add(water);
  // rain
  const RN = phone ? 500 : 1000, rp = new Float32Array(RN * 6), rd = []; for (let i = 0; i < RN; i++) rd.push({ x: rr(-30, 30), y: rr(0, 26), z: rr(-14, 16), s: rr(18, 26) });
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
  const rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xa9bccb, transparent: true, opacity: .35 })); scene.add(rain);

  S.run(dt => {
    const f = clamp(S.progress('stack') * 1.35 - .05), g = clamp(S.progress('gutter') * 1.35 - .05);
    loose.forEach((b, k) => { const u = b.userData, kk = ease(clamp(f * 2 - k * .1)); b.position.copy(u.home).addScaledVector(u.off, 1 - kk); b.rotation.set(0, (1 - kk) * u.r, (1 - kk) * u.r * .5); b.visible = kk < .98; });
    const sweep = ease(clamp(f * 1.6 - .5)); newStack.scale.y = Math.max(.001, sweep); newStack.visible = sweep > .001;
    pots[0].rotation.z = .35 * (1 - ease(clamp(f * 2 - .9))); pots[2].rotation.z = -.2 * (1 - ease(clamp(f * 2 - .9))); pots[0].position.x = SX - .6 - .1 * (1 - ease(clamp(f * 2 - .9)));
    flash.visible = f > .85; flash.scale.y = ease(clamp((f - .85) * 7)); crown.material.color.set(f > .6 ? 0xd8d2c4 : 0x7d7468);
    const fixed = g > .45;
    for (let i = 0; i < WN; i++) {
      const d = wd[i]; let x, y, z;
      if (!fixed) { if (!still) d.y -= 7 * dt; if (d.y < 0) d.y = gy - .1; x = joints[d.j] + Math.sin(i) * .08; y = d.y; z = gz + .1; }
      else { if (!still) d.t += dt * .35; if (d.t > 1) d.t -= 1; const along = d.t * 1.3; if (along < 1) { x = GL / 2 - along * (GL - .4); y = gy + .05; z = gz + Math.sin(i) * .05; } else { x = GX0 + .4; y = gy - (along - 1) / .3 * gy; z = gz - .05; } }
      wp.set([x, y, z], i * 3);
    }
    wg.attributes.position.needsUpdate = true; water.visible = S.w('hero') < .5 || true;
    for (let i = 0; i < RN; i++) { const d = rd[i]; if (!still) d.y -= d.s * dt; if (d.y < 0) d.y += 26; rp.set([d.x, d.y, d.z, d.x - .05, d.y - .5, d.z], i * 6); }
    rg.attributes.position.needsUpdate = true;
    const a = S.p.a + S.eye.x * .12;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * .8, S.p.tz + Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, S.p.tz);
  });
}
