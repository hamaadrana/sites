import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, join, std, wa } from '../vendor/kit.js';

const BEAN = ['#9da87e', '#cdb26a', '#a8703a', '#6b3d1f', '#26140c'].map(c => new T.Color(c));
const ROOM = ['#d8ddcb', '#efe0b2', '#eac89a', '#c99f78', '#1f1511'].map(c => new T.Color(c));
const pick = (list, t, out) => { const x = clamp(t) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x)); return out.copy(list[i]).lerp(list[i + 1], x - i); };
const SAY = [[.12, 'Green. Hard as a stone, and it smells like hay.'], [.36, 'Yellow. Now it smells like toast.'], [.58, 'First crack. The beans pop like popcorn. Stop here for a light roast, bright and fruity.'], [.82, 'Medium. Caramel and chocolate, with a rounder cup.'], [2, 'Dark. Oily, smoky and bold. A few seconds more and it burns.']];
const HEAT = [[0, 20], [.12, 100], [.36, 160], [.48, 196], [.58, 205], [.82, 222], [1.001, 235]];
const heat = document.getElementById('heat'), line = document.getElementById('stage'), temp = document.getElementById('temp');
let want = 0, roast = 0, touched = false, said = '';
heat.addEventListener('input', () => { touched = true; want = heat.value / 100; });
function speak(r) {
  const i = HEAT.findIndex(h => r <= h[0]) || 1, a = HEAT[i - 1], b = HEAT[i]; temp.textContent = `${Math.round(lerp(a[1], b[1], (r - a[0]) / (b[0] - a[0])))}°C`;
  const s = SAY.find(x => r < x[0])[1]; if (s !== said) { said = s; line.textContent = s; heat.setAttribute('aria-valuetext', s.split('.')[0]); }
}
speak(0);

const form = document.getElementById('form'), ROAST = { light: .5, medium: .7, dark: .95 };
function order() {
  const f = new FormData(form), cup = f.get('cup'), r = f.get('roast');
  const ask = `${cup}, ${r} roast`;
  document.getElementById('send').href = wa('962791005011', `Hi Evoke, I'd like ${ask}. What do you recommend today?`);
  document.getElementById('say').textContent = `You're asking for ${ask}. We'll tell you which bean is best today.`;
  cupRoast = ROAST[r];
}
let cupRoast = .7; form.addEventListener('change', order); form.addEventListener('submit', e => e.preventDefault()); order();

const S = stage({
  fov: 32,
  poses: phone ? {
    hero: { x: 0, y: 0, z: 13, flow: 1, brew: 0, bx: 0, by: -8 }, brew: { x: 0, y: 0, z: 13, flow: 0, brew: 1, bx: 0, by: 1.5, s: .72 }, order: { x: 0, y: 0, z: 13, flow: 0, brew: 1, bx: 0, by: 2.25, s: .52 },
    people: { x: 0, y: 0, z: 13, flow: .55, brew: 0, bx: 0, by: 9 }, visit: { x: 0, y: 0, z: 13, flow: .55, brew: 0, bx: 0, by: 9 }
  } : {
    hero: { x: 0, y: 0, z: 11, flow: 1, brew: 0, bx: 2.3, by: -7 }, brew: { x: 0, y: 0, z: 11, flow: 0, brew: 1, bx: 2.5, by: 0 }, order: { x: 0, y: 0, z: 11, flow: 0, brew: 1, bx: -2.7, by: 0 },
    people: { x: 0, y: 0, z: 11, flow: .6, brew: 0, bx: -2.7, by: 8 }, visit: { x: 0, y: 0, z: 11, flow: .6, brew: 0, bx: 0, by: 8 }
  },
  studio: { bg: 0xb9b4a6, lights: [[0xffffff, 6, [-4, 5, 3], 3, 5], [0xfff0d8, 4, [5, 2, 3], 1.5, 6], [0x3a2a20, .5, [0, -5, 0], 9, 9]] }
});
if (S) go(S); else document.documentElement.style.setProperty('--bg', '#eac89a');

