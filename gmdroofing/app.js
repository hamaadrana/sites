import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447714899321';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Gareth, I found GMD Roofing on Google. Could I get a quote for ${job}${pc ? ` in ${pc}` : ''}? I can send photos.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 28, shadows: true,
  poses: phone ? {
    hero: { a: .8, r: 34, y: 17, ty: 9, ox: 0, ex: 0 }, layers: { a: .6, r: 34, y: 14, ty: 7, ox: 0, ex: 1 }, jobs: { a: -.5, r: 30, y: 16, ty: 5, ox: 0, ex: .2 }, reviews: { a: 1.6, r: 28, y: 12, ty: 5, ox: 0, ex: 0 }, quote: { a: .3, r: 30, y: 18, ty: 6, ox: 0, ex: 0 }
  } : {
    hero: { a: .8, r: 25, y: 13, ty: 1, ox: -5, ex: 0 }, layers: { a: .55, r: 27, y: 10, ty: 3.5, ox: -5.5, ex: 1 }, jobs: { a: -.5, r: 25, y: 13, ty: 1.5, ox: 5, ex: .25 }, reviews: { a: 1.6, r: 23, y: 9, ty: 1.2, ox: -5, ex: 0 }, quote: { a: .3, r: 24, y: 14, ty: 1.5, ox: 5, ex: 0 }
  },
  studio: { bg: 0x2a2e33, lights: [[0xffffff, 3, [-5, 6, 4], 5, 5], [0xffd2b0, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0x1c1f22); scene.fog = new T.Fog(0x1c1f22, 35, 70);
  scene.add(new T.HemisphereLight(0xdfe6ee, 0x1c1f22, .9));
  const key = new T.DirectionalLight(0xffffff, 2.4); key.position.set(-8, 16, 10); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(key);
  const orange = new T.PointLight(0xff6b1a, 60, 30); orange.position.set(8, 4, -6); scene.add(orange);
  const W = 8, D = 6;
  // brick extension walls under the roof
  const brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#c2b6a6'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${12 + rr(-5, 5)},${38 + rr(-8, 8)}%,${30 + rr(-6, 6)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(2, 1);
  const walls = new T.Mesh(new T.BoxGeometry(W, 2.6, D), std(0xffffff, { map: brick, roughness: .95 })); walls.position.y = -1.3; walls.receiveShadow = true; scene.add(walls);
  const layers = [];
  const L = (obj, base) => { obj.userData.base = base; scene.add(obj); layers.push(obj); return obj; };
  // 01 joists
  const j = new T.Group(); for (let i = 0; i < 11; i++) { const b = new T.Mesh(new T.BoxGeometry(.18, .4, D), std(0xc8a06a)); b.position.x = -W / 2 + .2 + i * (W - .4) / 10; b.castShadow = true; j.add(b); } L(j, .2);
  // 02 deck
  const osb = tex(256, 256, (g, w, h) => { g.fillStyle = '#c9a571'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${rr(120, 200)},${rr(90, 150)},${rr(40, 90)},.5)`; g.fillRect(rr(0, w), rr(0, h), rr(4, 18), rr(2, 6)); } });
  L(new T.Mesh(new T.BoxGeometry(W, .12, D), std(0xffffff, { map: osb })), .46);
  // 03 vapour layer
  L(new T.Mesh(new T.BoxGeometry(W, .02, D), std(0x3a7bd5, { roughness: .3, transparent: true, opacity: .85 })), .53);
  // 04 insulation boards (gold foil PIR) as a grid
  const ins = new T.Group(); for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) { const b = new T.Mesh(new T.BoxGeometry(W / 4 - .04, .5, D / 3 - .04), std(0xd8b25a, { metalness: .6, roughness: .35 })); b.position.set(-W / 2 + W / 8 + x * W / 4, 0, -D / 2 + D / 6 + z * D / 3); b.castShadow = true; ins.add(b); } L(ins, .8);
  // 05 membrane
  L(new T.Mesh(new T.BoxGeometry(W + .1, .06, D + .1), std(0x2b2f33, { roughness: .4, clearcoat: .7 })), 1.09);
  // 06 trims + vents
  const top = new T.Group();
  const trimM = std(0x9aa1a8, { metalness: .7, roughness: .3 });
  for (const s of [-1, 1]) { const t = new T.Mesh(new T.BoxGeometry(W + .3, .3, .12), trimM); t.position.z = s * (D / 2 + .06); top.add(t); const t2 = new T.Mesh(new T.BoxGeometry(.12, .3, D + .3), trimM); t2.position.x = s * (W / 2 + .06); top.add(t2); }
  for (const x of [-2, 2]) { const v = new T.Group(); const stem = new T.Mesh(new T.CylinderGeometry(.18, .22, .5, 16), std(0x111111)); stem.position.y = .25; v.add(stem); const cap = new T.Mesh(new T.SphereGeometry(.42, 18, 10, 0, PI * 2, 0, PI / 2), std(0x111111, { roughness: .3 })); cap.position.y = .48; cap.scale.y = .5; v.add(cap); v.position.set(x, 0, .5); top.add(v); }
  L(top, 1.15);
  // ground + main house wall behind
  const ground = new T.Mesh(new T.PlaneGeometry(80, 80), std(0x2a2e33, { roughness: .8 })); ground.rotation.x = -PI / 2; ground.position.y = -2.6; ground.receiveShadow = true; scene.add(ground);
  const back = new T.Mesh(new T.BoxGeometry(W + 4, 9, 1), std(0xffffff, { map: brick })); back.position.set(0, 1.9, -D / 2 - .5); scene.add(back);
  // dimension line
  const dim = new T.Group(); scene.add(dim);
  const dl = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(W / 2 + 1, 0, D / 2), new T.Vector3(W / 2 + 1, 1, D / 2)]), new T.LineBasicMaterial({ color: 0xff6b1a })); dim.add(dl);

  const items = [...document.querySelectorAll('#stack li')].reverse();
  S.run(dt => {
    const p = clamp(S.progress('layers') * 1.15 - .05), ex = S.p.ex;
    const act = Math.min(5, Math.floor(p * 6));
    items.forEach((li, i) => li.classList.toggle('on', i === act && p > 0 && p < 1.01));
    layers.forEach((o, i) => {
      const lift = ex * i * 1.25;
      const pop = (i === act && p > 0 && ex > .5) ? .5 + Math.sin(S.t * 3) * .1 : 0;
      o.position.y = o.userData.base + lift + pop; o.position.x = (i === act && ex > .5) ? .0 : 0;
    });
    const hi = layers[act]; dim.visible = ex > .5 && p > 0; dl.geometry.setFromPoints([new T.Vector3(W / 2 + .8, hi.position.y - .2, D / 2 + .8), new T.Vector3(W / 2 + .8, hi.position.y + .5, D / 2 + .8)]);
    const a = S.p.a + S.eye.x * .15 + (still ? 0 : Math.sin(S.t * .2) * .05), ox = S.p.ox;
    cam.position.set(Math.sin(a) * S.p.r + ox * Math.cos(a), S.p.y + S.eye.y, Math.cos(a) * S.p.r - ox * Math.sin(a));
    cam.lookAt(ox * Math.cos(a), S.p.ty, -ox * Math.sin(a));
  });
}
