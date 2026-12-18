import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447497426844';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Jamie, I found you on Google. Could you have a look at ${job} for me${pc ? ` in ${pc}` : ''}? Happy to send photos.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 30, shadows: true,
  poses: phone ? {
    hero: { a: .9, r: 26, y: 9, ty: 3.5, tx: 0 }, day: { a: .35, r: 9, y: 4.5, ty: 1.6, tx: 0 }, jobs: { a: -.4, r: 24, y: 12, ty: 4, tx: 0 }, reviews: { a: 1.4, r: 24, y: 7, ty: 3, tx: 0 }, quote: { a: .6, r: 24, y: 8, ty: 4.5, tx: 0 }
  } : {
    hero: { a: .95, r: 24, y: 6.5, ty: .6, tx: -7.5 }, day: { a: .3, r: 8, y: 3, ty: -.2, tx: -2.4 }, jobs: { a: -.45, r: 20, y: 9, ty: .5, tx: 6 }, reviews: { a: 1.35, r: 18, y: 5, ty: .3, tx: -5 }, quote: { a: .6, r: 17, y: 6, ty: .5, tx: 5 }
  },
  studio: { bg: 0xf6ead9, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xffe2c0, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  const sky = new T.Color(); scene.background = sky; scene.fog = new T.Fog(0xf6ead9, 25, 70);
  const hemi = new T.HemisphereLight(0xfff4e6, 0x6b5a4c, 1.1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffe0b8, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 8, bottom: -8 }); sun.shadow.bias = -.0004; scene.add(sun); scene.add(sun.target);

  // Welsh slate both sides of the ridge
  const L = 18, ROWS = 12, COLS = 44, slope = .6;
  const slates = new T.InstancedMesh(new T.BoxGeometry(.4, .03, .6), std(0xffffff, { roughness: .55, metalness: .1 }), ROWS * COLS * 2);
  slates.castShadow = slates.receiveShadow = true; scene.add(slates);
  const M = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), c = new T.Color(); let k = 0;
  for (const s of [-1, 1]) for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) {
    const d = .25 + r * .4; v.set(-L / 2 + i * .41 + (r % 2) * .2, -d * Math.sin(slope), s * d * Math.cos(slope));
    q.setFromEuler(new T.Euler(s * slope + rr(-.015, .015), 0, rr(-.01, .01))); M.compose(v, q, one); slates.setMatrixAt(k, M);
    slates.setColorAt(k++, c.set('#4a525d').offsetHSL(rr(-.01, .01), rr(-.03, .03), rr(-.03, .03)));
  }
  const under = new T.Mesh(new T.BoxGeometry(L, .1, 11), std(0x23262b)); scene.add(under); under.visible = false;
  for (const s of [-1, 1]) { const u = new T.Mesh(new T.PlaneGeometry(L, 5), std(0x2a2e34, { side: T.DoubleSide })); u.rotation.x = -PI / 2 + s * slope; u.position.set(0, -2.5 * Math.sin(slope) - .06, s * 2.5 * Math.cos(slope)); scene.add(u); }

  // ridge tiles: half-round terracotta on mortar beds
  const clay = std(0xb4532a, { roughness: .7 }), mortarM = std(0xd8d0c2, { roughness: 1 });
  const rtG = new T.CylinderGeometry(.42, .42, .98, 20, 1, true, -PI / 2, PI); rtG.rotateZ(PI / 2);
  const capG = new T.CylinderGeometry(.42, .42, .06, 20, 1, false, -PI / 2, PI); capG.rotateZ(PI / 2);
  const N = 17, GAP = 8, ridge = [];
  for (let i = 0; i < N; i++) {
    const g = new T.Group(); g.position.set(-L / 2 + .5 + i * 1.0, .05, 0); scene.add(g);
    const t = new T.Mesh(rtG, clay); t.castShadow = t.receiveShadow = true; g.add(t);
    const lip = new T.Mesh(capG, clay); lip.position.x = .5; g.add(lip);
    const bed = new T.Mesh(new T.BoxGeometry(.9, .14, .2), mortarM); bed.position.y = -.05; for (const s of [-1, 1]) { const b = bed.clone(); b.position.z = s * .36; scene.add(b); b.position.x += g.position.x; b.position.y += g.position.y; if (i === GAP) b.userData.gap = true; ridge.push({ bed: b }); }
    if (i === GAP) { g.userData.gap = true; ridge.gapTile = g; }
  }
  const gapBeds = ridge.filter(r => r.bed.userData.gap).map(r => r.bed);
  const old = new T.Mesh(new T.BoxGeometry(.7, .08, .16), std(0x8d867b, { roughness: 1 })); old.position.set(ridge.gapTile.position.x, -.02, .3); old.rotation.y = .3; scene.add(old);
  const gapX = ridge.gapTile.position.x;

  // chimney + a few distant roofs
  const brick = tex(128, 128, (g, w, h) => { g.fillStyle = '#c7b9a6'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(${20 + rr(-5, 5)},${35 + rr(-8, 8)}%,${42 + rr(-6, 6)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } });
  const chim = new T.Mesh(new T.BoxGeometry(1.4, 2.6, 1), std(0xffffff, { map: brick })); chim.position.set(6.5, .6, -.2); chim.castShadow = true; scene.add(chim);
  for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.CylinderGeometry(.16, .2, .6, 12), clay); p.position.set(6.1 + i * .4, 2.2, -.2); scene.add(p); }

  const timeEl = document.getElementById('time'), whatEl = document.getElementById('what');
  const beats = [[0, '08:40', 'You spot a gap in the ridge and give Jamie a ring.'], [.28, '10:15', 'Jamie\'s up the ladder. Checks the whole ridge, not just the gap.'], [.52, '11:30', 'Old mortar out, new bed down, tile set back in line.'], [.78, '13:05', 'Pointed, cleaned, photos sent. Same day.']];
  let lastBeat = -1;
  const morning = new T.Color('#f2d9c4'), noon = new T.Color('#cfe0ea'), late = new T.Color('#f3c79a');
  S.run(dt => {
    const p = clamp(S.progress('day') * 1.2 - .05);
    const b = beats.reduce((acc, x, i) => p >= x[0] ? i : acc, 0); if (b !== lastBeat) { lastBeat = b; timeEl.textContent = beats[b][1]; whatEl.textContent = beats[b][2]; }
    // time of day follows the scroll through the page
    const tod = clamp(scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
    sky.copy(morning).lerp(noon, clamp(tod * 2)).lerp(late, clamp(tod * 2 - 1)); scene.fog.color.copy(sky); document.body.style.background = '#' + sky.getHexString();
    const sa = lerp(-1.1, 1.1, tod); sun.position.set(Math.sin(sa) * 14, 9 + Math.cos(sa) * 5, 7); sun.color.setHSL(.08, .8, lerp(.82, .74, Math.abs(sa)));
    // the missing tile comes down and beds in
    const drop = ease(clamp((p - .45) / .25)), bed = ease(clamp((p - .32) / .15)), point = clamp((p - .72) / .12);
    const g = ridge.gapTile; g.position.y = .05 + (1 - drop) * 3.2; g.rotation.x = (1 - drop) * .8; g.rotation.z = (1 - drop) * -.4; g.visible = drop > .001;
    for (const m of gapBeds) { m.scale.set(1, Math.max(.01, bed * (1 - point * .3)), 1); m.visible = bed > .01; m.material = point > .5 ? mortarM : mortarM; }
    old.visible = bed < .2; old.position.y = -.02 - bed * 3;
    const a = S.p.a + S.eye.x * .15;
    cam.position.set(S.p.tx * Math.cos(a) + Math.sin(a) * S.p.r + gapX * 0, S.p.y + S.eye.y, Math.cos(a) * S.p.r - S.p.tx * Math.sin(a));
    cam.lookAt(S.p.tx * Math.cos(a) + (S.a === 'day' || S.b === 'day' ? gapX * S.w('day') : 0), S.p.ty, -S.p.tx * Math.sin(a));
  });
}