function go(S) {
  const { scene, cam } = S, bg = new T.Color(), bean = new T.Color(), c = new T.Color(); scene.background = bg;
  scene.add(new T.HemisphereLight(0xfffaf0, 0x8a7560, 1.5)); const sun = new T.DirectionalLight(0xffffff, 2.4); sun.position.set(-4, 7, 6); scene.add(sun);

  // Coffee beans: flat side with a curved seam
  const g = new T.SphereGeometry(1, phone ? 18 : 26, phone ? 14 : 20), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * .72, y = p.getY(i), z = p.getZ(i) * .62; if (z > 0) { z *= .55; const s = x - Math.sin(y * 2.4) * .09; z -= .2 * Math.exp(-s * s * 130) * (1 - y * y * .8); } p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  const N = phone ? 120 : 230, mat = std(0xffffff, { roughness: .6, clearcoat: 0, clearcoatRoughness: .25 }), beans = new T.InstancedMesh(g, mat, N); beans.frustumCulled = false; scene.add(beans);
  const B = [...Array(N)].map((_, i) => ({ a: rr(0, 6.3), r: Math.sqrt(rr(.03, 1)), z: rr(-4.5, 1.6), s: rr(.8, 1.2), v: rr(.7, 1.3), rx: rr(0, 6), ry: rr(0, 6), k: rr(-.07, .07), px: 0, py: 0, ox: 0, oy: 0, pop: 0, at: rr(.42, .6) }));
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), Z = new T.Vector3(), E = new T.Euler();

  // V60: ribbed cone, paper, server and the pour
  const rig = new T.Group(); scene.add(rig);
  const L = (pts, n = 64) => new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), n);
  const china = std(0xf4f1ea, { roughness: .22, clearcoat: 1, envMapIntensity: .9, side: T.DoubleSide });
  const cone = L([[.2, 0], [.26, 0], [1.16, 1.3], [1.22, 1.34], [1.13, 1.34], [.2, .05]], 80); cone.translate(0, .62, 0);
  rig.add(new T.Mesh(join([cone, new T.CylinderGeometry(1, 1, .09, 64).translate(0, .62, 0), new T.TorusGeometry(.34, .07, 12, 30, PI * 1.2).rotateZ(-PI * .6).translate(1.05, 1.22, 0)]), china));
  const paper = new T.Mesh(L([[.2, .12], [1.1, 1.42]]).translate(0, .62, 0), std(0xf6ead2, { roughness: 1, side: T.DoubleSide })); rig.add(paper);
  const grounds = new T.Mesh(new T.CylinderGeometry(.82, .3, .78, 48).translate(0, 1.14, 0), std(0x3a2012, { roughness: 1 })); rig.add(grounds);
  const glass = new T.Mesh(L([[0, -1.62], [.98, -1.62], [1.12, -1.5], [1.14, -1.2], [.86, -.1], [.72, .22], [.78, .46], [.75, .46], [.69, .22], [.83, -.1], [1.1, -1.2], [1.08, -1.48], [.96, -1.57], [0, -1.57]]), new T.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: .15, roughness: .02, ior: 1.3, envMapIntensity: 1 })); rig.add(glass);
  const handle = new T.Mesh(new T.TorusGeometry(.5, .075, 12, 40, PI * 1.05).rotateZ(-PI / 2).translate(1, -.72, 0), std(0x221a15, { roughness: .4 })); rig.add(handle);
  const coffee = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 48).translate(0, .5, 0), std(0x2b1208, { roughness: .08, clearcoat: 1 })); coffee.position.y = -1.56; rig.add(coffee);
  { const q = coffee.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const k = q.getY(i) > .5 ? .84 : 1.04; q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } coffee.geometry.computeVertexNormals(); }
  const stream = new T.Mesh(new T.CylinderGeometry(.028, .022, 1, 10).translate(0, -.5, 0), std(0x4a2412, { roughness: .1 })); stream.position.y = .6; rig.add(stream);
  const pour = new T.Mesh(new T.CylinderGeometry(.045, .03, 4, 12).translate(0, 2, 0), new T.MeshPhysicalMaterial({ color: 0xeaf6fa, transparent: true, opacity: .75, roughness: .05 })); pour.position.y = 1.5; rig.add(pour);

  let level = 0, was = 0;
  S.run(dt => {
    const auto = !touched && !still; if (auto) { want = ease(clamp((S.t - .9) / 4.5)) * .53; heat.value = want * 100; }
    roast = damp(roast, want, 5, dt); speak(clamp(roast));
    const inOrder = S.w('order'), r = lerp(roast, cupRoast, inOrder), dk = ease(clamp((r - .82) / .12));
    pick(ROOM, lerp(lerp(r, .27, S.w('brew')), .2 + cupRoast * .32, inOrder), bg); if (S.w('people') + S.w('visit') > 0) bg.lerp(c.set('#1f1511'), S.w('visit')).lerp(c.set('#efe0b2'), S.w('people') * .85);
    pick(BEAN, r, bean); const lum = bg.r * .3 + bg.g * .6 + bg.b * .1, root = document.documentElement.style;
    root.setProperty('--bg', '#' + bg.getHexString()); root.setProperty('--bean', '#' + bean.getHexString()); root.setProperty('--fg', lum < .13 ? '#f6ead2' : '#26201b');
    cam.position.set(S.eye.x * .25, S.eye.y * .15, S.p.z);
    mat.clearcoat = clamp((r - .6) * 2.2); mat.roughness = lerp(.75, .35, r);

    const H = Math.tan(16 * PI / 180) * S.p.z * 2, W = H * cam.aspect, mx = S.eye.x * W / 2, my = S.eye.y * H / 2, flow = S.p.flow;
    beans.visible = flow > .01;
    if (beans.visible) B.forEach((b, i) => {
      b.a += dt * .34 * b.v * (.5 + r * .9); const hero = S.w('hero'), R = (1.5 + b.r * W * .52) * lerp(phone ? .8 : .55, 1, hero);
      const x = Math.cos(b.a) * R + (phone ? 0 : lerp(W * .3, 1.2, hero)), y = Math.sin(b.a) * (.8 + b.r * H * .5) * (phone ? lerp(.42, 1, hero) : 1) + (phone ? lerp(H * .3, 0, hero) : -.2);
      const clear = hero > .5 ? clamp((y + H * (phone ? .22 : .24)) / .7) : phone ? clamp((y - H * .06) / .7) : clamp((x - W * .02) / .9);
      const dx = x - mx, dy = y - my, d = dx * dx + dy * dy, push = Math.exp(-d * .55) * 1.5; b.ox = damp(b.ox, dx * push, 6, dt); b.oy = damp(b.oy, dy * push, 6, dt);
      if (was < b.at && roast >= b.at) b.pop = 1; b.pop *= Math.exp(-dt * 4);
      const s = b.s * (phone ? .3 : .4) * (.8 + .28 * ease(clamp((r - .35) / .3)) + b.pop * .25) * ease(clamp(flow * 1.7 - b.r * .6)) * clear;
      P.set(x + b.ox, y + b.oy + Math.sin(b.pop * 3) * .7, b.z); E.set(b.rx + S.t * .4 * b.v, b.ry + S.t * .3 * b.v + b.pop * 4, b.a); M.compose(P, Q.setFromEuler(E), Z.setScalar(Math.max(s, .0001)));
      beans.setMatrixAt(i, M); beans.setColorAt(i, pick(BEAN, r + b.k * Math.sin(clamp(r) * PI), c));
    });
    was = roast; beans.instanceMatrix.needsUpdate = true; if (beans.instanceColor) beans.instanceColor.needsUpdate = true;

    rig.visible = S.p.brew > .01; if (!rig.visible) return;
    rig.position.set(S.p.bx * (phone ? 1 : clamp(cam.aspect / 1.65, .7, 1.1)), S.p.by - .1, 0); if (phone) rig.scale.setScalar(S.p.s || .72); rig.rotation.set(.16, S.eye.x * .4 - .45, 0);
    const q = S.progress('brew'), goal = S.b === 'order' || S.a === 'order' ? 1 : ease(clamp((q - .22) / .62)); level = damp(level, goal, 3, dt);
    const on = level > .02 && level < .985 ? 1 : 0; coffee.scale.y = Math.max(.001, level * 1.22); coffee.visible = level > .01;
    stream.visible = !!on; stream.scale.y = 2.16 - level * 1.22; const a = S.t * 3; pour.visible = !!on; pour.position.x = Math.cos(a) * .4; pour.position.z = Math.sin(a) * .4;
    pick(BEAN, Math.max(r, .5), c); grounds.material.color.copy(c).multiplyScalar(.6); coffee.material.color.copy(c).multiplyScalar(.42);
  });
}
