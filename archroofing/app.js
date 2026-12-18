import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';

const PHONE = '447837125173';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi, I found Arch Roofing on Google. Could I get a quote for ${job}${pc ? ` (${pc})` : ''}? I can send photos.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 38,
  poses: phone ? {
    hero: { x: -30, y: 34, z: 46, lx: -14, ly: -2, dusk: 0 }, street: { x: -10, y: 24, z: 34, lx: -2, ly: 0, dusk: .3 }, jobs: { x: 6, y: 30, z: 42, lx: 10, ly: -2, dusk: .55 }, reviews: { x: 30, y: 22, z: 36, lx: 18, ly: 0, dusk: .8 }, quote: { x: 30, y: 32, z: 44, lx: 26, ly: -2, dusk: 1 }
  } : {
    hero: { x: -12, y: 15, z: 34, lx: -26, ly: 7, dusk: 0 }, street: { x: 6, y: 14, z: 26, lx: -6, ly: 6, dusk: .3 }, jobs: { x: -4, y: 20, z: 32, lx: 12, ly: 4, dusk: .55 }, reviews: { x: 28, y: 12, z: 24, lx: 16, ly: 6, dusk: .8 }, quote: { x: 18, y: 22, z: 32, lx: 34, ly: 4, dusk: 1 }
  }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  const sky = new T.Color(); scene.background = sky; scene.fog = new T.Fog(0x14213d, 40, 120);
  const hemi = new T.HemisphereLight(0xb8c6ff, 0x221c2a, 1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffb07a, 2); sun.position.set(-20, 12, 10); scene.add(sun);
  // Hull terrace brick, warm
  const brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#b9a590'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(${14 + rr(-5, 6)},${45 + rr(-8, 8)}%,${38 + rr(-6, 6)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } });
  brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(1.2, 1.6);
  const wallM = std(0xffffff, { map: brick, roughness: .95 });
  const tileC = [0x6b3a2e, 0x4b4f57, 0x7a4632, 0x5a5e66];
  const HW = 4.6, HN = 16, HD = 8, HH = 6.5;
  const winOff = new T.MeshStandardMaterial({ color: 0x1b2333, roughness: .2 });
  const windows = [];
  const doorCols = [0x1f6f5c, 0x8b1e2d, 0x2b3a67, 0x111111, 0x6b4c9a];
  const roofs = [];
  for (const side of [-1]) for (let i = 0; i < HN; i++) {
    const x = -36 + i * HW, z = side * 9, g = new T.Group(); g.position.set(x, 0, z); if (side > 0) g.rotation.y = PI; scene.add(g);
    const body = new T.Mesh(new T.BoxGeometry(HW - .02, HH, HD), wallM); body.position.y = HH / 2; g.add(body);
    // pitched roof, slope to the street
    const sh = new T.Shape([new T.Vector2(-HD / 2 - .4, 0), new T.Vector2(HD / 2 + .4, 0), new T.Vector2(0, 3.2)]);
    const rg = new T.ExtrudeGeometry(sh, { depth: HW, bevelEnabled: false }); rg.translate(0, 0, -HW / 2); rg.rotateY(PI / 2);
    const rm = std(tileC[(i * 7 + (side > 0 ? 1 : 3)) % 4], { roughness: .75, flatShading: true }); const roof = new T.Mesh(rg, rm); roof.position.y = HH; g.add(roof); roofs.push({ roof, m: rm, base: rm.color.clone() });
    const ridge = new T.Mesh(new T.CylinderGeometry(.18, .18, HW, 10, 1, false, 0, PI), std(0x8a3b24)); ridge.rotation.z = PI / 2; ridge.rotation.x = -PI / 2; ridge.position.y = HH + 3.2; g.add(ridge);
    if (i % 2 === 0) { const ch = new T.Mesh(new T.BoxGeometry(.9, 2.2, 1.4), wallM); ch.position.set(HW / 2, HH + 3, -.6); g.add(ch); for (let p = 0; p < 2; p++) { const pot = new T.Mesh(new T.CylinderGeometry(.13, .16, .5, 10), std(0xa0522d)); pot.position.set(HW / 2 - .2 + p * .4, HH + 4.3, -.6); g.add(pot); } }
    // bay window + door + upstairs window
    const bay = new T.Mesh(new T.BoxGeometry(1.9, 2.2, .7), std(0xf2efe8)); bay.position.set(-.9, 1.4, HD / 2 + .35); g.add(bay);
    const door = new T.Mesh(new T.BoxGeometry(.9, 2, .1), std(doorCols[(i + (side > 0 ? 0 : 2)) % 5])); door.position.set(1.2, 1, HD / 2 + .05); g.add(door);
    for (const [wx, wy, ww, wh, wz] of [[-.9, 1.5, 1.5, 1.5, HD / 2 + .72], [-.9, 4.4, 1.3, 1.3, HD / 2 + .05], [1.2, 4.4, .9, 1.3, HD / 2 + .05]]) {
      const m = new T.MeshStandardMaterial({ color: 0x1b2333, emissive: 0xffb15e, emissiveIntensity: 0, roughness: .3 });
      const w = new T.Mesh(new T.BoxGeometry(ww, wh, .06), m); w.position.set(wx, wy, wz); g.add(w); windows.push({ m, at: rr(0, 1) });
    }
    const fascia = new T.Mesh(new T.BoxGeometry(HW, .3, .1), std(0xffffff)); fascia.position.set(0, HH - .05, HD / 2 + .42); g.add(fascia);
  }
  // street, pavements, lamp posts
  const gnd = new T.Mesh(new T.PlaneGeometry(400, 400), std(0x3d4a3a, { roughness: 1 })); gnd.rotation.x = -PI / 2; gnd.position.y = -.05; scene.add(gnd);
  const road = new T.Mesh(new T.PlaneGeometry(200, 10), std(0x2b2f36, { roughness: .9 })); road.rotation.x = -PI / 2; road.position.y = .01; scene.add(road);
  for (const s of [-1, 1]) { const pv = new T.Mesh(new T.BoxGeometry(200, .2, 2.6), std(0x8a8780)); pv.position.set(0, .1, s * 5.2); scene.add(pv); }
  const lamps = [];
  for (let i = 0; i < 10; i++) { const x = -34 + i * 8, s = i % 2 ? 1 : -1; const post = new T.Mesh(new T.CylinderGeometry(.08, .1, 5, 8), std(0x222222)); post.position.set(x, 2.5, s * 5.8); scene.add(post); const bulb = new T.Mesh(new T.SphereGeometry(.28, 12, 10), new T.MeshBasicMaterial({ color: 0xffc27a })); bulb.position.set(x, 5.1, s * 5.4); scene.add(bulb); const L = new T.PointLight(0xffb066, 0, 12); L.position.copy(bulb.position); scene.add(L); lamps.push({ L, bulb }); }
  // one roof gets the Arch treatment: an orange outline that follows the camera's focus
  const ringG = new T.TorusGeometry(3.6, .06, 6, 60, PI); const halo = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: 0xff8c42 })); scene.add(halo);

  const day = new T.Color('#9fb6d8'), dusk = new T.Color('#2a2f5c'), night = new T.Color('#14213d');
  const look = new T.Vector3();
  S.run(dt => {
    const d = S.p.dusk;
    sky.copy(day).lerp(dusk, clamp(d * 1.6)).lerp(night, clamp(d * 1.6 - .6)); scene.fog.color.copy(sky);
    sun.intensity = lerp(2.2, .25, d); sun.color.setHSL(.06, .9, lerp(.7, .5, d)); hemi.intensity = lerp(1.1, .45, d);
    for (const w of windows) w.m.emissiveIntensity = clamp((d - w.at * .8) * 4) * 1.6;
    for (const l of lamps) { const on = clamp((d - .35) * 3); l.L.intensity = on * 14; l.bulb.material.color.setHSL(.08, .9, lerp(.3, .7, on)); }
    // the arch hovers over the roof nearest to where we're looking
    const hx = Math.round((S.p.lx + 36) / HW) * HW - 36; halo.position.set(hx, HH + 2.6 + Math.sin(S.t * 2) * .15, -9); halo.rotation.y = 0;
    cam.position.set(S.p.x + S.eye.x * 1.5, S.p.y + S.eye.y, S.p.z); look.set(S.p.lx, S.p.ly, 0); cam.lookAt(look);
  });
}
