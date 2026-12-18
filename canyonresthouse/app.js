import { T, stage, phone, still, lerp, clamp, PI, rr, std, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '96897579333';
const PICS = ['gps-cs-s/ALf8eb4kKNnLUAmHSSumDXqmC3e7VGQsjqfuGM67omQ5OuS2ia_VlV7eAS4qkw0JBCy3iZMK29rcT6NsqDkmxdFUc66vXaXCvAyK-RD6h3dDKJDWTalfixxkXPxatAvP_Ozc90UhSTQP_Q', 'gps-cs-s/ALf8eb78PUk6SUal2-uSNb2gtlXiZ5UqkBZsMZ-tmgBvdzxuRwe5_yoDI5HD4RJejSXE_saKyJWYvi30XZxdGo4BUAtlCfJGNTiTgivAYTMSohWxETh_e0fCBpib5n8BQ3aYa-KzllU', 'gps-cs-s/ALf8eb6hCf6iIukbekoXStRqb9BHzPF2IywII2hboqAmRDo65_0nUMICvP5YYLthFkwEX0GWlpuJ662gfTETWTgbFTyR8ogQufrNeKQN1GuvCPvRjYl68mYKvN3wlSub_4_eVhVsauAjhQ', 'gps-cs-s/ALf8eb5yTHXSEY46JuWKXiu6jGkg-KIgwfL-Zv2_kofuImllR8f1XiN-PpEaC-QJyebJEYHlEswLBERHBgq2IikxR46sou13xnK7gkuktMazlZc7K9KUk9_4VB5nw_hbPZNYb0rNnB3w'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="Photo of Canyon Rest House" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form'), date = document.getElementById('date');
date.min = new Date().toISOString().slice(0, 10); date.value = new Date(Date.now() + 10 * 864e5).toISOString().slice(0, 10);
const v = id => +document.getElementById(id).value;
function book() {
  const u = form.querySelector('input[name=u]:checked').value, n = v('nights'), a = v('ad'), k = v('kids');
  const d = date.value ? new Date(date.value + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : 'soon';
  const who = `${a} adult${a > 1 ? 's' : ''}${k ? ` and ${k} kid${k > 1 ? 's' : ''}` : ''}`;
  document.getElementById('send').href = wa(PHONE, `Hello! I'd like to book ${u} at Canyon Rest House. Check in ${d}, ${n} night${n > 1 ? 's' : ''}, ${who}. Is it available, and what's the price?`);
  document.getElementById('say').textContent = `${d} · ${n} night${n > 1 ? 's' : ''} · ${who}`;
}
form.addEventListener('input', book); form.addEventListener('change', book); book();

const S = stage({
  fov: 45,
  poses: phone ? {
    hero: { x: 30, y: 22, z: 56, tx: 4, ty: 2, tz: 10, sun: 0 },
    house: { x: 30, y: 9, z: 20, tx: 21, ty: 9.6, tz: 4, sun: .2 },
    book: { x: 8, y: 13, z: 30, tx: 20, ty: 8, tz: 0, sun: .35 },
    guests: { x: 2, y: -2, z: 26, tx: -2, ty: -6, tz: -20, sun: .7 },
    find: { x: 0, y: 70, z: 50, tx: 0, ty: 0, tz: 0, sun: 1 }
  } : {
    hero: { x: 30, y: 18, z: 52, tx: -6, ty: 0, tz: 0, sun: 0 },
    house: { x: 4, y: 12, z: 26, tx: 17, ty: 9, tz: 2, sun: .2 },
    book: { x: 38, y: 13, z: 22, tx: 19, ty: 9, tz: 0, sun: .35 },
    guests: { x: 4, y: -1, z: 26, tx: 8, ty: -6, tz: -24, sun: .7 },
    find: { x: -10, y: 70, z: 40, tx: -8, ty: 0, tz: 0, sun: 1 }
  },
  studio: { bg: 0xd9c2a3, lights: [[0xfff1dc, 4, [-5, 6, 4], 5, 5], [0xffffff, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S, ca = new T.Color(), cb = new T.Color();
  const skyA = new T.Color('#e9d6bb'), skyB = new T.Color('#e8a36f');
  scene.background = new T.Color(); scene.fog = new T.Fog(0xe9d6bb, 60, 170);
  const hemi = new T.HemisphereLight(0xfff4e2, 0x6b3a26, 1.3); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffe6c8, 3); scene.add(sun);

  // Plateau with a winding gorge cut through it
  const W = 200, R = phone ? 180 : 260, g = new T.PlaneGeometry(W, W, R, R); g.rotateX(-PI / 2);
  const p = g.attributes.position, col = [], path = z => Math.sin(z * .045) * 10 + Math.sin(z * .013) * 6;
  const strata = ['#c9a27c', '#b5552c', '#d2b48c', '#8c4a2f', '#e0c49b', '#a0522d', '#6e3b28'].map(c => new T.Color(c));
  const n2 = (x, z) => Math.sin(x * .31 + Math.sin(z * .17)) * .6 + Math.sin(z * .23 - x * .11) * .5;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.abs(x - path(z)), w = 7 + Math.sin(z * .07) * 2;
    let h = 8 + n2(x, z) * 1.2 + Math.max(0, (Math.abs(x) - 50) * .25);
    // stepped walls: terraces of harder rock
    const t = clamp(1 - (d - w) / 18); const step = Math.floor(t * 6) / 6, sm = lerp(step, t, .7);
    h -= sm * 26 + (d < w ? (1 - d / w) * 3 : 0);
    p.setY(i, h);
    const hb = h * .55 + 40, bi = Math.floor(hb), band = ca.copy(strata[bi % strata.length]).lerp(strata[(bi + 1) % strata.length], hb - bi);
    ca.lerp(cb.set('#d8bf9c'), clamp((h - 4) / 3)).multiplyScalar(.9 + n2(z, x) * .08); col.push(ca.r, ca.g, ca.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  scene.add(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: false })));

  // Little wadi stream at the bottom
  const pts = []; for (let z = -100; z <= 100; z += 4) pts.push(new T.Vector3(path(z), -19.2, z));
  const river = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, .5, 6), new T.MeshStandardMaterial({ color: 0x5fa3a8, roughness: .2, metalness: .1 }));
  river.scale.y = .2; river.position.y = -15.5; scene.add(river);

  // The stone house on the rim, built the old way: thick walls, crenellations, small windows
  const house = new T.Group(), stone = std(0xcfae86, { roughness: .9, flatShading: true }), dark = std(0x3a2418, { roughness: .8 }), wood = std(0x6b4128);
  const body = new T.Mesh(new T.BoxGeometry(6, 3.2, 4.4), stone); body.position.y = 1.6; house.add(body);
  const tower = new T.Mesh(new T.BoxGeometry(2.2, 4.8, 2.2), stone); tower.position.set(2.4, 2.4, -1.3); house.add(tower);
  const back = new T.Mesh(new T.BoxGeometry(3.4, 2.4, 3), stone); back.position.set(-3.6, 1.2, -2.6); house.add(back);
  const crenel = (w, d, y, cx, cz) => { for (let i = 0; i < Math.floor(w / .6); i++) for (const s of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(.32, .45, .32), stone); m.position.set(cx - w / 2 + .3 + i * .6, y, cz + s * d / 2); house.add(m); } };
  crenel(6, 4.4, 3.42, 0, 0); crenel(2.2, 2.2, 5.02, 2.4, -1.3);
  [[-1.8, 1.9], [0, 1.9], [-3.8, 1.5]].forEach(([x, y]) => { const w = new T.Mesh(new T.BoxGeometry(.55, .8, .1), dark); w.position.set(x, y, x < -3 ? -1.05 : 2.22); house.add(w); });
  const door = new T.Mesh(new T.BoxGeometry(1, 1.7, .12), wood); door.position.set(1.3, .85, 2.22); house.add(door);
  const win = new T.Mesh(new T.PlaneGeometry(.45, .7), new T.MeshBasicMaterial({ color: 0xffc77a, transparent: true, opacity: 0 })); win.position.set(2.4, 3.2, -.18); house.add(win);
  const hx = 19, hz = 2; house.position.set(hx, 8 + n2(hx, hz) * 1.2 - .2, hz); house.rotation.y = -.5; scene.add(house);
  const glow = new T.PointLight(0xffa850, 0, 20, 1.8); glow.position.set(hx, 11, hz + 3); scene.add(glow);

  // A hiker's trail along the rim (the Balcony Walk)
  const trail = []; for (let z = 30; z >= -90; z -= 2) { const x = path(z) - 13 - Math.sin(z * .2); trail.push(new T.Vector3(x, 0, z)); }
  trail.forEach(q => { const i = Math.round((q.x + W / 2) / W * R) + Math.round((q.z + W / 2) / W * R) * (R + 1); q.y = (p.getY(i) ?? 0) + .25; });
  const tg = new T.BufferGeometry().setFromPoints(trail);
  const tline = new T.Line(tg, new T.LineDashedMaterial({ color: 0xfff6e6, dashSize: .8, gapSize: .6 })); tline.computeLineDistances(); scene.add(tline);

  // Birds drifting over the gorge
  const birds = []; const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([-0.6, 0, 0, 0, 0, .2, .6, 0, 0], 3));
  for (let i = 0; i < 6; i++) { const b = new T.Mesh(bg, new T.MeshBasicMaterial({ color: 0x2b1a12, side: T.DoubleSide })); b.userData = { r: rr(8, 18), s: rr(.08, .16), o: rr(0, 6), y: rr(14, 20) }; scene.add(b); birds.push(b); }

  const look = new T.Vector3();
  S.run(dt => {
    const k = S.p.sun;
    scene.background.copy(skyA).lerp(skyB, k * .8); scene.fog.color.copy(scene.background);
    sun.position.set(lerp(-40, 60, k), lerp(70, 18, k), lerp(40, -30, k)); sun.color.copy(ca.set('#fff1dc').lerp(cb.set('#ff9a5a'), k));
    hemi.intensity = lerp(1.3, .8, k); win.material.opacity = clamp((k - .5) * 2.5); glow.intensity = clamp((k - .5) * 2) * 40;
    cam.position.set(S.p.x + S.eye.x * 2, S.p.y + S.eye.y * 1.2, S.p.z);
    look.set(S.p.tx, S.p.ty, S.p.tz); cam.lookAt(look);
    tline.material.dashOffset = still ? 0 : -S.t * .8;
    birds.forEach(b => { const u = b.userData, a = S.t * u.s + u.o; b.position.set(path(Math.sin(a) * 30) + Math.cos(a) * u.r * .3, u.y + Math.sin(a * 3) * .5, Math.sin(a) * 30); b.rotation.y = -a; b.scale.y = 1 + Math.sin(S.t * 8 + u.o) * .6; });
  });
}
