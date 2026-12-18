import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447464336256';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Daniel, I found DHP Roofing on Google. I'm after a quote for ${job}${pc ? ` in ${pc}` : ''}. When could you come and have a look?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 34, shadows: true,
  poses: phone ? {
    hero: { a: -.3, r: 34, y: 1, ty: 9, tx: 4 }, swap: { a: -.2, r: 15, y: -1, ty: 2.2, tx: 3 }, jobs: { a: .45, r: 30, y: 6, ty: 5, tx: 8 }, reviews: { a: -.5, r: 26, y: 1, ty: 5, tx: 5 }, quote: { a: .25, r: 24, y: -1, ty: 6, tx: 3 }
  } : {
    hero: { a: -.38, r: 25, y: -1, ty: -1.2, tx: -4.5 }, swap: { a: -.22, r: 11, y: -1.6, ty: -.4, tx: -1.2 }, jobs: { a: .5, r: 22, y: 4, ty: -.5, tx: 17 }, reviews: { a: -.6, r: 18, y: -3, ty: -1.5, tx: -2 }, quote: { a: .25, r: 17, y: -4, ty: -2.5, tx: 6.5 }
  },
  studio: { bg: 0xf4f2ee, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xffeedd, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0xf4f2ee); scene.fog = new T.Fog(0xf4f2ee, 22, 60);
  scene.add(new T.HemisphereLight(0xffffff, 0x8a7f74, 1.2));
  const sun = new T.DirectionalLight(0xfff1dd, 2.4); sun.position.set(8, 14, 12); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12 }); sun.shadow.bias = -.0005; scene.add(sun);

  // red Leicestershire brick
  const brick = tex(512, 512, (g, w, h) => { g.fillStyle = '#cfc6bb'; g.fillRect(0, 0, w, h); for (let y = 0; y < 24; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${12 + rr(-5, 6)},${42 + rr(-10, 8)}%,${36 + rr(-7, 6)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 21.3 + 2, 60, 18); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(3, 2.2);
  const wallM = std(0xffffff, { map: brick, roughness: .95 });
  const W = 14, house = new T.Group(); house.scale.x = -1; scene.add(house);
  const wall = new T.Mesh(new T.BoxGeometry(W, 10, 6), wallM); wall.position.set(-W / 2, -5, -3);
  const gs = new T.Shape([new T.Vector2(0, 0), new T.Vector2(0, 1), new T.Vector2(6, 5.28), new T.Vector2(6, 0)]);
  const gab = new T.Mesh(new T.ExtrudeGeometry(gs, { depth: W, bevelEnabled: false }), wallM); gab.rotation.y = PI / 2; gab.position.set(-W, 0, 0); gab.castShadow = true; house.add(gab); wall.receiveShadow = wall.castShadow = true; house.add(wall);
  // window with white frame
  const frameM = std(0xf8f8f6), glass = std(0x24303c, { roughness: .08, metalness: .3 });
  for (const x of [-3.6, -9.4]) { const f = new T.Mesh(new T.BoxGeometry(2.4, 2, .16), frameM); f.position.set(x, -2.4, .05); house.add(f); const g = new T.Mesh(new T.BoxGeometry(2.1, 1.7, .18), glass); g.position.set(x, -2.4, .06); house.add(g); const sill = new T.Mesh(new T.BoxGeometry(2.7, .14, .35), frameM); sill.position.set(x, -3.45, .15); house.add(sill); }

  // concrete roof tiles, instanced
  const ROWS = 19, COLS = 34, tg = new T.BoxGeometry(.44, .05, .5);
  const tiles = new T.InstancedMesh(tg, std(0xffffff, { roughness: .75 }), ROWS * COLS); tiles.castShadow = true; tiles.receiveShadow = true; house.add(tiles);
  const M = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(1, 1, 1), c = new T.Color();
  let k = 0; const slope = .62;
  for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) {
    const d = r * .42; v.set(-W - .2 + i * .44 + (r % 2) * .22, .62 + d * Math.sin(slope) + .05, .75 - d * Math.cos(slope));
    q.setFromEuler(new T.Euler(slope + rr(-.02, .02), 0, rr(-.012, .012))); M.compose(v, q, sc); tiles.setMatrixAt(k, M);
    tiles.setColorAt(k++, c.set('#6f3b2a').offsetHSL(rr(-.01, .01), rr(-.05, .05), rr(-.05, .05)));
  }
  const deck = new T.Mesh(new T.PlaneGeometry(W + .6, 8), std(0x2a2522)); deck.position.set(-W / 2 + .2, .62 + 3.9 * Math.sin(slope), .75 - 3.9 * Math.cos(slope)); deck.rotation.x = -PI / 2 + slope; deck.position.y -= .08; house.add(deck);

  // roofline parts in segments so they can swap one by one
  const SEG = 7, segL = (W + .6) / SEG, parts = [];
  const rot = tex(256, 64, (g, w, h) => { g.fillStyle = '#7a5a3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(${rr(200, 240)},${rr(200, 230)},${rr(190, 220)},${rr(.3, .8)})`; g.fillRect(rr(0, w), rr(0, h), rr(4, 30), rr(2, 9)); } for (let i = 0; i < 14; i++) { g.strokeStyle = '#3b271688'; g.lineWidth = rr(.5, 1.5); g.beginPath(); const x = rr(0, w); g.moveTo(x, 0); g.lineTo(x + rr(-20, 20), h); g.stroke(); } });
  const oldWood = std(0xffffff, { map: rot, roughness: 1 }), castIron = std(0x5d6166, { roughness: .7, metalness: .4 });
  const pvc = std(0xfdfdfb, { roughness: .25, clearcoat: .6 }), black = std(0x161616, { roughness: .3, clearcoat: .5 });
  const gutG = new T.CylinderGeometry(.2, .2, segL - .02, 14, 1, true, 0, PI); gutG.rotateZ(PI / 2); gutG.rotateX(PI);
  for (let i = 0; i < SEG; i++) {
    const x = .6 - segL * (i + .5), sag = Math.sin((i + .5) / SEG * PI) * .22;
    const mk = (geo, mat, p, rx = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, ...p); m.rotation.x = rx; m.castShadow = true; house.add(m); return m; };
    const oF = mk(new T.BoxGeometry(segL - .03, .6, .07), oldWood, [.3, .66]);
    const oS = mk(new T.BoxGeometry(segL - .03, .05, .62), oldWood, [.02, .33]);
    const oG = mk(gutG, castIron, [.12 - sag, .88]); oG.rotation.z = (i < SEG / 2 ? 1 : -1) * .015;
    const nF = mk(new T.BoxGeometry(segL - .01, .62, .06), pvc, [.3, .67]);
    const nS = mk(new T.BoxGeometry(segL - .01, .04, .64), pvc, [.02, .34]);
    const nG = mk(gutG, black, [.14, .9]);
    for (const m of [oF, oS, oG, nF, nS, nG]) m.userData.home = m.position.clone();
    parts.push({ oF, oS, oG, nF, nS, nG, d: i / SEG, spin: rr(-1, 1) });
  }
  // vent strip on new soffit
  const vent = new T.Mesh(new T.BoxGeometry(W, .01, .06), std(0x222222)); vent.position.set(-W / 2 + .3, -.005, .5); house.add(vent);
  // downpipes (old grey, new black)
  const pipeG = new T.CylinderGeometry(.09, .09, 10.4, 12);
  const oP = new T.Mesh(pipeG, castIron); oP.position.set(.25, -4.9, .3); house.add(oP);
  const nP = new T.Mesh(pipeG, black); nP.position.set(.25, -4.9, .3); house.add(nP);
  const shoe = new T.Mesh(new T.BoxGeometry(.24, .2, .24), black); shoe.position.set(.25, .75, .88); house.add(shoe);

  // water: runs along the gutter to the pipe, or drips from the sag of the old one
  const WN = phone ? 140 : 260, wp = new Float32Array(WN * 3), drops = [];
  for (let i = 0; i < WN; i++) drops.push({ s: rr(0, 1), v: rr(.25, .45), y: rr(-10, 0), vy: -rr(0, 8), x: -W / 2 + rr(-1.2, 1.2) + .3 });
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wp, 3));
  const water = new T.Points(wg, new T.PointsMaterial({ color: 0x5aa7e0, size: .09, transparent: true, opacity: .9 })); house.add(water);

  const ground = new T.Mesh(new T.PlaneGeometry(80, 80), std(0xd9d3c9, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.y = -10; ground.receiveShadow = true; scene.add(ground);

  const swapEl = document.getElementById('swap');
  S.run(dt => {
    const f = clamp(S.progress('swap') * 1.5 - .15);
    for (const p of parts) {
      const t = ease(clamp((f - p.d * .55) / .45));
      const off = (m, k) => { m.position.copy(m.userData.home); m.position.y -= k * k * 14; m.position.z += k * 2.5; m.rotation.y = k * p.spin * 1.2; m.visible = k < .98; };
      const on = (m, k) => { m.position.copy(m.userData.home); m.position.y -= (1 - k) * 3; m.position.z += (1 - k) * 1.5; m.visible = k > .02; };
      const tOff = clamp(t * 1.8), tOn = clamp(t * 1.8 - .8);
      off(p.oF, tOff); off(p.oS, clamp(tOff * 1.2)); off(p.oG, clamp(tOff * 1.4));
      on(p.nF, tOn); on(p.nS, clamp(tOn * 1.1)); on(p.nG, clamp(tOn * .9 + .1 * (tOn > 0)));
    }
    oP.visible = f < .5; nP.visible = f >= .5; shoe.visible = f >= .5;
    const fresh = f > .85;
    for (let i = 0; i < WN; i++) {
      const d = drops[i]; let x, y, z;
      if (fresh) { if (!still) d.s += d.v * dt * .35; if (d.s > 1) d.s -= 1;
        const along = d.s * 1.25; if (along < 1) { x = .6 - (1 - along) * (W + .6) + .2; y = .02; z = .88 + rr(-.03, .03); } else { x = .25; y = -(along - 1) * 40; z = .3; }
      } else {
        if (!still) { d.vy -= 25 * dt; d.y += d.vy * dt; } if (d.y < -10) { d.y = -.1 + rr(0, .05); d.vy = -rr(0, 4); d.x = -W / 2 + rr(-1.2, 1.2) + .3; }
        x = d.x; y = d.y; z = .92;
      }
      wp.set([x, y, z], i * 3);
    }
    wg.attributes.position.needsUpdate = true;
    const a = S.p.a + S.eye.x * .12;
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * .6, Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx, S.p.ty, 0);
  });
}
